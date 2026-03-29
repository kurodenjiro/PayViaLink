export type PaymentLink = {
  id: string;
  recipientName: string;
  message: string;
  fixedAmount: string | null;
  tokenSymbol: string;
  network: string;
  privacyMode: "pivy-style-meta-keys";
  recipientMetaViewPublicKey: string;
  recipientMetaSpendPublicKey: string;
  paymentsCount: number;
  createdAt: string;
};

export type CreatePaymentLinkInput = {
  recipientName: string;
  message?: string;
  fixedAmount?: string | null;
  recipientMetaViewPublicKey: string;
  recipientMetaSpendPublicKey: string;
};

export type StarkzapSession = {
  id: string;
  status: "ready";
  sponsor: string;
  createdAt: string;
  network: string;
  payerAddress: string;
  tokenSymbol: string;
};

export type SendPaymentInput = {
  to: string;
  amount: string;
  sessionId?: string;
};

export type PaymentReceipt = {
  id: string;
  amount: string;
  txHash: string;
  sessionId: string;
  explorerUrl: string;
  status: "confirmed";
  network: string;
  tokenSymbol: string;
  stealthAddress: string;
};

export type MetaKeys = {
  metaViewPrivateKey: string;
  metaSpendPrivateKey: string;
  metaViewPublicKey: string;
  metaSpendPublicKey: string;
  metaViewStarkKey: string;
  metaSpendStarkKey: string;
};

export type EncryptedPayload = {
  ciphertext: string;
  iv: string;
};

export type StealthPaymentNote = {
  amount: string;
  tokenSymbol: string;
  network: string;
  txHash: string;
  explorerUrl: string;
  stealthAddress: string;
  stealthPublicKey: string;
  paidAt: string;
};

export type StealthPaymentRecord = {
  id: string;
  linkId: string;
  ephemeralPublicKey: string;
  encryptedNote: EncryptedPayload;
  createdAt: string;
};

export type DerivedStealthClaim = {
  amount: string;
  tokenSymbol: string;
  network: string;
  txHash: string;
  explorerUrl: string;
  stealthAddress: string;
  stealthPublicKey: string;
  stealthPrivateKey: string;
  paidAt: string;
};
