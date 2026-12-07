import {
  accountFieldOptionLabel,
  accountFieldOptionValue,
  sanitizeAccountField,
  type GameAccountSchema,
} from "@/lib/game-account";
import {
  summarizePurchaseLimit,
  type PublicPurchaseLimit,
} from "@/lib/purchase-limit-ux";

/**
 * Langkah 1 checkout: data akun target + banner auto-check username.
 *
 * Dipindah dari TopupExperience.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Sanitasi input tetap dilakukan di sini (logika field),
 * sedangkan reset error/status checker tetap milik parent lewat
 * onUserIdChange/onServerChange.
 */

export type UsernameCheckStatus =
  | "idle"
  | "loading"
  | "success"
  | "pending"
  | "error"
  // Provider tidak tersedia untuk game ini (route belum dikonfigurasi, atau
  // game memang tidak memakai checker eksternal). Bukan kegagalan — form tetap
  // valid dan checkout tetap bisa dilanjutkan.
  | "unavailable";

export type UsernameCheckState = {
  status: UsernameCheckStatus;
  nickname?: string;
  server?: string;
  region?: string | null;
  message?: string;
  purchaseLimit?: PublicPurchaseLimit | null;
};

type AccountTargetFormProps = {
  accountSchema: GameAccountSchema;
  userId: string;
  serverId: string;
  accountError: string;
  canCheckUsername: boolean;
  usernameCheck: UsernameCheckState;
  onUserIdChange: (value: string) => void;
  onServerChange: (value: string) => void;
};

export default function AccountTargetForm({
  accountSchema,
  userId,
  serverId,
  accountError,
  canCheckUsername,
  usernameCheck,
  onUserIdChange,
  onServerChange,
}: AccountTargetFormProps) {
  return (
    <div
          className="form-block account-form-block"
          id="account-data"
          style={{ scrollMarginTop: "90px" }}
        >
          {accountError && (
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
                <strong>Data akun belum lengkap</strong>
                <small>{accountError}</small>
              </span>
            </div>
          )}
          <div className="form-label">
            <span className="step-number">1</span>
            <div>
              <strong>Data akun</strong>
              <small>{accountSchema.helper}</small>
            </div>
          </div>
          <div
            className={accountSchema.server ? "input-grid two" : "input-grid"}
          >
            <label>
              <span>{accountSchema.user.label}</span>
              <input
                inputMode={accountSchema.user.inputMode}
                maxLength={accountSchema.user.maxLength}
                placeholder={accountSchema.user.placeholder}
                value={userId}
                onChange={(event) => {
                  onUserIdChange(
                    sanitizeAccountField(
                      event.target.value,
                      accountSchema.user,
                    ),
                  );
                }}
              />
            </label>
            {accountSchema.server && (
              <label>
                <span>{accountSchema.server.label}</span>
                {accountSchema.server.options ? (
                  <select
                    value={serverId}
                    onChange={(event) => {
                      onServerChange(event.target.value);
                    }}
                  >
                    <option value="">
                      {accountSchema.server.placeholder}
                    </option>
                    {accountSchema.server.options.map((option) => (
                      <option
                        key={accountFieldOptionValue(option)}
                        value={accountFieldOptionValue(option)}
                      >
                        {accountFieldOptionLabel(option)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    inputMode={accountSchema.server.inputMode}
                    maxLength={accountSchema.server.maxLength}
                    placeholder={accountSchema.server.placeholder}
                    value={serverId}
                    onChange={(event) => {
                      onServerChange(
                        sanitizeAccountField(
                          event.target.value,
                          accountSchema.server!,
                        ),
                      );
                    }}
                  />
                )}
              </label>
            )}
          </div>
    
          {canCheckUsername && usernameCheck.status !== "idle" && (
            <div className="account-auto-check" aria-live="polite">
              <div
                className={`account-check-banner ${usernameCheck.status}`}
                role="status"
              >
                {usernameCheck.status === "loading" ? (
                  <>
                    <span className="account-check-icon" aria-hidden="true">
                      ↻
                    </span>
                    <span className="account-check-copy">
                      <strong>Memeriksa akun...</strong>
                      {/* "Zone" hanya relevan untuk game yang menanyakan
                          server. Valorant, FC Mobile, dan 12 game lain tidak
                          punya kolom itu sama sekali. */}
                      <small>
                        {accountSchema.server
                          ? "Sebentar, kami memeriksa ID dan Zone Anda."
                          : "Sebentar, kami memeriksa ID akun Anda."}
                      </small>
                    </span>
                  </>
                ) : usernameCheck.status === "success" ? (
                  <>
                    <span className="account-check-icon" aria-hidden="true">
                      ✓
                    </span>
                    <span className="account-check-copy">
                      <span>
                        {accountSchema.kind === "phone" ||
                        accountSchema.kind === "numeric-bill" ? (
                          <>
                            a/n{" "}
                            <strong>{usernameCheck.nickname}</strong>
                          </>
                        ) : (
                          <>
                            Akun Anda{" "}
                            <strong>
                              {usernameCheck.nickname ?? "terverifikasi"}
                            </strong>
                          </>
                        )}
                        .
                      </span>
                      <small>
                        {[
                          usernameCheck.region,
                          // Tanpa Kolom server, `serverId` selalu kosong —
                          // menampilkan "Zone " dengan nilai kosong hanya
                          // menambah kebisingan.
                          accountSchema.server
                            ? `Zone ${usernameCheck.server ?? serverId}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                      {summarizePurchaseLimit(usernameCheck.purchaseLimit).map(
                        (line) => (
                          <small key={line}>{line}</small>
                        ),
                      )}
                    </span>
                  </>
                ) : usernameCheck.status === "unavailable" ? (
                  <>
                    <span className="account-check-icon" aria-hidden="true">
                      i
                    </span>
                    <span className="account-check-copy">
                      <strong>Pengecekan otomatis tidak tersedia</strong>
                      <small>{usernameCheck.message}</small>
                    </span>
                  </>
                ) : usernameCheck.status === "pending" ? (
                  <>
                    <span className="account-check-icon" aria-hidden="true">
                      …
                    </span>
                    <span className="account-check-copy">
                      <strong>Masih diproses</strong>
                      <small>{usernameCheck.message}</small>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="account-check-icon" aria-hidden="true">
                      !
                    </span>
                    <span className="account-check-copy">
                      <strong>Belum terverifikasi</strong>
                      <small>{usernameCheck.message}</small>
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
  );
}
