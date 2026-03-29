import "server-only";

import {
  AccountProvider,
  Amount,
  OpenZeppelinPreset,
  StarkSigner,
  StarkZap,
  fromAddress,
} from "starkzap";

import {
  getConfiguredPaymentToken,
  getOperatorPrivateKey,
  getStarknetNetwork,
  getStarknetNetworkLabel,
  getStarknetPaymasterConfig,
  getStarknetRpcUrl,
} from "@/lib/starknet-config";
import type { PaymentReceipt, SendPaymentInput, StarkzapSession } from "@/lib/types";

function createSdk() {
  const rpcUrl = getStarknetRpcUrl();

  return new StarkZap({
    network: getStarknetNetwork(),
    ...(rpcUrl ? { rpcUrl } : {}),
    paymaster: getStarknetPaymasterConfig(),
    explorer: {
      provider: "starkscan",
    },
  });
}

function randomId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 18)}`;
}

export async function createSession(): Promise<StarkzapSession> {
  const signer = new StarkSigner(getOperatorPrivateKey());
  const provider = new AccountProvider(signer, OpenZeppelinPreset);
  const paymentToken = getConfiguredPaymentToken();

  return {
    id: randomId("sz_sess"),
    status: "ready",
    sponsor: "AVNU Paymaster",
    createdAt: new Date().toISOString(),
    network: getStarknetNetworkLabel(),
    payerAddress: await provider.getAddress(),
    tokenSymbol: paymentToken.symbol,
  };
}

export async function sendPayment({
  to,
  amount,
  sessionId,
}: SendPaymentInput): Promise<PaymentReceipt> {
  const signer = new StarkSigner(getOperatorPrivateKey());
  const sdk = createSdk();
  const paymentToken = getConfiguredPaymentToken();
  const wallet = await sdk.connectWallet({
    account: {
      signer,
      accountClass: OpenZeppelinPreset,
    },
    feeMode: "sponsored",
  });

  await wallet.ensureReady({
    deploy: "if_needed",
    feeMode: "sponsored",
  });

  const tx = await wallet.transfer(
    paymentToken,
    [
      {
        to: fromAddress(to),
        amount: Amount.parse(amount, paymentToken),
      },
    ],
    {
      feeMode: "sponsored",
    },
  );

  await tx.wait();

  return {
    id: randomId("sz_pay"),
    amount,
    txHash: tx.hash,
    sessionId: sessionId ?? randomId("sz_sess"),
    explorerUrl: tx.explorerUrl,
    status: "confirmed",
    network: getStarknetNetworkLabel(),
    tokenSymbol: paymentToken.symbol,
    stealthAddress: to,
  };
}
