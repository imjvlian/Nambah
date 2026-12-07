import { formatTime } from "@/components/admin/admin-format";

export type ActionStatus = "idle" | "running" | "ok" | "error";

export type ActionState = {
  status: ActionStatus;
  /** Pesan singkat hasil terakhir, ditampilkan di bawah tombol. */
  message: string;
  /** Waktu hasil terakhir, supaya admin tahu ini data lama atau baru. */
  at: string | null;
};

const ACTION_STATE: Record<ActionStatus, string> = {
  idle: "",
  running: "⏳ ",
  ok: "✓ ",
  error: "! ",
};

/**
 * Tombol aksi supplier dengan status sendiri: spinner saat berjalan, lalu hasil
 * terakhir (sukses/gagal) beserta waktunya. Tanpa ini admin tidak bisa tahu
 * tombol mana yang sedang diproses atau hasil terakhirnya apa.
 */
export default function SupplierActionButton({
  action,
  label,
  busyLabel,
  busy,
  state,
  onClick,
}: {
  action: string;
  label: string;
  busyLabel: string;
  busy: string;
  state?: ActionState;
  onClick: () => void;
}) {
  const status = state?.status ?? "idle";
  const running = status === "running";

  return (
    <div className={`acc-action acc-action-${status}`} data-action={action}>
      <button
        type="button"
        onClick={onClick}
        disabled={Boolean(busy)}
        aria-busy={running || undefined}
      >
        {running ? busyLabel : label}
      </button>
      <span className="acc-action-status" role="status">
        {state?.message ? (
          <>
            <b aria-hidden="true">{ACTION_STATE[status]}</b>
            {state.message}
            {state.at ? <em>{formatTime(state.at)}</em> : null}
          </>
        ) : null}
      </span>
    </div>
  );
}
