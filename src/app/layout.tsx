import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/components/providers/auth-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { ToastProvider } from "@/components/ui/toaster";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = localFont({
  src: "./fonts/PlusJakartaSans-latin.woff2",
  weight: "500 700",
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "RR Vastras | Women's Sarees",
    template: "%s | RR Vastras",
  },
  description:
    "Shop elegant women's sarees at RR Vastras. Premium silk, cotton, and handloom sarees with nationwide delivery across India.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "RR Vastras",
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${cormorant.variable} ${plusJakarta.variable}`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="h_-C46KwAS2Pv1bjk80eP5Vd-siLS9mQM0jqK06EjQs"
        />
      </head>
      <body className="min-h-screen bg-surface font-body-md text-body-md text-on-surface antialiased">
        <AuthProvider>
          <ToastProvider>
            <CartProvider>{children}</CartProvider>
          </ToastProvider>
        </AuthProvider>
        <GoogleAnalytics />
        <Analytics />
      </body>
    </html>
  );
}
