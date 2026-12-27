"use client";

import { useState } from "react";

export default function PromoCodeButton({ promoCode }: { promoCode: string }) {
  const [status, setStatus] = useState("");

  const copyPromoCode = async () => {
    try {
      await navigator.clipboard.writeText(promoCode);
      setStatus("Promo code copied.");
    } catch (error) {
      console.error("Could not copy the promo code:", error);
      setStatus("Could not copy the code. Please select and copy it manually.");
    }
  };

  return (
    <>
      <button type="button" onClick={copyPromoCode}>
        Copy code
      </button>
      <span aria-live="polite">{status}</span>
    </>
  );
}
