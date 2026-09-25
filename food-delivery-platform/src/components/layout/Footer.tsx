import Link from "next/link";
import { Facebook, Instagram, Twitter, UtensilsCrossed } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { APP_NAME } from "@/constants";

const footerLinks = {
  Company: [
    { label: "About us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Blog", href: "/blog" },
  ],
  "For Restaurants": [
    { label: "Partner with us", href: "/restaurant/login" },
    { label: "Restaurant dashboard", href: "/restaurant" },
    { label: "Apps for you", href: "/apps" },
  ],
  "For Delivery Partners": [
    { label: "Become a partner", href: "/delivery-partner/login" },
    { label: "Partner app", href: "/delivery-partner/login" },
  ],
  Support: [
    { label: "Help center", href: "/help" },
    { label: "Terms of service", href: "/terms" },
    { label: "Privacy policy", href: "/privacy" },
  ],
};

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface pb-24 pt-12 md:pb-12">
      <Container size="lg">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-dark">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white">
                <UtensilsCrossed className="h-5 w-5" />
              </span>
              {APP_NAME}
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted">
              Fresh food, fast delivery, and a menu that fits your mood — right to your door.
            </p>
            <div className="mt-4 flex gap-2">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="mb-3 text-sm font-semibold text-dark">{heading}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-muted transition-colors hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <p>Made with care for people who love good food.</p>
        </div>
      </Container>
    </footer>
  );
}
