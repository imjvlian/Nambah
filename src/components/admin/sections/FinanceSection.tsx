import SectionHead from "@/components/admin/SectionHead";
import { formatTime } from "@/components/admin/admin-format";

/**
 * Seksi dashboard admin: rekonsiliasi keuangan.
 *
 * Dipindah dari AdminDashboard.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Pemuatan & menjalankan rekonsiliasi tetap di parent.
 */

export type FinancePayload = {
  stats: {
    checked: number;
    ok: number;
    warning: number;
    error: number;
  };
  rows: Array<{
    orderId: string;
    result: "ok" | "warning" | "error";
    issues: Array<{
      code: string;
      severity: "warning" | "error";
      message: string;
      expected?: number | string;
      actual?: number | string;
    }>;
    expected: Record<string, unknown>;
    actual: Record<string, unknown>;
    checkedAt: string;
  }>;
};

type FinanceSectionProps = {
  financeData: FinancePayload | null;
  busy: string;
  onRunReconciliation: () => void;
};

export default function FinanceSection({
  financeData,
  busy,
  onRunReconciliation,
}: FinanceSectionProps) {
  return (
    <>
      <SectionHead
          eyebrow="Keuangan"
          title="Rekonsiliasi keuangan"
          copy="Bandingkan frozen pricing, Midtrans, supplier cost, Points liability, dan affiliate ledger tanpa mengubah uang secara otomatis."
          action={
            <button
              className="acc-primary-link"
              type="button"
              disabled={Boolean(busy)}
              onClick={() => void onRunReconciliation()}
            >
              {busy === "finance-reconcile"
                ? "Memeriksa..."
                : "Jalankan rekonsiliasi"}
            </button>
          }
        />
      
        <div className="acc-metrics">
          <article>
            <small>Diperiksa</small>
            <strong>{financeData?.stats.checked ?? 0}</strong>
            <span>Snapshot terbaru</span>
          </article>
          <article>
            <small>Sesuai</small>
            <strong>{financeData?.stats.ok ?? 0}</strong>
            <span>Aturan keuangan cocok</span>
          </article>
          <article>
            <small>Peringatan</small>
            <strong>{financeData?.stats.warning ?? 0}</strong>
            <span>Perlu ditinjau</span>
          </article>
          <article>
            <small>Kesalahan</small>
            <strong>{financeData?.stats.error ?? 0}</strong>
            <span>Selisih penting</span>
          </article>
        </div>
      
        <div className="acc-table-card">
          <div className="acc-finance-head">
            <span>Order</span>
            <span>Diperiksa</span>
            <span>Masalah</span>
            <span>Hasil</span>
          </div>
          {(financeData?.rows ?? []).map((row) => (
            <div className="acc-finance-row" key={row.orderId}>
              <strong>{row.orderId}</strong>
              <span>{formatTime(row.checkedAt)}</span>
              <div>
                {row.issues.length === 0 ? (
                  <span>No mismatch</span>
                ) : (
                  row.issues.slice(0, 3).map((issue) => (
                    <small key={issue.code}>
                      {issue.code}: {issue.message}
                    </small>
                  ))
                )}
              </div>
              <span className={"acc-status finance-" + row.result}>
                {row.result}
              </span>
            </div>
          ))}
          {financeData && financeData.rows.length === 0 && (
            <div className="acc-empty">
              Belum ada financial reconciliation snapshot.
            </div>
          )}
        </div>
    </>
  );
}
