import {
  buildProductDescription,
  toAbsoluteMediaUrl,
} from "@/lib/google-merchant-feed";
import { getSiteUrl } from "@/lib/utils";
import type { Product, ProductImage } from "@prisma/client";

type ProductWithImages = Product & { images: ProductImage[] };

export function buildProductJsonLd(product: ProductWithImages) {
  const baseUrl = getSiteUrl();
  const image = product.images.find((media) => media.mediaType !== "video");
  const imageUrl = image ? toAbsoluteMediaUrl(image.url, baseUrl) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: buildProductDescription(product),
    ...(imageUrl ? { image: imageUrl } : {}),
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: "RR Vastras",
    },
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/shop/${encodeURIComponent(product.slug)}`,
      priceCurrency: "INR",
      price: (product.priceInPaise / 100).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RR Vastras",
    url: getSiteUrl(),
    description:
      "Women's saree e-commerce store offering elegant traditional and contemporary sarees across India.",
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
