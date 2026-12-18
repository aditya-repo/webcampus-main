import { NavIcon } from "@/components/ui/nav-icon";
import type { NavItemV1 } from "@/data/v1/types";

/** Shared by the menu bar and the mobile drawer. */

export function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? "ml-1 inline h-3 w-3 opacity-80"}
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden
    >
      <path d="M2.5 4.5 6 8l3.5-3.5H2.5z" />
    </svg>
  );
}

export function pathOf(href: string) {
  if (!href.startsWith("/")) return href;
  return href.length > 1 ? href.replace(/\/$/, "") : href;
}

export function kindOf(item: NavItemV1) {
  if (item.itemType === "dropdown" || item.itemType === "external" || item.itemType === "page") {
    return item.itemType;
  }
  if (item.hasDropdown && (item.children?.length ?? 0) > 0) return "dropdown";
  if (/^https?:\/\//i.test(item.href)) return "external";
  return "page";
}

export function ExternalIcon() {
  return (
    <svg className="ml-1 inline h-3 w-3 opacity-80" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M4 2.5H2.5v7h7V8" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6.5 2.5H9.5V5.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M9.4 2.6 5.5 6.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** The icon the college chose for this link, when it is set to show. */
export function ItemIcon({ item }: { item: NavItemV1 }) {
  if (!item.icon) return null;
  return <NavIcon name={item.icon} className="mr-1.5 h-4 w-4 shrink-0" />;
}

export function itemMatches(item: NavItemV1, currentPath: string): boolean {
  const href = pathOf(item.href);
  if (href === currentPath) return true;
  if (currentPath === "/" && (href === "#home" || href === "/")) return true;
  return (item.children ?? []).some((child) => itemMatches(child, currentPath));
}

export function navItemKey(item: NavItemV1, index: number) {
  return item.id ?? `nav-${index}-${item.href}`;
}
