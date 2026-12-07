import { useState } from "react";
import PaymentMethodIcon from "@/components/PaymentMethodIcon";
import { groupPaymentMethods } from "@/lib/payment-method-groups";

/**
 * Daftar metode pembayaran per kanal dalam grup (QRIS / E-Wallet /
 * Virtual Account) — tiap kanal berupa kartu kecil berikon logonya.
 *
 * Grup collapse secara default; user membuka grup yang ingin dilihat.
 * Grup yang berisi metode terpilih selalu terbuka, jadi tidak pernah
 * terlihat "hilang" setelah dipilih.
 *
 * Kanal aktif datang dari `paymentMethods` (DB / fallback statis);
 * pengelompokan mengikuti konvensi id di `payment-method-groups.ts`.
 */

export type PaymentMethodCardData = {
  id: string;
  name: string;
  detail: string;
};

type PaymentMethodGroupsProps = {
  methods: PaymentMethodCardData[];
  paymentId: string;
  onSelect: (id: string) => void;
};

export default function PaymentMethodGroups({
  methods,
  paymentId,
  onSelect,
}: PaymentMethodGroupsProps) {
  const groups = groupPaymentMethods(methods);

  /*
   * Label grup yang dibuka manual oleh user. Awalnya kosong — semua grup
   * collapse — kecuali grup berisi metode terpilih (lihat isGroupOpen).
   */
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  const isGroupOpen = (label: string) =>
    openGroups.has(label) ||
    groups.some(
      (group) =>
        group.label === label &&
        group.methods.some(({ id }) => id === paymentId),
    );

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <>
      {groups.map((group) => (
        <div className="payment-group" key={group.label}>
          <button
            type="button"
            className="payment-group-toggle"
            aria-expanded={isGroupOpen(group.label)}
            onClick={() => toggleGroup(group.label)}
          >
            <span className="payment-group-label">{group.label}</span>
            <span className="payment-group-chevron">
              <svg
                viewBox="0 0 10 6"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M1 1l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
          {isGroupOpen(group.label) && (
            <div className="payment-grid">
              {group.methods.map((method) => (
                <label
                  className={`payment-card ${
                    paymentId === method.id ? "active" : ""
                  }`}
                  key={method.id}
                >
                  <input
                    checked={paymentId === method.id}
                    name="payment"
                    type="radio"
                    value={method.id}
                    onChange={() => onSelect(method.id)}
                  />
                  <span className="payment-card-icon">
                    <PaymentMethodIcon id={method.id} />
                  </span>
                  <span className="payment-card-name">{method.name}</span>
                  <span className="payment-card-detail">{method.detail}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
