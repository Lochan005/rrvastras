import { prisma } from "@/lib/db";
import type { StoreSettings } from "@prisma/client";

const DEFAULT_SETTINGS: StoreSettings = {
  id: "default",
  shippingFlatPaise: 15000,
  freeShippingMinPaise: 300000,
  lowStockThreshold: 5,
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919876543210",
};

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    let settings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.storeSettings.create({
        data: { id: "default" },
      });
    }

    return settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Pincodes that always receive free delivery regardless of order value. */
export const FREE_SHIPPING_PINCODES = new Set(["574219", "574145"]);

export function normalizePincode(pincode: string | null | undefined): string {
  return (pincode ?? "").replace(/\D/g, "");
}

export function calculateShipping(
  subtotalInPaise: number,
  settings: { shippingFlatPaise: number; freeShippingMinPaise: number },
  pincode?: string | null
): number {
  const normalizedPin = normalizePincode(pincode);
  if (normalizedPin && FREE_SHIPPING_PINCODES.has(normalizedPin)) {
    return 0;
  }
  if (subtotalInPaise >= settings.freeShippingMinPaise) {
    return 0;
  }
  return settings.shippingFlatPaise;
}

export function getStockStatus(stock: number): "out_of_stock" | "in_stock" {
  return stock <= 0 ? "out_of_stock" : "in_stock";
}
