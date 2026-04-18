export const PKR = (n: number | null | undefined) =>
  n == null ? "—" : new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);

export const NUM = (n: number | null | undefined, digits = 1) =>
  n == null ? "—" : new Intl.NumberFormat("en-PK", { maximumFractionDigits: digits }).format(n);

export const PCT = (n: number | null | undefined, digits = 1) =>
  n == null ? "—" : `${NUM(n, digits)}%`;

export const CATEGORY_LABEL: Record<string, string> = {
  ride_hailing: "Ride-hailing",
  food_delivery: "Food delivery",
  freelance: "Freelance",
  domestic: "Domestic work",
  courier: "Courier",
  other: "Other",
};

export const STATUS_LABEL: Record<string, string> = {
  unverified: "Unverified",
  pending: "Pending review",
  verified: "Verified",
  flagged: "Flagged",
  unverifiable: "Unverifiable",
};
