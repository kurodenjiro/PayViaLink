import "server-only";

import { hash, num } from "starknet";
import { OpenZeppelinPreset } from "starkzap";

import { deriveStealthReceiver } from "@/lib/stealth";

export async function deriveStarknetStealthReceiver(params: {
  recipientMetaViewPublicKey: string;
  recipientMetaSpendPublicKey: string;
}) {
  const receiver = await deriveStealthReceiver(params);
  const calldata = OpenZeppelinPreset.buildConstructorCalldata(receiver.stealthStarkKey);
  const salt = OpenZeppelinPreset.getSalt
    ? OpenZeppelinPreset.getSalt(receiver.stealthStarkKey)
    : receiver.stealthStarkKey;
  const stealthAddress = num.toHex(
    hash.calculateContractAddressFromHash(
      salt,
      OpenZeppelinPreset.classHash,
      calldata,
      0,
    ),
  );

  return {
    ...receiver,
    stealthAddress,
  };
}
