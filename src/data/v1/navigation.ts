import type { NavigationV1Data } from "./types";

export const navigationV1Data: NavigationV1Data = {
  items: [
    { label: "Home", href: "#home", isActive: true },
    { label: "About", href: "#about-iit-patna", hasDropdown: true },
    { label: "Academics", href: "#academics", hasDropdown: true },
    { label: "Departments", href: "#departments", hasDropdown: true },
    { label: "Admissions", href: "#admissions", hasDropdown: true },
    { label: "Campus Life", href: "#campus-life", hasDropdown: true },
    { label: "Placements", href: "#placements", hasDropdown: true },
    { label: "Facilities", href: "#facilities", hasDropdown: true },
    { label: "Alumni", href: "#alumni", hasDropdown: true },
    { label: "Contact", href: "#contact" },
  ],
};
