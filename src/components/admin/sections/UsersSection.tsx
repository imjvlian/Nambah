import SectionHead from "@/components/admin/SectionHead";
import { formatTime } from "@/components/admin/admin-format";
import { wouldRemoveLastSuperadmin } from "@/lib/admin-access-rules";
import { formatIDR } from "@/lib/pricing";

/**
 * Seksi dashboard admin: pengguna & akses.
 *
 * Dipindah dari AdminDashboard.tsx (29 Okt 2026) tanpa perubahan
 * perilaku. Filter & pagination tetap dihitung parent; komponen ini
 * menerima hasil turunannya plus callback perubahan.
 */

export type AdminAccountsPayload = {
  admins: Array<{
    userId: string;
    role: "admin" | "superadmin";
    active: boolean;
    createdAt: string | null;
    updatedAt: string | null;
    activeSuperadmins: number;
    email: string | null;
    displayName: string | null;
    whatsapp: string | null;
    /** Baris ini adalah akun yang sedang logged in. */
    isSelf: boolean;
  }>;
};

export type AdminUsersPayload = {
  users: Array<{
    userId: string;
    displayName: string | null;
    email: string | null;
    whatsapp: string | null;
    preferredReceiptChannel: string;
    profileUpdatedAt: string | null;
    orders: number;
    success: number;
    spend: number;
    lastOrderAt: string | null;
  }>;
  /** Jumlah seluruh akun terdaftar, bukan jumlah baris yang sedang tampil. */
  total: number;
};

/**
 * Baris pengguna per halaman.
 *
 * 25, bukan 100. Seratus baris sekaligus terlihat cukup sampai daftar ini
 * melewati angka itu - lalu user ke-101 dan seterusnya hilang tanpa jalan
 * apa pun untuk ditemukan. Yang lebih pendek lebih enak dibaca, dan
 * pencarian menutup sisanya.
 */
export const USERS_PER_PAGE = 25;

type UsersSectionProps = {
  canManageAdmins: boolean;
  adminAccounts: AdminAccountsPayload | null;
  busy: string;
  onChangeAdminAccess: (input: {
    userId: string;
    role: "admin" | "superadmin";
    active: boolean;
  }) => void;
  usersQuery: string;
  onUsersQueryChange: (value: string) => void;
  normalizedUsersQuery: string;
  filteredUsers: AdminUsersPayload["users"];
  visibleUsers: AdminUsersPayload["users"];
  usersData: AdminUsersPayload | null;
  promoteRole: Record<string, "admin" | "superadmin">;
  onPromoteRoleChange: (userId: string, role: "admin" | "superadmin") => void;
  usersPageCount: number;
  safeUsersPage: number;
  onUsersPageChange: (page: number) => void;
};

