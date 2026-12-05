import Image from "next/image";
import type { Product, CategoryId } from "@/lib/catalog";
import { Icon, type AnyIcon } from "./Icon";

const CATEGORY_GLYPH: Record<CategoryId, AnyIcon> = {
  audio: "driver", chargers: "bolt", powerbanks: "battery", gaming: "gamepad",
  pens: "pen", watches: "watch", care: "water", car: "rotate",
};
const PRODUCT_GLYPH: Record<string, AnyIcon> = {
  "anker-usb-a-to-c": "cable", "acefast-otg": "usb", "hoco-q46": "magnet", "bluetooth-gamepad": "gamepad",
  "hoco-hp38": "shield", "aemax-rp-u195": "ports",
};

export function glyphFor(p: Pick<Product, "slug" | "category">): AnyIcon {
  return PRODUCT_GLYPH[p.slug] ?? CATEGORY_GLYPH[p.category];
}

/** Product photo on the stone ground, or a drawn line glyph when no photo exists yet. */
export function ProductMedia({ product, sizes, priority = false }: { product: Product; sizes: string; priority?: boolean }) {
  if (product.image) {
    return <Image src={product.image} alt={product.model} width={1200} height={1200} sizes={sizes} priority={priority} />;
  }
  return (
    <span className="glyph" role="img" aria-label={`${product.model}، الصورة قريباً`}>
      <Icon name={glyphFor(product)} size={160} />
    </span>
  );
}
