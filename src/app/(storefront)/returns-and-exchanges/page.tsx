import type { Metadata } from "next";
import { ExchangeReturnPolicyContent } from "@/components/storefront/exchange-return-policy-content";
import { PageHeader } from "@/components/storefront/ui/page-header";
import { StorefrontContainer } from "@/components/storefront/ui/storefront-container";
import { StorefrontLinkButton } from "@/components/storefront/ui/storefront-button";
import {
  EXCHANGE_RETURN_POLICY_INTRO,
  EXCHANGE_RETURN_POLICY_TITLE,
} from "@/lib/exchange-return-policy";
import { SALE_RETURN_NOTE } from "@/lib/pricing";
import { getStoreSettings } from "@/lib/store";
import { getWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description:
    "RR Vastras exchange and return policy — eligibility, 48-hour window, and how to raise a request.",
};

export default async function ReturnsAndExchangesPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = getWhatsAppUrl(
    settings.whatsappNumber,
    "Hi RR Vastras, I need help with a return or exchange."
  );

  return (
    <StorefrontContainer width="reading" className="py-space-3xl lg:py-space-4xl">
      <PageHeader
        title={EXCHANGE_RETURN_POLICY_TITLE}
        align="center"
        description={EXCHANGE_RETURN_POLICY_INTRO}
      />

      <div className="mt-space-2xl rounded border border-outline-variant/40 bg-surface-container-lowest p-space-lg shadow-sm md:p-space-xl">
        <p className="font-body-sm text-body-sm font-medium leading-relaxed text-primary">
          {SALE_RETURN_NOTE}
        </p>

        <div className="mt-space-xl">
          <ExchangeReturnPolicyContent variant="page" />
        </div>

        <div className="mt-space-2xl border-t border-outline-variant/30 pt-space-xl text-center">
          <p className="font-body-md text-body-md text-on-surface-variant">
            Need to raise a return or exchange request? Message us with your order number and
            unboxing video.
          </p>
          <StorefrontLinkButton
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-space-lg w-full sm:w-auto"
          >
            Contact on WhatsApp
          </StorefrontLinkButton>
        </div>
      </div>
    </StorefrontContainer>
  );
}