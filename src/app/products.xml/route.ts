import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  buildGoogleMerchantXml,
  resolveMerchantBaseUrl,
} from "@/lib/google-merchant-feed";
import { getStoreSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  const requestOrigin = forwardedHost
    ? `${forwardedProto.split(",")[0].trim()}://${forwardedHost.split(",")[0].trim()}`
    : request.nextUrl.origin;

  const baseUrl = resolveMerchantBaseUrl(requestOrigin);

  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true },
      include: {
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    getStoreSettings(),
  ]);

  const xml = buildGoogleMerchantXml({ products, settings, baseUrl });
  const shouldDownload = request.nextUrl.searchParams.get("download") === "1";

  const headers: Record<string, string> = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
  };

  if (shouldDownload) {
    headers["Content-Disposition"] = 'attachment; filename="rrvastras-products.xml"';
  }

  return new NextResponse(xml, {
    status: 200,
    headers,
  });
}
