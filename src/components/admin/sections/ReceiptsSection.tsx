import ReceiptPreview from "@/components/ReceiptPreview";
import SectionHead from "@/components/admin/SectionHead";
import { formatTime } from "@/components/admin/admin-format";

/**
 * Seksi dashboard admin: log pengiriman email (receipt).
 *
 * Dipindah dari AdminDashboard.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Pemuatan data tetap di parent; komponen ini hanya merender.
 */

export type ReceiptRow = {
  id: number;
  orderId: string;
  channel: string;
  recipient: string;
  provider: string;
  status: string;
  providerMessageId: string | null;
  attempts: number;
  lastError: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/**
 * Status pengiriman receipt, diterjemahkan.
 *
 * Nilai di database tetap bahasa Inggris (`pending`, `sending`, `sent`,
 * `failed`) karena itu yang dipakai constraint di migrasi 011 dan yang
 * dibaca cron. Yang diterjemahkan hanya yang DITAMPILKAN - mengubah nilai
 * di database akan membuat cron tidak mengenali statusnya.
 */
const RECEIPT_STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu",
  sending: "Mengirim",
  sent: "Terkirim",
  failed: "Gagal",
};

export default function ReceiptsSection({ receipts }: { receipts: ReceiptRow[] }) {
  return (
    <>
      {/*
         * Halaman ini sebelumnya bernama "Bukti Transfer" dengan
         * keterangan "Verifikasi bukti bayar", padahal isinya adalah
         * log pengiriman EMAIL. Tidak ada alur verifikasi pembayaran
         * manual di sistem ini - jadi nama lama tidak hanya
         * menyesatkan, tapi menjanjikan fitur yang memang tidak ada.
         *
         * Sekarang namanya sesuai isi. Kalau nanti memang butuh
         * verifikasi transfer manual, itu fitur BARU dan harus dibuat
         * terpisah, bukan disamarkan lewat nama menu.
         */}
        <SectionHead
          eyebrow="Operasional"
          title="Log pengiriman email"
          copy="Status pengiriman receipt ke user lewat Brevo. Bukan halaman verifikasi pembayaran."
        />
      
        <ReceiptPreview />
      
        <div className="acc-table-card">
          <div className="acc-receipts-head">
            <span>Order</span>
            <span>Penerima</span>
            <span>Penyedia</span>
            <span>Percobaan</span>
            <span>Status</span>
          </div>
          {receipts.map((receipt) => (
            <div className="acc-receipts-row" key={receipt.id}>
              <div>
                <strong>{receipt.orderId}</strong>
                <span>{formatTime(receipt.createdAt)}</span>
              </div>
              <span>{receipt.recipient}</span>
              <div>
                <strong>{receipt.provider}</strong>
                <span>
                  {receipt.providerMessageId
                    ? receipt.providerMessageId
                    : "Belum ada ID pesan"}
                </span>
              </div>
              <strong>{receipt.attempts}</strong>
              <div>
                <span className={`acc-status receipt-${receipt.status}`}>
                  {RECEIPT_STATUS_LABEL[receipt.status] ??
                    receipt.status}
                </span>
                {receipt.lastError && (
                  <small className="acc-error-text">
                    {receipt.lastError}
                  </small>
                )}
              </div>
            </div>
          ))}
          {receipts.length === 0 && (
            <div className="acc-empty">
              Belum ada log pengiriman email.
            </div>
          )}
        </div>
    </>
  );
}
