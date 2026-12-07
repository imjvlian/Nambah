import type { RefObject } from "react";
import { formatIDR } from "@/lib/pricing";

/**
 * Langkah 3 checkout: kode promo & referral.
 *
 * Dipindah dari TopupExperience.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Ref section tetap dibuat parent (dipakai juga untuk
 * auto-scroll setelah pilih nominal) dan diteruskan lewat sectionRef.
 */

function promoCountdownLabel(endsAt: string, now: number) {
  const remaining = new Date(endsAt).getTime() - now;
  if (remaining <= 0) return null;
  const totalSeconds = Math.floor(remaining / 1000);
  if (totalSeconds >= 24 * 3600) {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    return `${days}h ${hours}j`;
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

type PromoReferralFormProps = {
  sectionRef: RefObject<HTMLDivElement | null>;
  promoInput: string;
  referralInput: string;
  onPromoInputChange: (value: string) => void;
  onReferralInputChange: (value: string) => void;
  onApplyPromo: () => void;
  onApplyReferral: () => void;
  isGuest: boolean;
  promoMessage: string;
  promoEndsAt: string | null;
  appliedPromoCode: string;
  promoCountdownNow: number;
  referralMessage: string;
  pricingError: string;
  referralCode: string | null;
  referralDiscount: number;
  referralDiscountCapped: boolean;
  appliedReferralCode: string;
  rejectionReason: string | null;
};

export default function PromoReferralForm({
  sectionRef,
  promoInput,
  referralInput,
  onPromoInputChange,
  onReferralInputChange,
  onApplyPromo,
  onApplyReferral,
  isGuest,
  promoMessage,
  promoEndsAt,
  appliedPromoCode,
  promoCountdownNow,
  referralMessage,
  pricingError,
  referralCode,
  referralDiscount,
  referralDiscountCapped,
  appliedReferralCode,
  rejectionReason,
}: PromoReferralFormProps) {
  return (
    <div
          className="form-block"
                      ref={sectionRef}
          style={{ scrollMarginTop: "90px" }}
        >
          <div className="form-label">
            <span className="step-number">3</span>
            <div>
              <strong>Promo dan referral</strong>
              <small>
                Punya kode promo atau referral? Masukkan di sini — potongannya
                langsung kelihatan di total.{" "}
                {/* P4.1: halaman promo publik — jalur discoverability utama
                    selain footer; ditaruh persis di titik orang memikirkan
                    "ada promo nggak ya?" */}
                <a className="promo-hint-link" href="/promo">
                  Lihat semua promo yang sedang jalan →
                </a>
              </small>
            </div>
          </div>
    
          <div className="discount-stack">
            <label className="discount-field">
              <span>Kode promo</span>
              <span className="discount-input-row">
                <input
                  autoCapitalize="characters"
                  placeholder="Contoh: WELCOME"
                  value={promoInput}
                  onChange={(event) =>
                    onPromoInputChange(event.target.value.toUpperCase())
                  }
                />
                <button type="button" onClick={onApplyPromo}>
                  Pakai
                </button>
              </span>
            </label>
            <label className="discount-field">
              <span>
                Kode referral <em>opsional</em>
              </span>
              <span className="discount-input-row">
                <input
                  autoCapitalize="characters"
                  placeholder="Contoh: TEMAN"
                  value={referralInput}
                  onChange={(event) =>
                    onReferralInputChange(event.target.value.toUpperCase())
                  }
                />
                <button type="button" onClick={onApplyReferral}>
                  Pakai
                </button>
              </span>
            </label>
            {/* Hint login diletakkan di bawah kedua input supaya tidak menutupi
                label field saat pertama kali dibuka. */}
            {isGuest && (
              <p className="inline-message discount-login-hint">
                💡 Kode promo & referral khusus pengguna login —{" "}
                <a href="/login?next=%23topup">masuk</a> atau{" "}
                <a href="/register?next=%23topup">daftar gratis</a> dulu untuk
                memakainya.
              </p>
            )}
          </div>
    
          {promoMessage && <p className="inline-message">{promoMessage}</p>}
          {promoEndsAt &&
            appliedPromoCode &&
            promoCountdownLabel(promoEndsAt, promoCountdownNow) && (
              <p className="inline-message promo-countdown">
                ⏳ Promo berakhir dalam{" "}
                <b>{promoCountdownLabel(promoEndsAt, promoCountdownNow)}</b>
              </p>
            )}
          {referralMessage && (
            <p className="inline-message referral-message">
              {referralMessage}
            </p>
          )}
          {pricingError && (
            <p className="inline-message warning">{pricingError}</p>
          )}
    
          {referralCode && referralDiscount > 0 && (
            <p className="referral-active">
              Referral {referralCode} aktif · Anda hemat{" "}
              {formatIDR(referralDiscount)}.
              {referralDiscountCapped
                ? " Benefit disesuaikan otomatis agar transaksi tetap aman."
                : ""}
            </p>
          )}
          {(appliedPromoCode || appliedReferralCode) &&
            rejectionReason && (
              <p className="inline-message warning">
                {rejectionReason}
              </p>
            )}
        </div>
  );
}
