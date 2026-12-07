export type Theme = "light" | "dark" | "system";

export interface NavLink {
  label: string;
  href: string;
  icon?: string;
}

export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
}

/** Shared shape re-used once real domain types (Food, Restaurant, Order...) land in Phase 3+ */
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}
