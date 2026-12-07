import { BRAND } from "@/lib/brand";
import { formatIDR } from "@/lib/pricing";

/**
 * Baris-baris rincian harga yang dipakai di dua permukaan:
 * ringkasan checkout (`TopupExperience`) dan halaman status order
 * (`OrderStatusView`).
 *
 * Dipisah supaya label uang — khususnya "Biaya layanan" — hanya dijaga di
 * satu tempat. Kedua permukaan memakai data pricing yang sama bentuknya
 * (`PricingResult` di checkout, `PublicOrder.pricing` di halaman order),
 * tapi kelas CSS dan sebagian label berbeda, jadi pemisahannya memakai
 * `variant`, bukan menyatukan tampilan secara paksa.
 */

export type PriceBreakdownData = {
  sellingPrice: number;
  promotionDiscount: number;
  referralDiscount: number;
  pointsDiscount: number;
  pointsRedeemed: number;
  pointsEarned: number;
  customerPaymentFee: number;
  promoCode?: string | null;
  referralCode?: string | null;
};

type PriceBreakdownProps = {
  pricing: PriceBreakdownData;
  variant: "checkout" | "order";
  /**
   * Versi checkout hanya menampilkan poin yang akan didapat untuk user
   * yang login; versi order menampilkannya apa adanya dari snapshot order.
   */
  showPointsEarned?: boolean;
  /** Hanya versi checkout, jalur merchant ritel. */
  isMerchantRetail?: boolean;
  merchantName?: string | null;
  merchantServiceFee?: number;
};

export default function PriceBreakdown({
  pricing,
  variant,
  showPointsEarned = true,
  isMerchantRetail = false,
  merchantName = null,
  merchantServiceFee = 0,
}: PriceBreakdownProps) {
  if (variant === "order") {
    return (
      <>
        <div>
          <span>Harga</span>
          <strong>{formatIDR(pricing.sellingPrice)}</strong>
        </div>
        {pricing.promotionDiscount > 0 && (
          <div className="saving">
            <span>Promo</span>
            <strong>-{formatIDR(pricing.promotionDiscount)}</strong>
          </div>
        )}
        {pricing.referralDiscount > 0 && (
          <div className="referral-saving">
            <span>Referral</span>
            <strong>-{formatIDR(pricing.referralDiscount)}</strong>
          </div>
        )}
        {pricing.pointsDiscount > 0 && (
          <div className="points-saving">
            <span>
              Lacte Points · {pricing.pointsRedeemed.toLocaleString("id-ID")} pts
            </span>
            <strong>-{formatIDR(pricing.pointsDiscount)}</strong>
          </div>
        )}
        {showPointsEarned && pricing.pointsEarned > 0 && (
          <div className="points-earned">
            <span>Points setelah success</span>
            <strong>
              +{pricing.pointsEarned.toLocaleString("id-ID")} pts
            </strong>
          </div>
        )}
        <div>
          <span>Biaya layanan</span>
          <strong>{formatIDR(pricing.customerPaymentFee)}</strong>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="summary-line">
        <span>Harga {BRAND.shortName}</span>
        <strong>{formatIDR(pricing.sellingPrice)}</strong>
      </div>
      {pricing.promotionDiscount > 0 && (
        <div className="summary-line discount">
          <span>Promo {pricing.promoCode}</span>
          <strong>-{formatIDR(pricing.promotionDiscount)}</strong>
        </div>
      )}
      {pricing.referralDiscount > 0 && (
        <div className="summary-line referral-benefit">
          <span>Benefit referral {pricing.referralCode}</span>
          <strong>-{formatIDR(pricing.referralDiscount)}</strong>
        </div>
      )}
      {pricing.pointsDiscount > 0 && (
        <div className="summary-line points-benefit">
          <span>
            Lacte Points · {pricing.pointsRedeemed.toLocaleString("id-ID")} pts
          </span>
          <strong>-{formatIDR(pricing.pointsDiscount)}</strong>
        </div>
      )}
      {showPointsEarned && pricing.pointsEarned > 0 && (
        <div className="summary-line points-earn">
          <span>Points setelah success</span>
          <strong>
            +{pricing.pointsEarned.toLocaleString("id-ID")} pts
          </strong>
        </div>
      )}
      {/*
       * SATU baris biaya, yang isinya berubah mengikuti metode pembayaran.
       *
       * Dulu ada dua baris: "Biaya pembayaran" yang selalu Rp0, dan
       * "Biaya layanan toko" terpisah. Dua-duanya menampilkan biaya,
       * jadi user melihat dua baris yang harus dijumlahkan sendiri - dan
       * tidak ada yang memberi tahu baris mana yang sudah termasuk di
       * total.
       *
       * Sekarang hanya satu baris. Metode biasa: biaya layanan payment gateway -
       * kini dinamai "Biaya layanan", bukan "Biaya pembayaran" (keputusan owner
       * 28 Okt 2026). Jalur ritel: "Biaya layanan toko". Fee Midtrans sendiri
       * (Automatic Fee Imposition) ditambahkan di halaman pembayaran, bukan di
       * total ini.
       *
       * Catatan implementasi biaya layanan per kanal (29 Okt 2026): nilai
       * `customerPaymentFee` di sini dihitung aplikasi dari
       * `payment_methods.customer_fee_*` (dapat di-set di admin dashboard)
       * dan SUDAH masuk `finalPrice`/`gross_amount`, jadi tidak ada fee
       * kedua dari gateway.
       */}
      {isMerchantRetail ? (
        <div className="summary-line merchant-fee">
          <span>
            Biaya layanan toko
            {merchantName ? ` · ${merchantName}` : ""}
          </span>
          <strong>{formatIDR(merchantServiceFee)}</strong>
        </div>
      ) : (
        <div className="summary-line">
          <span>Biaya layanan</span>
          <strong>
            {pricing.customerPaymentFee === 0
              ? "Rp0"
              : formatIDR(pricing.customerPaymentFee)}
          </strong>
        </div>
      )}
    </>
  );
}
