import type { NavLink } from "@/types";

export const APP_NAME = "FastBite";
export const APP_TAGLINE = "Craving something? We're already on the way.";

export const ROUTES = {
  home: "/",
  search: "/search",
  offers: "/offers",
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  wishlist: "/wishlist",
  profile: "/profile",
  login: "/login",
} as const;

export const MAIN_NAV_LINKS: NavLink[] = [
  { label: "Home", href: ROUTES.home },
  { label: "Search", href: ROUTES.search },
  { label: "Offers", href: ROUTES.offers },
  { label: "Orders", href: ROUTES.orders },
];

export const MOBILE_NAV_LINKS: NavLink[] = [
  { label: "Home", href: ROUTES.home, icon: "Home" },
  { label: "Search", href: ROUTES.search, icon: "Search" },
  { label: "Cart", href: ROUTES.cart, icon: "ShoppingBag" },
  { label: "Orders", href: ROUTES.orders, icon: "Receipt" },
  { label: "Profile", href: ROUTES.profile, icon: "User" },
] as const;

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1180,
} as const;
