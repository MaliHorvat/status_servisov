export const REPAIR_STATUSES = [
  "Sprejeto",
  "Pregledano",
  "Čakanje na dele",
  "V delu",
  "Pripravljeno za prevzem",
] as const;

export type RepairStatus = (typeof REPAIR_STATUSES)[number];

export const STATUS_LABELS: Record<RepairStatus, string> = {
  Sprejeto: "Sprejeto v servis",
  Pregledano: "Pregledano",
  "Čakanje na dele": "Čakanje na dele",
  "V delu": "V delu",
  "Pripravljeno za prevzem": "Pripravljeno za prevzem",
};

export const ADMIN_COOKIE_NAME = "admin_auth";
