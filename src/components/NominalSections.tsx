import { useMemo } from "react";
import type { Game } from "@/lib/catalog";
import { formatIDR, getReferenceDiscountPercent } from "@/lib/pricing";
import { sortNominalItems } from "@/lib/nominal-sort";

/**
 * Langkah 2 checkout: pilihan nominal berkelompok.
 *
 * Dipindah dari `TopupExperience.tsx` (29 Okt 2026) tanpa perubahan
 * perilaku: pengelompokan seksi, urutan mingguan/bulanan, kartu paket,
 * dan glyph visual per jenis item tetap persis sama — hanya tempatnya.
 * Test pengunci pengelompokan ada di `tests/nominal-grouping.test.ts`, yang
 * sekarang membaca berkas ini.
 */

export type ProductGroup = "hemat" | "populer" | "langganan" | "promo";
export type ProductArtwork = {
  src: string;
  alt: string;
  kind: "nominal" | "cover";
};
type GroupedPackage = Game["packages"][number] & { groups?: ProductGroup[] };
type NominalSectionId =
  "special" | "first-top-up" | "weekly-monthly" | "top-up";

const GROUP_OPTIONS: Array<{ id: ProductGroup; label: string }> = [
  { id: "hemat", label: "Hemat" },
  { id: "populer", label: "Populer" },
  { id: "langganan", label: "Langganan" },
  { id: "promo", label: "Promo" },
];

const NOMINAL_SECTIONS: Array<{
  id: NominalSectionId;
  label: string;
  description: string;
  featured?: boolean;
}> = [
  {
    id: "special",
    label: "Item Spesial",
    description: "Pass, membership, dan item khusus.",
    featured: true,
  },
  {
    id: "first-top-up",
    label: "First Top Up",
    description: "Bonus pembelian pertama dan paket double.",
    featured: true,
  },
  {
    id: "weekly-monthly",
    label: "Paket Mingguan / Bulanan",
    description: "Paket berulang dengan periode mingguan atau bulanan.",
  },
  {
    id: "top-up",
    label: "Top Up",
    description: "Nominal reguler untuk top up instan.",
    featured: true,
  },
];

function groupsOf(item: Game["packages"][number]) {
  return ((item as GroupedPackage).groups ?? []) as ProductGroup[];
}

/**
 * Catatan yang isinya sudah tercermin sebagai badge grup (hemat, langganan,
 * membership, dst) tidak dirender dua kali.
 */
function isOnlyGroupNote(note?: string) {
  return Boolean(
    note &&
      /^(hemat|populer|popular|langganan|promo|membership|member|weekly|monthly|pass|subscription|subscribe)$/i.test(
        note.trim(),
      ),
  );
}

function getPackageVisualKind(game: Game, item: Game["packages"][number]) {
  const text = `${game.name} ${item.label} ${item.note ?? ""}`.toLowerCase();
  /*
   * First Top Up adalah item currency (diamonds) - glyph diamond memang
   * tepat untuknya (keputusan owner 20 Okt 2026). Tidak ada cabang
   * khusus: labelnya menyebut "Diamonds" dan jatuh ke cabang diamond.
   */
  if (/(weekly|pass|membership|member|starlight|langganan)/i.test(text))
    return "pass";
  if (/(diamond|diamonds)/i.test(text)) return "diamond";
  if (/(\buc\b|unknown cash)/i.test(text)) return "uc";
  if (/robux/i.test(text)) return "robux";
  if (/(voucher|gift card|wallet)/i.test(text)) return "voucher";
  return "default";
}

function packageVisualLabel(kind: ReturnType<typeof getPackageVisualKind>) {
  if (kind === "diamond") return "◆";
  if (kind === "pass") return "PASS";
  if (kind === "uc") return "UC";
  if (kind === "robux") return "R$";
  if (kind === "voucher") return "V";
  return "N+";
}

