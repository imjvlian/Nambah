import Link from "next/link";
import AffiliatePerformancePanel from "@/components/AffiliatePerformancePanel";
import AffiliateDirectoryPanel from "@/components/AffiliateDirectoryPanel";
import SectionHead from "@/components/admin/SectionHead";
import { formatTime } from "@/components/admin/admin-format";
import { formatIDR } from "@/lib/pricing";

/**
 * Seksi dashboard admin: afiliasi (mitra).
 *
 * Dipindah dari AdminDashboard.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Guard `overview && affiliateData` tetap di parent.
 */

export type AffiliatePayload = {
  stats: {
    affiliates: number;
    active: number;
    pending: number;
    available: number;
    reserved: number;
    withdrawn: number;
    cancelled: number;
  };
  affiliates: Array<{
    code: string;
    displayName: string;
    userId: string | null;
    commissionRate: number;
    status: string;
    createdAt: string;
  }>;
  commissions: Array<{
    id: number;
    affiliateCode: string;
    orderId: string;
    baseProfit: number;
    rate: number;
    amount: number;
    status: string;
    availableAt: string | null;
    createdAt: string;
  }>;
};

/**
 * Status komisi, diterjemahkan.
 *
 * Nilai di database tetap bahasa Inggris karena dibaca constraint dan
 * dipakai logika pencairan. Yang diterjemahkan hanya yang ditampilkan.
 */
/*
 * Fee layanan merchant pada satu baris transaksi.
 *
 * Nilai ini datang dari PostgREST sebagai number, string, atau null
 * tergantung kolomnya. `Number(null)` adalah 0 dan `Number("")` adalah 0,
 * jadi konversi aman - tapi tetap ditulis eksplisit supaya nilainya
 * tidak ikut berubah kalau bentuk kolomnya nanti berbeda.
 */
const numFee = (value: number | string | null) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * Pilihan periode untuk kedua laporan.
 *
 * Satu daftar untuk Arus Kas dan Transaksi. Kalau masing-masing punya daftar
 * sendiri, Adding one preset to one report and forgetting the other will
 * create a silent difference.
 */
const REPORT_PRESET_OPTIONS = [
  { value: "7", label: "7 hari" },
  { value: "30", label: "30 hari" },
  { value: "90", label: "90 hari" },
] as const;

/**
 * Baris per halaman untuk tabel "Catatan kas harian".
 *
 * 14 dipilih karena satu halaman jadi muat di layar laptop tanpa scroll
 * dan tombol paginasi masih terlihat - kalau 30, operator harus menggulir
 * ke bawah hanya untuk menemukan tombol "Berikutnya", lalu menggulir lagi
 * untuk kembali ke tabel. Tabel dengan paginasi yang tersembunyi di bawah
 * lipatan adalah paginasi yang tidak dipakai.
 */
const CASH_DAYS_PER_PAGE = 14;

const COMMISSION_STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu",
  available: "Siap dicairkan",
  withdrawn: "Sudah dicairkan",
  cancelled: "Batal",
};

export default function AffiliatesSection({
  affiliateData,
}: {
  affiliateData: AffiliatePayload;
}) {
  return (
    <>
      <SectionHead
          eyebrow="Mitra"
          title="Afiliasi"
          copy="Satu tempat untuk mitra: periksa permintaan, buat dan hubungkan kode, bagikan link, lalu pantau kinerjanya. Pencairan ada di halaman terpisah."
          action={
            <div className="acc-action-panel">
              <Link className="acc-primary-link" href="/admin/affiliates">
                Buka pencairan afiliasi →
              </Link>
            </div>
          }
        />
      
        {/*
          Urutannya mengikuti pertanyaan operator:
            "ada yang minta gabung?" -> permissions
            "mitra saya siapa, link-nya mana?" -> direktori
            "bagaimana hasilnya?" -> kinerja + ledger
          Direktori tidak lagi hidup di halaman pencairan, jadi
          membuat mitra tidak lagi menuntut perpindahan halaman.
        */}
        <AffiliatePerformancePanel />
        <AffiliateDirectoryPanel />
      
        <div className="acc-metrics">
          <article>
            <small>Mitra aktif</small>
            <strong>{affiliateData.stats.active}</strong>
            <span>dari {affiliateData.stats.affiliates} mitra</span>
          </article>
          <article>
            <small>Menunggu</small>
            <strong>{formatIDR(affiliateData.stats.pending)}</strong>
            <span>order lunas atau diproses</span>
          </article>
          <article>
            <small>Siap dicairkan</small>
            <strong>{formatIDR(affiliateData.stats.available)}</strong>
            <span>{formatIDR(affiliateData.stats.reserved)} sedang dipesan</span>
          </article>
          <article>
            <small>Sudah dibayar</small>
            <strong>{formatIDR(affiliateData.stats.withdrawn)}</strong>
            <span>pencairan selesai</span>
          </article>
        </div>
      
        <div className="acc-table-card">
          <div className="acc-receipts-head">
            <span>Order</span>
            <span>Mitra</span>
            <span>Laba dasar</span>
            <span>Komisi</span>
            <span>Status</span>
          </div>
          {affiliateData.commissions.slice(0, 50).map((row) => (
            <div className="acc-receipts-row" key={row.id}>
              <div>
                <strong>{row.orderId}</strong>
                <span>{formatTime(row.createdAt)}</span>
              </div>
              <span>{row.affiliateCode}</span>
              <strong>{formatIDR(row.baseProfit)}</strong>
              <strong>{formatIDR(row.amount)}</strong>
              <span className={"acc-status " + row.status}>
                {COMMISSION_STATUS_LABEL[row.status] ?? row.status}
              </span>
            </div>
          ))}
          {affiliateData.commissions.length === 0 && (
            <div className="acc-empty">Belum ada riwayat komisi.</div>
          )}
        </div>
    </>
  );
}
