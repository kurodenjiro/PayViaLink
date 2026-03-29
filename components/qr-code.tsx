"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

type QRCodeCardProps = {
  value: string;
};

export function QRCodeCard({ value }: QRCodeCardProps) {
  const [qrCode, setQrCode] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function buildCode() {
      const dataUrl = await QRCode.toDataURL(value, {
        margin: 1,
        width: 220,
        color: {
          dark: "#0F1619",
          light: "#F6F4EC",
        },
      });

      if (isMounted) {
        setQrCode(dataUrl);
      }
    }

    buildCode().catch(() => {
      if (isMounted) {
        setQrCode(null);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [value]);

  return (
    <div className="rounded-[28px] border border-black/8 bg-[#f6f4ec] p-4">
      {qrCode ? (
        <img
          alt="QR code for this payment link"
          className="h-full w-full rounded-[20px]"
          src={qrCode}
        />
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-[20px] bg-white/80 text-sm text-muted">
          Generating QR...
        </div>
      )}
    </div>
  );
}
