import { ec, num } from "starknet";

import type {
  DerivedStealthClaim,
  EncryptedPayload,
  MetaKeys,
  StealthPaymentNote,
} from "@/lib/types";

const CURVE_ORDER = BigInt(ec.starkCurve.CURVE.n.toString());
const ONE = BigInt(1);

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toArrayBuffer(bytes: Uint8Array) {
  return new Uint8Array(bytes).buffer;
}

function stripHexPrefix(value: string) {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function normalizeHex(value: string) {
  const normalized = stripHexPrefix(value).toLowerCase();
  return normalized.length % 2 === 0 ? normalized : `0${normalized}`;
}

export function bytesToHex(bytes: Uint8Array, prefix = true) {
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return prefix ? `0x${hex}` : hex;
}

export function hexToBytes(value: string) {
  const normalized = normalizeHex(value);
  const bytes = new Uint8Array(normalized.length / 2);

  for (let index = 0; index < normalized.length; index += 2) {
    bytes[index / 2] = Number.parseInt(normalized.slice(index, index + 2), 16);
  }

  return bytes;
}

function bytesToBase64(bytes: Uint8Array) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }

  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function base64ToBytes(value: string) {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(value, "base64"));
  }

  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function toBigInt(bytes: Uint8Array) {
  return BigInt(`0x${bytesToHex(bytes, false)}`);
}

function normalizeRecoverySecret(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizePin(value: string) {
  return value.trim();
}

async function sha256Bytes(data: Uint8Array) {
  const digest = await crypto.subtle.digest("SHA-256", toArrayBuffer(data));
  return new Uint8Array(digest);
}

async function scalarFromLabel(label: string, input: string) {
  const digest = await sha256Bytes(encoder.encode(`${label}:${input}`));
  const scalar = (toBigInt(digest) % (CURVE_ORDER - ONE)) + ONE;
  return num.toHex(scalar);
}

async function sharedSecretToScalar(sharedSecret: Uint8Array) {
  const digest = await sha256Bytes(sharedSecret);
  return (toBigInt(digest) % (CURVE_ORDER - ONE)) + ONE;
}

async function deriveNoteKey(sharedSecret: Uint8Array) {
  const digest = await sha256Bytes(
    new Uint8Array([
      ...encoder.encode("stark-stealth-address:payment-note"),
      ...sharedSecret,
    ]),
  );

  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
}

function randomPrivateKey() {
  const bytes = ec.starkCurve.utils.randomPrivateKey();
  return bytesToHex(bytes);
}

export function generateRecoverySecret() {
  const entropy = crypto.getRandomValues(new Uint8Array(18));
  const hex = bytesToHex(entropy, false);
  return hex.match(/.{1,6}/g)?.join("-") ?? hex;
}

export async function deriveMetaKeys(params: {
  recoverySecret: string;
  pin?: string;
}): Promise<MetaKeys> {
  const normalizedSecret = normalizeRecoverySecret(params.recoverySecret);
  const normalizedPin = normalizePin(params.pin ?? "");
  const baseSeed = `${normalizedSecret}:${normalizedPin}`;

  const metaViewPrivateKey = await scalarFromLabel("meta-view", baseSeed);
  const metaSpendPrivateKey = await scalarFromLabel("meta-spend", baseSeed);

  return {
    metaViewPrivateKey,
    metaSpendPrivateKey,
    metaViewPublicKey: bytesToHex(ec.starkCurve.getPublicKey(metaViewPrivateKey)),
    metaSpendPublicKey: bytesToHex(ec.starkCurve.getPublicKey(metaSpendPrivateKey)),
    metaViewStarkKey: ec.starkCurve.getStarkKey(metaViewPrivateKey),
    metaSpendStarkKey: ec.starkCurve.getStarkKey(metaSpendPrivateKey),
  };
}

export async function deriveStealthReceiver(params: {
  recipientMetaViewPublicKey: string;
  recipientMetaSpendPublicKey: string;
}) {
  const ephemeralPrivateKey = randomPrivateKey();
  const ephemeralPublicKey = bytesToHex(ec.starkCurve.getPublicKey(ephemeralPrivateKey));
  const sharedSecret = new Uint8Array(
    ec.starkCurve.getSharedSecret(
      ephemeralPrivateKey,
      hexToBytes(params.recipientMetaViewPublicKey),
    ),
  );
  const tweak = await sharedSecretToScalar(sharedSecret);
  const recipientSpendPoint = ec.starkCurve.ProjectivePoint.fromHex(
    hexToBytes(params.recipientMetaSpendPublicKey),
  );
  const stealthPoint = recipientSpendPoint.add(
    ec.starkCurve.ProjectivePoint.BASE.multiply(tweak),
  );
  const stealthPublicKey = bytesToHex(stealthPoint.toRawBytes(false));
  const stealthStarkKey = num.toHex(stealthPoint.toAffine().x);

  return {
    ephemeralPrivateKey,
    ephemeralPublicKey,
    sharedSecret,
    stealthPublicKey,
    stealthStarkKey,
  };
}

export async function encryptStealthPaymentNote(
  note: StealthPaymentNote,
  sharedSecret: Uint8Array,
): Promise<EncryptedPayload> {
  const key = await deriveNoteKey(sharedSecret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(encoder.encode(JSON.stringify(note))),
  );

  return {
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    iv: bytesToBase64(iv),
  };
}

export async function decryptStealthPaymentNote(
  encryptedPayload: EncryptedPayload,
  sharedSecret: Uint8Array,
): Promise<StealthPaymentNote> {
  const key = await deriveNoteKey(sharedSecret);
  const plaintext = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: toArrayBuffer(base64ToBytes(encryptedPayload.iv)),
    },
    key,
    toArrayBuffer(base64ToBytes(encryptedPayload.ciphertext)),
  );

  return JSON.parse(decoder.decode(new Uint8Array(plaintext))) as StealthPaymentNote;
}

export async function deriveStealthClaim(params: {
  metaViewPrivateKey: string;
  metaSpendPrivateKey: string;
  ephemeralPublicKey: string;
  encryptedPayload: EncryptedPayload;
}): Promise<DerivedStealthClaim> {
  const sharedSecret = new Uint8Array(
    ec.starkCurve.getSharedSecret(
      params.metaViewPrivateKey,
      hexToBytes(params.ephemeralPublicKey),
    ),
  );
  const tweak = await sharedSecretToScalar(sharedSecret);
  const stealthScalar =
    (BigInt(params.metaSpendPrivateKey) + tweak) % CURVE_ORDER || ONE;
  const stealthPrivateKey = num.toHex(stealthScalar);
  const note = await decryptStealthPaymentNote(params.encryptedPayload, sharedSecret);

  if (ec.starkCurve.getStarkKey(stealthPrivateKey) !== note.stealthPublicKey) {
    throw new Error("Unable to verify this stealth payment with the provided secret.");
  }

  return {
    ...note,
    stealthPrivateKey,
  };
}
