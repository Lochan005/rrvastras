import type { Product, ProductImage, StoreSettings } from "@prisma/client";
import { calculateShipping } from "@/lib/store";
import { getSiteUrl, normalizeOrigin } from "@/lib/utils";

type ProductWithImages = Product & { images: ProductImage[] };

const INVALID_XML_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

export function sanitizeXmlText(value: string): string {
  return value.replace(INVALID_XML_CHARS, "").trim();
}

export function escapeXml(value: string): string {
  return sanitizeXmlText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function formatMerchantPriceInr(paise: number): string {
  return `${(paise / 100).toFixed(2)} INR`;
}

export function buildProductDescription(product: {
  name: string;
  description: string;
  productCode: string;
  blouseIncluded: boolean;
}): string {
  const cleaned = sanitizeXmlText(product.description);
  if (cleaned.length > 0) {
    return cleaned.slice(0, 5000);
  }

  const codePart = product.productCode?.trim()
    ? ` (${sanitizeXmlText(product.productCode)})`
    : "";
  const blousePart = product.blouseIncluded ? " with blouse piece included" : "";
  return `${sanitizeXmlText(product.name)}${codePart} — Women's saree${blousePart} from RR Vastras.`.slice(
    0,
    5000
  );
}

function isCustomDomainOrigin(origin?: string): origin is string {
  if (!origin) return false;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname !== "localhost" &&
      hostname !== "127.0.0.1" &&
      !hostname.endsWith(".vercel.app")
    );
  } catch {
    return false;
  }
}

export function resolveMerchantBaseUrl(requestOrigin?: string): string {
  const normalizedReqOrigin = normalizeOrigin(requestOrigin);
  if (isCustomDomainOrigin(normalizedReqOrigin)) {
    return normalizedReqOrigin;
  }

  const envCandidates = [
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL),
    normalizeOrigin(process.env.AUTH_URL),
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? normalizeOrigin(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
      : undefined,
  ];

  for (const candidate of envCandidates) {
    if (isCustomDomainOrigin(candidate)) {
      return candidate;
    }
  }

  return normalizedReqOrigin ?? getSiteUrl();
}

export function toAbsoluteMediaUrl(url: string, baseUrl: string): string | null {
  const trimmed = sanitizeXmlText(url);
  if (!trimmed) return null;

  try {
    const resolved = /^https?:\/\//i.test(trimmed)
      ? new URL(trimmed)
      : new URL(trimmed.startsWith("/") ? trimmed : `/${trimmed}`, `${baseUrl}/`);
    return resolved.toString();
  } catch {
    return null;
  }
}

export function buildGoogleMerchantXml({
  products,
  settings,
  baseUrl,
}: {
  products: ProductWithImages[];
  settings: Pick<StoreSettings, "shippingFlatPaise" | "freeShippingMinPaise">;
  baseUrl: string;
}): string {
  const itemsXml: string[] = [];

  for (const product of products) {
    if (!product.isPublished || product.priceInPaise <= 0) {
      continue;
    }

    const imageUrls = product.images
      .filter((media) => media.mediaType !== "video")
      .map((media) => toAbsoluteMediaUrl(media.url, baseUrl))
      .filter((url): url is string => Boolean(url));

    if (imageUrls.length === 0) {
      continue;
    }

    const [primaryImage, ...restImages] = imageUrls;
    const additionalImages = restImages.slice(0, 10);

    const title = sanitizeXmlText(product.name).slice(0, 150) || "Women's Saree";
    const description = buildProductDescription(product);
    const productLink = `${baseUrl}/shop/${encodeURIComponent(product.slug)}`;
    const availability = product.stock > 0 ? "in_stock" : "out_of_stock";

    const hasSalePrice =
      product.compareAtPriceInPaise != null &&
      product.compareAtPriceInPaise > product.priceInPaise;

    const regularPrice = formatMerchantPriceInr(
      hasSalePrice ? product.compareAtPriceInPaise! : product.priceInPaise
    );
    const salePrice = hasSalePrice
      ? formatMerchantPriceInr(product.priceInPaise)
      : null;

    const shippingPaise = calculateShipping(product.priceInPaise, settings);
    const shippingPrice = formatMerchantPriceInr(shippingPaise);

    const codeText = sanitizeXmlText(product.productCode);
    const productType = codeText
      ? `Women's Sarees > ${codeText}`
      : "Women's Sarees";

    const additionalImagesXml = additionalImages
      .map(
        (imgUrl) =>
          `      <g:additional_image_link>${escapeXml(imgUrl)}</g:additional_image_link>`
      )
      .join("\n");

    const lines = [
      "    <item>",
      `      <g:id>${escapeXml(product.id)}</g:id>`,
      `      <g:title>${escapeXml(title)}</g:title>`,
      `      <g:description>${escapeXml(description)}</g:description>`,
      `      <g:link>${escapeXml(productLink)}</g:link>`,
      `      <g:image_link>${escapeXml(primaryImage)}</g:image_link>`,
      ...(additionalImagesXml ? [additionalImagesXml] : []),
      `      <g:availability>${availability}</g:availability>`,
      `      <g:price>${escapeXml(regularPrice)}</g:price>`,
      ...(salePrice ? [`      <g:sale_price>${escapeXml(salePrice)}</g:sale_price>`] : []),
      "      <g:brand>RR Vastras</g:brand>",
      "      <g:condition>new</g:condition>",
      "      <g:identifier_exists>no</g:identifier_exists>",
      "      <g:google_product_category>Apparel &amp; Accessories &gt; Clothing</g:google_product_category>",
      `      <g:product_type>${escapeXml(productType)}</g:product_type>`,
      "      <g:gender>female</g:gender>",
      "      <g:age_group>adult</g:age_group>",
      "      <g:size>Free Size</g:size>",
      "      <g:adult>no</g:adult>",
      "      <g:shipping>",
      "        <g:country>IN</g:country>",
      `        <g:price>${escapeXml(shippingPrice)}</g:price>`,
      "      </g:shipping>",
      "    </item>",
    ];

    itemsXml.push(lines.join("\n"));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    "    <title>RR Vastras</title>",
    `    <link>${escapeXml(baseUrl)}</link>`,
    "    <description>Women&apos;s sarees in silk, cotton, and handloom weaves across India.</description>",
    ...itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
