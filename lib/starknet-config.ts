import "server-only";

import { mainnetTokens, sepoliaTokens } from "starkzap";
import type { PaymasterOptions } from "starknet";

type SupportedNetwork = "mainnet" | "sepolia";

function normalizeNetwork(value?: string | null): SupportedNetwork {
  return value?.toLowerCase() === "mainnet" ? "mainnet" : "sepolia";
}

export function getStarknetNetwork(): SupportedNetwork {
  return normalizeNetwork(process.env.STARKNET_NETWORK);
}

export function getStarknetNetworkLabel() {
  return getStarknetNetwork() === "mainnet"
    ? "Starknet Mainnet"
    : "Starknet Sepolia";
}

export function getStarknetRpcUrl() {
  const rpcUrl = process.env.STARKNET_RPC_URL?.trim();
  return rpcUrl ? rpcUrl : undefined;
}

export function getStarknetPaymasterConfig(): PaymasterOptions {
  const configuredNodeUrl = process.env.STARKNET_PAYMASTER_NODE_URL?.trim();

  if (configuredNodeUrl) {
    return {
      nodeUrl: configuredNodeUrl,
    };
  }

  return {
    default: true,
    nodeUrl: getStarknetNetwork() === "mainnet" ? "SN_MAIN" : "SN_SEPOLIA",
  };
}

export function getOperatorPrivateKey() {
  const privateKey = process.env.STARKNET_OPERATOR_PRIVATE_KEY?.trim();

  if (!privateKey) {
    throw new Error(
      "Missing STARKNET_OPERATOR_PRIVATE_KEY. Add it to your environment before sending live payments.",
    );
  }

  return privateKey.startsWith("0x") ? privateKey : `0x${privateKey}`;
}

export function getConfiguredPaymentToken() {
  const tokenSymbol = process.env.STARKNET_PAYMENT_TOKEN?.trim().toUpperCase() || "USDC";
  const tokens =
    getStarknetNetwork() === "mainnet" ? mainnetTokens : sepoliaTokens;
  const token = tokens[tokenSymbol as keyof typeof tokens];

  if (!token) {
    throw new Error(
      `Unsupported STARKNET_PAYMENT_TOKEN "${tokenSymbol}" for ${getStarknetNetworkLabel()}.`,
    );
  }

  return token;
}

export function getConfiguredPaymentTokenSymbol() {
  return getConfiguredPaymentToken().symbol;
}
