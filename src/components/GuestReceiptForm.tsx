/**
 * Blok kontak struk untuk checkout tamu (email + WhatsApp).
 *
 * Dipindah dari TopupExperience.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Render bersyarat `viewerState === guest` tetap di parent.
 */

type GuestReceiptFormProps = {
  guestEmail: string;
  guestWhatsapp: string;
  contactError: string;
  onGuestEmailChange: (value: string) => void;
  onGuestWhatsappChange: (value: string) => void;
};

export default function GuestReceiptForm({
  guestEmail,
  guestWhatsapp,
  contactError,
  onGuestEmailChange,
  onGuestWhatsappChange,
}: GuestReceiptFormProps) {
  return (
    <div
          className="form-block guest-receipt-block"
          id="receipt-contact"
        >
          {contactError && (
            <div
              className="account-validation-error"
              role="alert"
              aria-live="assertive"
            >
              <span
                className="account-validation-error-icon"
                aria-hidden="true"
              >
                !
              </span>
              <span className="account-validation-error-copy">
                <strong>Kontak struk belum lengkap</strong>
                <small>{contactError}</small>
              </span>
            </div>
          )}
    
          <div className="form-label">
            <span className="step-number">✉</span>
            <div>
              <strong>Kirim struk ke</strong>
              <small>
                Anda belum masuk — struk transaksinya akan dikirim ke email
                dan WhatsApp ini.
              </small>
            </div>
          </div>
    
          <div className="input-grid two guest-receipt-fields">
            <label>
              <span>Email</span>
              <input
                autoComplete="email"
                inputMode="email"
                type="email"
                maxLength={254}
                placeholder="nama@email.com"
                value={guestEmail}
                onChange={(event) => onGuestEmailChange(event.target.value)}
              />
            </label>
    
            <label>
              <span>Nomor WhatsApp</span>
              <input
                autoComplete="tel"
                inputMode="tel"
                type="tel"
                maxLength={20}
                placeholder="081234567890"
                value={guestWhatsapp}
                onChange={(event) => onGuestWhatsappChange(event.target.value)}
              />
            </label>
          </div>
    
          <p className="guest-receipt-note">
            Kontak ini hanya dipakai untuk mengirim struk dan memperbarui
            status pesanan. Tidak untuk keperluan lain.
          </p>
        </div>
  );
}
