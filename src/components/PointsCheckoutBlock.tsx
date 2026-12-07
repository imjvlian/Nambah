import { BRAND } from "@/lib/brand";
import { formatIDR } from "@/lib/pricing";

/**
 * Blok Lacte Points di checkout: saldo, estimasi earn, dan slider redeem.
 *
 * Dipindah dari TopupExperience.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. State saldo/points tetap milik parent; komponen ini hanya
 * merender dan meneruskan perubahan redeem lewat callback.
 */

export type PointsSummary = {
  balance: number;
  reserved: number;
  available: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  rules: {
    pointValueIdr: number;
    earnEveryIdr: number;
    minimumRedeem: number;
    redeemStep: number;
    maxRedeemRate: number;
  };
};

type PointsCheckoutBlockProps = {
  isAuthenticated: boolean;
  pointsLoading: boolean;
  pointsSummary: PointsSummary | null;
  pointsError: string;
  pointsToRedeem: number;
  maxPointsForOrder: number;
  pointsEarned: number;
  onPointsToRedeemChange: (value: number) => void;
  onUseMaxPoints: () => void;
};

export default function PointsCheckoutBlock({
  isAuthenticated,
  pointsLoading,
  pointsSummary,
  pointsError,
  pointsToRedeem,
  maxPointsForOrder,
  pointsEarned,
  onPointsToRedeemChange,
  onUseMaxPoints,
}: PointsCheckoutBlockProps) {
  return (
    <div className="form-block points-checkout-block">
          <div className="form-label">
            <span className="step-number">N+</span>
            <div>
              <strong>Lacte Points</strong>
              <small>
                {isAuthenticated
                  ? "Tukar points agar totalnya turun. Points baru masuk setelah transaksi Anda sukses."
                  : "Masuk terlebih dahulu agar points Anda terkumpul dan bisa dipakai."}
              </small>
            </div>
          </div>
    
          {isAuthenticated ? (
            pointsLoading ? (
              <div className="points-checkout-loading">
                Mengambil saldo points…
              </div>
            ) : pointsSummary ? (
              <div className="points-checkout-card">
                <div className="points-checkout-balance">
                  <div>
                    <small>Points tersedia</small>
                    <strong>
                      {pointsSummary.available.toLocaleString("id-ID")} pts
                    </strong>
                    <span>
                      ≈{" "}
                      {formatIDR(
                        pointsSummary.available *
                          pointsSummary.rules.pointValueIdr,
                      )}
                    </span>
                  </div>
                  <div className="points-earn-preview">
                    <small>Estimasi dari order ini</small>
                    <strong>
                      +{pointsEarned.toLocaleString("id-ID")} pts
                    </strong>
                    <span>masuk setelah status success</span>
                  </div>
                </div>
    
                {maxPointsForOrder >= pointsSummary.rules.minimumRedeem ? (
                  <>
                    <div className="points-redeem-head">
                      <span>Gunakan</span>
                      <strong>
                        {pointsToRedeem.toLocaleString("id-ID")} pts
                        {pointsToRedeem > 0
                          ? " · -" +
                            formatIDR(
                              pointsToRedeem *
                                pointsSummary.rules.pointValueIdr,
                            )
                          : ""}
                      </strong>
                    </div>
                    <input
                      className="points-range"
                      type="range"
                      min={0}
                      max={maxPointsForOrder}
                      step={pointsSummary.rules.redeemStep}
                      value={Math.min(pointsToRedeem, maxPointsForOrder)}
                      onChange={(event) =>
                        onPointsToRedeemChange(Number(event.target.value))
                      }
                      aria-label="Lacte Points yang digunakan"
                    />
                    <div className="points-redeem-actions">
                      <span>
                        Maks. {maxPointsForOrder.toLocaleString("id-ID")} pts
                        ·{" "}
                        {Math.round(pointsSummary.rules.maxRedeemRate * 100)}%
                        subtotal
                      </span>
                      <button
                        type="button"
                        onClick={onUseMaxPoints}
                      >
                        Pakai maksimal
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="points-checkout-note">
                    Points Anda belum bisa dipakai di transaksi ini — butuh
                    minimal {pointsSummary.rules.minimumRedeem} points, atau
                    nominalnya terlalu kecil. Silakan naikkan nominalnya.
                  </p>
                )}
              </div>
            ) : (
              <p className="inline-message warning">
                {pointsError ||
                  "Saldo Lacte Points gagal dimuat. Coba refresh halaman."}
              </p>
            )
          ) : (
            <div className="points-guest-callout">
              <span>N+</span>
              <p>
                Setiap Rp2.000 eligible spend menghasilkan 1 point. Masuk
                ke akun {BRAND.shortName} agar points Anda mulai terkumpul.
              </p>
            </div>
          )}
          {pointsError && pointsSummary && (
            <p className="inline-message warning">{pointsError}</p>
          )}
        </div>
  );
}