function getNominalSectionId(
  item: Game["packages"][number],
): NominalSectionId {
  const text = `${item.label} ${item.note ?? ""}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (
    /(first top up|first topup|first recharge|top up pertama|topup pertama|double diamond|double diamonds|double bonus)/i.test(
      text,
    )
  ) {
    return "first-top-up";
  }

  if (
    /(weekly diamond pass|weekly elite|monthly elite|weekly epic|monthly epic|weekly pack|monthly pack|weekly bundle|monthly bundle|weekly card|monthly card|paket mingguan|paket bulanan|mingguan|bulanan)/i.test(
      text,
    )
  ) {
    return "weekly-monthly";
  }

  if (
    /(weekly diamond pass|twilight pass|starlight|battle pass|booyah pass|elite pass|membership|member|welkin|lunite subscription|special item|special pack|special|\bpass\b)/i.test(
      text,
    )
  ) {
    return "special";
  }

  return "top-up";
}

/*
 * Urutan jenis di seksi mingguan/bulanan (permintaan owner 20 Okt 2026):
 * pass dulu (WDP 1x -> 2x -> 3x), lalu Elite/Epic (mingguan -> bulanan),
 * sisanya di belakang. Dalam satu jenis, urutan sortNominalItems
 * dipertahankan (Array.sort stabil).
 */
function rankJenisMingguan(
  item: Game["packages"][number],
): [number, number] {
  const text = `${item.label}`.toLowerCase();
  if (/(pass|card)/.test(text)) {
    const pengali = /3x/.test(text) ? 2 : /2x/.test(text) ? 1 : 0;
    return [0, pengali];
  }
  if (/(elite|epic)/.test(text)) {
    return [1, /(monthly|bulanan)/.test(text) ? 1 : 0];
  }
  return [2, 0];
}

function urutkanSeksiMingguanBulanan(
  items: Array<Game["packages"][number]>,
): Array<Game["packages"][number]> {
  return [...items].sort((a, b) => {
    const [jenisA, subA] = rankJenisMingguan(a);
    const [jenisB, subB] = rankJenisMingguan(b);
    if (jenisA !== jenisB) return jenisA - jenisB;
    return subA - subB;
  });
}

/**
 * Satu kartu compact untuk semua nominal — dipakai seksi Best Deals maupun
 * tiap seksi nominal, supaya tampilannya identik di mana pun. Badge peringkat
 * sengaja tidak ada: penanda sudah lewat dari posisi di seksi Best Deals.
 */
function PackageCard({
  item,
  game,
  active,
  artwork,
  onSelect,
}: {
  item: Game["packages"][number];
  game: Game;
  active: boolean;
  artwork?: ProductArtwork | null;
  onSelect: () => void;
}) {
  const referenceDiscount = getReferenceDiscountPercent(
    item.referencePrice,
    item.sellingPrice,
  );
  const groups = groupsOf(item);
  const visualKind = getPackageVisualKind(game, item);
  const showReference = item.referencePrice > item.sellingPrice;

  return (
    <button
      className={`package-option package-priced package-card-v4 ${active ? "active" : ""}`}
      type="button"
      aria-pressed={active}
      onClick={onSelect}
    >
      <span
        className={`package-item-visual ${visualKind} package-card-v4-visual`}
        aria-hidden={artwork ? undefined : true}
        style={artwork ? { overflow: "hidden", padding: 2 } : undefined}
      >
        {artwork ? (
          <img
            src={artwork.src}
            alt={artwork.alt}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
        ) : (
          packageVisualLabel(visualKind)
        )}
      </span>

      <span className="package-card-v4-body">
        <span className="package-card-v4-title">{item.label}</span>
      </span>

      <span className="package-card-v4-price">
        <strong className="package-current-price">
          {formatIDR(item.sellingPrice)}
        </strong>
        {(showReference || referenceDiscount > 0) && (
          <span className="package-reference-row">
            {showReference && <del>{formatIDR(item.referencePrice)}</del>}
            {referenceDiscount > 0 && <b>-{referenceDiscount}%</b>}
          </span>
        )}
      </span>

      {(groups.length > 0 || (item.note && !isOnlyGroupNote(item.note))) && (
        <span className="package-card-v4-meta">
          {groups.slice(0, 2).map((group) => (
            <b className={`package-badge ${group}`} key={group}>
              {GROUP_OPTIONS.find((option) => option.id === group)?.label ??
                group}
            </b>
          ))}
          {item.note && !isOnlyGroupNote(item.note) && (
            <b className="package-badge package-badge-note">{item.note}</b>
          )}
        </span>
      )}
    </button>
  );
}

type NominalSectionsProps = {
  game: Game;
  bestDealItems: Game["packages"][number][];
  selectedPackageId: string;
  artworkByPackageId?: Record<string, ProductArtwork | null>;
  onSelectPackage: (item: Game["packages"][number]) => void;
};

export default function NominalSections({
  game,
  bestDealItems,
  selectedPackageId,
  artworkByPackageId,
  onSelectPackage,
}: NominalSectionsProps) {
  const nominalSections = useMemo(
    () =>
      NOMINAL_SECTIONS.map((section) => {
        const items = sortNominalItems(
          game.packages.filter(
            (item) => getNominalSectionId(item) === section.id,
          ),
        );
        return {
          ...section,
          items:
            section.id === "weekly-monthly"
              ? urutkanSeksiMingguanBulanan(items)
              : items,
        };
      }).filter((section) => section.items.length > 0),
    [game],
  );

  return (
    <div className="form-block nominal-form-block nominal-form-grouped">
      <div className="form-label">
        <span className="step-number">2</span>
        <div>
          <strong>Pilih nominal</strong>
          <small>
            Semua nominal sudah kami kelompokkan agar mudah dicari.
          </small>
        </div>
      </div>

      {bestDealItems.length > 0 && (
        <section
          className="nominal-section nominal-section-best-deals"
          aria-labelledby="best-deals-heading"
        >
          <div className="nominal-section-heading">
            <div>
              <strong id="best-deals-heading">
                Best Deals
                <span className="nominal-section-spark" aria-hidden="true">
                  ✦
                </span>
              </strong>
              <small>
                Nominal unggulan dan paling dicari untuk {game.name}.
              </small>
            </div>
            <span>{bestDealItems.length} pilihan</span>
          </div>

          <div className="package-grid package-grid-v3">
            {bestDealItems.map((item) => (
              <PackageCard
                key={`best-deal-${item.id}`}
                item={item}
                game={game}
                active={selectedPackageId === item.id}
                artwork={artworkByPackageId?.[item.id]}
                onSelect={() => onSelectPackage(item)}
              />
            ))}
          </div>
        </section>
      )}

      <div className="nominal-section-stack">
        {nominalSections.map((section) => (
          <section
            className={`nominal-section nominal-section-${section.id}`}
            key={section.id}
          >
            <div className="nominal-section-heading">
              <div>
                <strong>
                  {section.label}
                  {section.featured && (
                    <span className="nominal-section-spark" aria-hidden="true">
                      ✦
                    </span>
                  )}
                </strong>
                <small>{section.description}</small>
              </div>
              <span>{section.items.length} pilihan</span>
            </div>

            <div className="package-grid package-grid-v3">
              {section.items.map((item) => (
                <PackageCard
                  key={`${section.id}-${item.id}`}
                  item={item}
                  game={game}
                  active={selectedPackageId === item.id}
                  artwork={artworkByPackageId?.[item.id]}
                  onSelect={() => onSelectPackage(item)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
