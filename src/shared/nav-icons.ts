/**
 * Icons a college can put beside a navigation link. The names are stored on
 * the menu item; the website and the editors map them to lucide icons
 * (see `components/ui/nav-icon.tsx`). Keep this list in step with the copy in
 * webcampus-admin (which validates the stored names).
 */
export const NAV_ICONS = [
  { name: "home", label: "Home" },
  { name: "info", label: "About" },
  { name: "landmark", label: "Institution" },
  { name: "building", label: "Building" },
  { name: "school", label: "School" },
  { name: "graduation-cap", label: "Academics" },
  { name: "book-open", label: "Courses" },
  { name: "book-marked", label: "Syllabus" },
  { name: "library", label: "Library" },
  { name: "flask", label: "Science lab" },
  { name: "microscope", label: "Research" },
  { name: "laptop", label: "Computer" },
  { name: "users", label: "People" },
  { name: "user", label: "Person" },
  { name: "contact", label: "Directory" },
  { name: "briefcase", label: "Placements" },
  { name: "award", label: "Achievements" },
  { name: "trophy", label: "Sports" },
  { name: "dumbbell", label: "Fitness" },
  { name: "music", label: "Culture" },
  { name: "calendar", label: "Calendar" },
  { name: "bell", label: "Notices" },
  { name: "megaphone", label: "Announcements" },
  { name: "newspaper", label: "News" },
  { name: "image", label: "Image" },
  { name: "images", label: "Gallery" },
  { name: "camera", label: "Photos" },
  { name: "video", label: "Videos" },
  { name: "file-text", label: "Document" },
  { name: "clipboard-list", label: "Admissions" },
  { name: "download", label: "Downloads" },
  { name: "bus", label: "Transport" },
  { name: "utensils", label: "Canteen" },
  { name: "shield", label: "Policies" },
  { name: "phone", label: "Phone" },
  { name: "mail", label: "Mail" },
  { name: "map-pin", label: "Location" },
  { name: "message-square", label: "Feedback" },
  { name: "help-circle", label: "Help" },
  { name: "globe", label: "Website" },
  { name: "link", label: "Link" },
  { name: "star", label: "Star" },
  { name: "heart", label: "Heart" },
  { name: "layout-grid", label: "Grid" },
  { name: "settings", label: "Settings" },
] as const;

export type NavIconName = (typeof NAV_ICONS)[number]["name"];

export const NAV_ICON_NAMES = NAV_ICONS.map((icon) => icon.name) as [
  NavIconName,
  ...NavIconName[],
];

export function isNavIconName(value: unknown): value is NavIconName {
  return typeof value === "string" && (NAV_ICON_NAMES as readonly string[]).includes(value);
}
