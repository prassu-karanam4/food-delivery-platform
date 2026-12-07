import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { OrdersProvider } from "@/components/providers/OrdersProvider";
import { VendorProvider } from "@/components/providers/VendorProvider";
import { DeliveryProvider } from "@/components/providers/DeliveryProvider";
import { AdminProvider } from "@/components/providers/AdminProvider";
import { NotificationsProvider } from "@/components/providers/NotificationsProvider";
import { APP_NAME, APP_TAGLINE } from "@/constants";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: APP_TAGLINE,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ff5a1f",
};

// Runs before hydration to avoid a light/dark flash on first paint.
const noFlashScript = `
(function () {
  try {
    var stored = localStorage.getItem("fastbite-theme");
    var systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored === "dark" || (stored !== "light" && systemDark);
    if (isDark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
`;

/**
 * Root layout is intentionally thin — it only sets up fonts, global CSS,
 * and app-wide providers (Redux store, theme, auth/orders hydration).
 * The two "apps" that live under this root (the customer storefront in
 * `(customer)/` and the restaurant dashboard in `restaurant/`) each bring
 * their own chrome via their own nested layout.tsx, since they shouldn't
 * share a navbar/footer/mobile-nav.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body className={`${sans.variable} ${display.variable} flex min-h-screen flex-col font-sans`}>
        <StoreProvider>
          <ThemeProvider>
            <AuthProvider>
              <OrdersProvider>
                <VendorProvider>
                  <DeliveryProvider>
                    <AdminProvider>
                      <NotificationsProvider>{children}</NotificationsProvider>
                    </AdminProvider>
                  </DeliveryProvider>
                </VendorProvider>
              </OrdersProvider>
            </AuthProvider>
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
