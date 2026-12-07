/**
 * Formatter tanggal untuk permukaan admin.
 *
 * Dipindah dari AdminDashboard.tsx (29 Okt 2026) supaya sub-komponen
 * admin yang membutuhkannya tidak perlu impor dari komponen raksasa itu.
 */

export function formatTime(value: string | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/**
 * Label tanggal untuk baris harian arus kas.
 *
 * Bucket harian memakai kunci `YYYY-MM-DD` hasil `toISOString()` di server,
 * jadi string itu sudah MEWAKILI tengah malam UTC - bukan jam dinding.
 * `new Date("2026-10-14")` akan mem-parse-nya sebagai tengah malam
 * LOKAL, dan di server yang timezone-nya bukan UTC tanggalnya bisa geser
 * sehari. Karena itu offset nol ditulis secara eksplisit, lalu diformat
 * dengan `timeZone: UTC` supaya hasilnya tidak ikut timezone browser
 * operator.
 */
export function formatWibDayLabel(dayKey: string) {
  const date = new Date(`${dayKey}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return dayKey;

  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
