import { apiGet } from "./http";

export type CollegeActivityEvent = {
  id: string;
  at: string;
  area: "Profile" | "Contact" | "Branding" | "Navigation" | "Users" | "Media";
  summary: string;
};

export function listCollegeActivity() {
  return apiGet<{ data: CollegeActivityEvent[] }>("/api/college/activity");
}
