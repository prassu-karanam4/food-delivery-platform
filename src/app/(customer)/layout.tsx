import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { FloatingCartBar } from "@/components/cart/FloatingCartBar";
import { SplashScreen } from "@/components/layout/SplashScreen";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SplashScreen />
      <Navbar />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <Footer />
      <MobileNav />
      <FloatingCartBar />
    </>
  );
}
