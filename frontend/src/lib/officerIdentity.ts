import type { Role } from "../context/AuthContext";

export const ROLE_LABELS: Record<Role, string> = {
  commissioner: "Commissioner",
  aee: "AEE",
  ae: "Revenue Officer",
  mla: "MLA",
  admin: "Administrator",
  architect: "Architect",
};

export function formatOfficerId(userId: string): string {
  const compact = userId.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase();
  return `OFF${compact || "00000"}`;
}
