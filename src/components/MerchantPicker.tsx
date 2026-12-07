/**
 * Langkah 5 checkout jalur ritel: pilih toko penerima pesanan.
 *
 * Dipindah dari TopupExperience.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Render bersyarat `isMerchantRetail` tetap di parent.
 */

/**
 * Toko ritel yang bisa dipilih di checkout.
 *
 * HANYA nama, lokasi, dan tarif yang dikirim. Tidak ada kode toko, PIN,
 * atau id akun kasir di sini - kolom itu hanya dipakai server-side saat
 * kasir memindai, dan membocorkannya ke browser pembeli berarti siapa pun
 * bisa mencoba login ke konter.
 */
export type PublicMerchant = {
  id: string;
  name: string;
  address: string | null;
};

type MerchantPickerProps = {
  merchants: PublicMerchant[];
  selectedMerchantId: string;
  onSelectMerchant: (id: string) => void;
};

export default function MerchantPicker({
  merchants,
  selectedMerchantId,
  onSelectMerchant,
}: MerchantPickerProps) {
  return (
    <div className="merchant-picker form-block">
        <div className="form-label">
          <span className="step-number">5</span>
          <div>
            <strong>Pilih toko</strong>
            <small>
              Anda membayar langsung ke toko ini. Lacte hanya membantu
              meneruskan pesanannya.
            </small>
          </div>
        </div>
    
        {!merchants.length ? (
          <p className="inline-message warning">
            Belum ada toko yang bisa menerima pesanan ini. Silakan
            pilih metode pembayaran lain.
          </p>
        ) : (
          <div className="payment-list">
            {merchants.map((merchant) => (
              <label
                className={`payment-option ${selectedMerchantId === merchant.id ? "active" : ""}`}
                key={merchant.id}
              >
                <input
                  checked={selectedMerchantId === merchant.id}
                  name="merchant"
                  type="radio"
                  value={merchant.id}
                  onChange={() => onSelectMerchant(merchant.id)}
                />
                <span className="radio-dot" />
                <span>
                  <strong>{merchant.name}</strong>
                  {merchant.address ? (
                    <small>{merchant.address}</small>
                  ) : null}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
  );
}
