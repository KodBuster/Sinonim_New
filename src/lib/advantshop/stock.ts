import type { ProductSizeOption } from "@/lib/products";
import type { AdvantShopPhoto, AdvantShopProductDetails } from "./types";

export function getAvailableSizePickerSizes(
  item: Pick<AdvantShopProductDetails, "offers" | "sizeColorPicker">,
) {
  const sizes = item.sizeColorPicker?.sizes ?? [];
  const ids = new Set(item.offers?.map((offer) => offer.sizeId));
  const variants = sizes.filter((size) => ids.has(size.id));
  return variants.length ? variants : sizes;
}

export function getConfirmedSizeOptions(
  item: Pick<AdvantShopProductDetails, "offers" | "sizeColorPicker">,
): ProductSizeOption[] {
  return getAvailableSizePickerSizes(item).map(({ name }) => {
    const label = name.trim();
    return { value: label, label };
  });
}

export type AdvantShopStockInfo = {
  photos?: AdvantShopPhoto[] | null;
  /** Артикулы с карточки (включая модификации размеров) — для поиска. */
  offerArtNos?: string[];
  listPrice?: number;
  sizeOptions?: ProductSizeOption[];
  availableSizeOptions?: ProductSizeOption[];
  /** Производитель/бренд с карточки AdvantShop (не из свойств). */
  manufacturer?: string;
};

export function getAdvantShopDetailsStockInfo(
  item: Pick<
    AdvantShopProductDetails,
    "photos" | "offers" | "artNo"
  >,
): AdvantShopStockInfo {
  const offerArtNos = new Set<string>();
  const add = (value?: string | null) => {
    const trimmed = value?.trim();
    if (trimmed) offerArtNos.add(trimmed);
  };
  add(item.artNo);
  for (const offer of item.offers ?? []) {
    add(offer.artNo);
  }

  return {
    photos: item.photos,
    offerArtNos: [...offerArtNos],
  };
}
