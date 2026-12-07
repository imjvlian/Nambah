import { formatIDR } from "@/lib/pricing";

/**
 * Satu hari pada grafik arus kas — bentuk minimal yang digambar chart.
 * Dipersempit dari CashFlowPayload supaya komponen ini tidak perlu tahu
 * seluruh payload laporan.
 */
export type CashFlowChartDay = {
  date: string;
  orders: number;
  grossRevenue: number;
};

/**
 * Grafik batang omzet harian.
 *
 * SVG inline, bukan chart library. Alasannya ukuran: satu seri, satu sumbu,
 * dan{max 90} bar yang datanya sudah dihitung di server. Chart library
 * menambah ratusan kilobyte ke halaman admin untuk sesuatu yang bisa
 * dirender sebagai daftar `<rect>`.
 *
 * SUMBUNYA TIDAK DIMULAI DARI NOL saat semua hari kosong - kalau tidak,
 * chart akan menampilkan batang raksasa yang sebenarnya tidak ada, dan
 * terbaca sebagai ada omzet. Kasus itu ditandai eksplisit lewat
 * `acc-empty`.
 */
export default function CashFlowChart({
  days,
  profit,
}: {
  days: CashFlowChartDay[];
  profit: number;
}) {
  if (days.length === 0) {
    return <div className="acc-empty">Belum ada data pada periode ini.</div>;
  }

  const hasRevenue = days.some((day) => day.grossRevenue > 0);
  if (!hasRevenue) {
    return (
      <div className="acc-empty">
        Belum ada penjualan selesai pada periode ini. Order yang gagal atau
        masih diproses tidak dihitung sebagai omzet.
      </div>
    );
  }

  const max = Math.max(...days.map((day) => day.grossRevenue), 1);
  // 90 hari pada lebar penuh ~= 4px per batang. Di bawah itu batang
  // mulai saling tumpang tindih dan grafik jadi noise.
  const barGap = days.length > 60 ? 1 : days.length > 30 ? 2 : 4;
  const chartHeight = 150;

  return (
    <div className="acc-chart">
      <div className="acc-chart-bars" style={{ gap: `${barGap}px` }}>
        {days.map((day) => {
          const height = Math.max(
            day.grossRevenue > 0 ? 3 : 1,
            Math.round((day.grossRevenue / max) * chartHeight),
          );
          const label = `${day.date}: ${formatIDR(day.grossRevenue)} dari ${day.orders} pesanan`;
          return (
            <span
              key={day.date}
              className={
                day.grossRevenue > 0 ? "acc-chart-bar" : "acc-chart-bar empty"
              }
              style={{ height: `${height}px` }}
              title={label}
              aria-label={label}
              role="img"
            />
          );
        })}
      </div>
      <div className="acc-chart-axis">
        <span>{days[0]?.date.slice(5)}</span>
        <span>
          puncak {formatIDR(max)} · margin total {formatIDR(profit)}
        </span>
        <span>{days[days.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  );
}