export default function UsersSection({
  canManageAdmins,
  adminAccounts,
  busy,
  onChangeAdminAccess,
  usersQuery,
  onUsersQueryChange,
  normalizedUsersQuery,
  filteredUsers,
  visibleUsers,
  usersData,
  promoteRole,
  onPromoteRoleChange,
  usersPageCount,
  safeUsersPage,
  onUsersPageChange,
}: UsersSectionProps) {
  return (
    <>
      <SectionHead
          eyebrow="Akun"
          title="Pengguna & akses"
          copy="Lookup customer memakai profile server-side dan agregasi transaksi tanpa mengekspos credential auth."
        />
      
        {/*
         * Kartu akun admin hanya untuk yang boleh mengelolanya.
         *
         * Menyembunyikan bagian ini di klien bukan pengaman - route-nya sudah
         * menolak 403. Tapi menampilkan tombol yang pasti ditolak
         * hanya membingungkan, dan membuat operator mengira fiturnya
         * rusak.
         */}
        {canManageAdmins && (
          <section className="acc-admin-access">
            <header className="acc-admin-access-head">
              <div>
                <h3>Akun admin</h3>
                <p>
                  {adminAccounts?.admins.filter((item) => item.active).length ?? 0} aktif
                  dari {adminAccounts?.admins.length ?? 0} akun terdaftar.
                  {" "}Menonaktifkan akses tidak langsung mengeluarkan orang dari
                  dashboard: sesi yang sedang berjalan tetap berlaku sampai
                  cookie habis, sekitar 2 jam.
                </p>
              </div>
            </header>
      
            <div className="acc-admin-access-list">
              {(adminAccounts?.admins ?? []).map((item) => {
                /*
                 * Syarat disable dihitung di klien dengan fungsi yang
                 * SAMA dengan yang dipakai server. Mengulang syaratnya
                 * di sini dengan tangan sudah pasti akan menyimpang
                 * begitu aturannya berubah.
                 */
                const blocksLastSuperadmin = wouldRemoveLastSuperadmin({
                  targetRole: item.role,
                  targetActive: item.active,
                  nextActive: false,
                  nextRole: item.role,
                  activeSuperadminCount: item.activeSuperadmins,
                });
                const isBusy = busy === `admin-access:${item.userId}`;
                const demoteBlocked = item.isSelf || blocksLastSuperadmin;
      
                return (
                  <div
                    className={`acc-admin-access-row${item.active ? "" : " is-off"}`}
                    key={item.userId}
                  >
                    <div>
                      <strong>
                        {item.displayName ?? item.email ?? item.userId.slice(0, 8) + "…"}
                        {item.isSelf && <em className="acc-self-tag">akun Anda</em>}
                      </strong>
                      <span>
                        {item.email ?? item.whatsapp ?? item.userId}
                      </span>
                    </div>
                    <span className={`acc-role-chip ${item.role}`}>
                      {item.role === "superadmin" ? "Superadmin" : "Admin"}
                    </span>
                    <span className={`acc-status ${item.active ? "success" : "failed"}`}>
                      {item.active ? "Aktif" : "Nonaktif"}
                    </span>
                    {item.active ? (
                      <button
                        type="button"
                        className="acc-btn-danger"
                        disabled={demoteBlocked || isBusy}
                        title={
                          item.isSelf
                            ? "Anda tidak bisa mencabut akses milik akun Anda sendiri."
                            : blocksLastSuperadmin
                              ? "Ini superadmin aktif terakhir. Menonaktifkannya akan menutup dashboard untuk semua orang."
                              : "Cabut akses dashboard dari akun ini."
                        }
                        onClick={() =>
                          void onChangeAdminAccess({
                            userId: item.userId,
                            role: item.role,
                            active: false,
                          })
                        }
                      >
                        {isBusy ? "Menyimpan..." : "Nonaktifkan"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="acc-btn"
                        disabled={isBusy}
                        onClick={() =>
                          void onChangeAdminAccess({
                            userId: item.userId,
                            role: item.role,
                            active: true,
                          })
                        }
                      >
                        {isBusy ? "Menyimpan..." : "Aktifkan lagi"}
                      </button>
                    )}
                  </div>
                );
              })}
              {adminAccounts && adminAccounts.admins.length === 0 && (
                <div className="acc-empty">Belum ada akun admin.</div>
              )}
            </div>
          </section>
        )}
      
        {/*
         * Pencarian + jumlah total.
         *
         * Jumlah total selalu ditulis walaupun tabel sedang memangkas. Tanpa
         * angka ini, operator tidak punya alasan untuk menduga
         * bahwa ada akun yang tidak terlihat - dan itulah bentuk
         * bug yang baru saja diperbaiki: user terdaftar tapi tidak
         * pernah muncul di mana pun.
         */}
        <div className="acc-users-toolbar">
          <label className="acc-field">
            <span>Cari pengguna</span>
            <input
              type="search"
              value={usersQuery}
              aria-label="Cari pengguna berdasarkan nama, email, atau WhatsApp"
              placeholder="nama, email, atau WhatsApp"
              onChange={(event) => onUsersQueryChange(event.target.value)}
            />
          </label>
          <p className="acc-table-note">
            {normalizedUsersQuery
              ? `${filteredUsers.length} dari ${usersData?.total ?? 0} akun cocok dengan "${usersQuery.trim()}".`
              : `${usersData?.total ?? 0} akun terdaftar. Akun yang belum pernah-ordered atau menyimpan profil tetap ikut dihitung.`}
          </p>
        </div>
      
        <div className="acc-table-card">
          <div className="acc-users-head">
            <span>Pengguna</span>
            <span>WhatsApp</span>
            <span>Pesanan</span>
            <span>Total belanja</span>
            {canManageAdmins && <span>Akses admin</span>}
          </div>
          {visibleUsers.map((item) => {
            /*
             * Status admin diambil dari daftar akun admin, bukan
             * dijawab ulang di sini. Dua sumber berarti dua jawaban
             * yang bisa berbeda - dan layar akan menampilkan "bukan
             * admin" untuk orang yang sebenarnya punya akses.
             */
            const adminRow = adminAccounts?.admins.find(
              (entry) => entry.userId === item.userId,
            );
            const canSeeControls = canManageAdmins;
            const chosenRole = promoteRole[item.userId] ?? "admin";
            const isBusy = busy === `admin-access:${item.userId}`;
      
            return (
            <div className="acc-users-row" key={item.userId}>
              <div>
                <strong>
                  {item.displayName ?? item.email ?? item.userId.slice(0, 8) + "…"}
                </strong>
                <span>
                  {item.displayName && item.email ? item.email : item.userId}
                </span>
              </div>
              <span>{item.whatsapp ?? "-"}</span>
              <strong>{item.orders} · {item.success} success</strong>
              <div>
                <strong>{formatIDR(item.spend)}</strong>
                <span>{formatTime(item.lastOrderAt)}</span>
              </div>
              {canSeeControls && (
                <div className="acc-users-access">
                  {adminRow ? (
                    <>
                      <span
                        className={`acc-role-chip ${adminRow.role}${
                          adminRow.active ? "" : " is-off"
                        }`}
                      >
                        {adminRow.role === "superadmin" ? "Superadmin" : "Admin"}
                      </span>
                      {!adminRow.active && <small>nonaktif</small>}
                    </>
                  ) : (
                    <>
                      <select
                        aria-label={`Role untuk ${item.displayName ?? item.email ?? item.userId}`}
                        value={chosenRole}
                        disabled={isBusy}
                        onChange={(event) =>
                          onPromoteRoleChange(
                            item.userId,
                            event.target.value as "admin" | "superadmin",
                          )
                        }
                      >
                        <option value="admin">Admin</option>
                        <option value="superadmin">Superadmin</option>
                      </select>
                      <button
                        type="button"
                        className="acc-btn"
                        disabled={isBusy}
                        onClick={() =>
                          void onChangeAdminAccess({
                            userId: item.userId,
                            role: chosenRole,
                            active: true,
                          })
                        }
                      >
                        {isBusy ? "..." : "Berikan"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            );
          })}
          {usersData && usersData.users.length === 0 && (
            <div className="acc-empty">Belum ada akun terdaftar.</div>
          )}
          {usersData &&
            usersData.users.length > 0 &&
            filteredUsers.length === 0 && (
              <div className="acc-empty">
                Tidak ada akun yang cocok dengan &quot;{usersQuery.trim()}&quot;.
              </div>
            )}
        </div>
      
        {usersPageCount > 1 && (
          <div className="acc-tx-pagination">
            <span>
              Menampilkan{" "}
              {safeUsersPage * USERS_PER_PAGE + 1}-
              {Math.min(
                (safeUsersPage + 1) * USERS_PER_PAGE,
                filteredUsers.length,
              )}{" "}
              dari {filteredUsers.length} akun
            </span>
            <div>
              <button
                type="button"
                disabled={safeUsersPage === 0}
                onClick={() => onUsersPageChange(Math.max(0, safeUsersPage - 1))}
              >
                Sebelumnya
              </button>
              <span className="acc-tx-pageinfo">
                {safeUsersPage + 1} / {usersPageCount}
              </span>
              <button
                type="button"
                disabled={safeUsersPage >= usersPageCount - 1}
                onClick={() =>
                  onUsersPageChange(
                    Math.min(usersPageCount - 1, safeUsersPage + 1),
                  )
                }
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
    </>
  );
}
