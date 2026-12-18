"use client";

import { useCallback, useEffect, useState } from "react";
import { NavIcon } from "@/components/ui/nav-icon";
import type { NavigationV1Data, NavItemV1 } from "@/data/v1/types";

type NavbarV1Props = {
  data: NavigationV1Data;
  currentPath?: string;
};

function ChevronDown({ className }: { className?: string }) {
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

function pathOf(href: string) {
  if (!href.startsWith("/")) return href;
  return href.length > 1 ? href.replace(/\/$/, "") : href;
}

function kindOf(item: NavItemV1) {
  if (item.itemType === "dropdown" || item.itemType === "external" || item.itemType === "page") {
    return item.itemType;
  }
  if (item.hasDropdown && (item.children?.length ?? 0) > 0) return "dropdown";
  if (/^https?:\/\//i.test(item.href)) return "external";
  return "page";
}

function ExternalIcon() {
  return (
    <svg className="ml-1 inline h-3 w-3 opacity-80" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M4 2.5H2.5v7h7V8" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6.5 2.5H9.5V5.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M9.4 2.6 5.5 6.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** The icon the college chose for this link, when it is set to show. */
function ItemIcon({ item }: { item: NavItemV1 }) {
  if (!item.icon) return null;
  return <NavIcon name={item.icon} className="mr-1.5 h-4 w-4 shrink-0" />;
}

function itemMatches(item: NavItemV1, currentPath: string): boolean {
  const href = pathOf(item.href);
  if (href === currentPath) return true;
  if (currentPath === "/" && (href === "#home" || href === "/")) return true;
  return (item.children ?? []).some((child) => itemMatches(child, currentPath));
}

function NavAnchor({
  item,
  variant,
  active,
  onNavigate,
}: {
  item: NavItemV1;
  variant: "desktop" | "mobile";
  active: boolean;
  onNavigate?: () => void;
}) {
  const isMobile = variant === "mobile";
  const kind = kindOf(item);
  const external = kind === "external";

  return (
    <a
      href={item.href}
      onClick={() => {
        if (item.href.startsWith("/") || external) {
          window.setTimeout(() => onNavigate?.(), 0);
          return;
        }
        onNavigate?.();
      }}
      target={item.openInNewTab ? "_blank" : undefined}
      rel={external || item.openInNewTab ? "noreferrer" : undefined}
      className={
        isMobile
          ? `flex items-center justify-between border-b border-white/10 px-4 py-3.5 text-sm font-medium transition-colors hover:bg-white/10 ${
              active ? "text-[var(--college-accent)]" : "text-white"
            }`
          : `relative flex items-center px-3 py-3 text-sm font-medium transition-colors hover:bg-white/10 ${
              active ? "text-[var(--college-accent)]" : "text-white"
            }`
      }
      aria-current={kind === "page" && active ? "page" : undefined}
    >
      <span className="flex items-center">
        <ItemIcon item={item} />
        {item.label}
        {external ? <ExternalIcon /> : null}
      </span>
      {!isMobile && active ? (
        <span
          className="absolute bottom-0 left-3 right-3 h-0.5 bg-[var(--college-accent)]"
          aria-hidden
        />
      ) : null}
    </a>
  );
}

function navItemKey(item: NavItemV1, index: number) {
  return item.id ?? `nav-${index}-${item.href}`;
}

function ChildLinks({
  items,
  currentPath,
  onNavigate,
  nested,
}: {
  items: NavItemV1[];
  currentPath: string;
  onNavigate?: () => void;
  nested?: boolean;
}) {
  return (
    <ul className={nested ? "bg-black/20" : undefined} role="menu">
      {items.map((child, index) => {
        const kind = kindOf(child);
        if (kind === "dropdown") {
          return (
            <li key={navItemKey(child, index)}>
              <p
                className={
                  nested
                    ? "border-b border-white/10 px-4 py-2 text-[11px] font-semibold tracking-wide text-white/70 uppercase"
                    : "px-4 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase"
                }
              >
                <span className="flex items-center">
                  <ItemIcon item={child} />
                  {child.label}
                </span>
              </p>
              {child.children && child.children.length > 0 ? (
                <ChildLinks
                  items={child.children}
                  currentPath={currentPath}
                  onNavigate={onNavigate}
                  nested={nested}
                />
              ) : null}
            </li>
          );
        }

        const active = kind === "page" && pathOf(child.href) === currentPath;
        const external = kind === "external";
        return (
          <li key={navItemKey(child, index)}>
            <a
              href={child.href}
              role="menuitem"
              onClick={() => {
                if (child.href.startsWith("/") || external) {
                  window.setTimeout(() => onNavigate?.(), 0);
                  return;
                }
                onNavigate?.();
              }}
              target={child.openInNewTab ? "_blank" : undefined}
              rel={external || child.openInNewTab ? "noreferrer" : undefined}
              className={
                nested
                  ? `flex items-center border-b border-white/10 py-3 pr-4 pl-8 text-sm hover:bg-white/10 ${
                      active ? "text-[var(--college-accent)]" : "text-white"
                    }`
                  : `flex items-center px-4 py-2.5 text-sm hover:bg-slate-50 ${
                      active
                        ? "font-semibold text-[var(--college-primary)]"
                        : "text-slate-800"
                    }`
              }
              aria-current={active ? "page" : undefined}
            >
              <ItemIcon item={child} />
              {child.label}
              {external ? <ExternalIcon /> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function NavbarV1({ data, currentPath = "/" }: NavbarV1Props) {
  // The path the mobile menu was opened on: it reads as closed once the page
  // changes, with no effect needed to close it.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const menuOpen = openOnPath === currentPath;

  const closeMenu = useCallback(() => setOpenOnPath(null), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    const onResize = () => {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        closeMenu();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [closeMenu]);

  return (
    <nav
      className="relative z-50 bg-[var(--college-primary)] text-white shadow-md"
      aria-label="Main navigation"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between lg:hidden">
          <span className="py-3 text-sm font-semibold tracking-wide">Menu</span>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10"
            aria-expanded={menuOpen}
            aria-controls="main-nav-mobile-panel"
            onClick={() => setOpenOnPath(menuOpen ? null : currentPath)}
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            {menuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        <ul className="hidden lg:flex lg:flex-wrap">
          {data.items.map((item, index) => {
            const kind = kindOf(item);
            const children = kind === "dropdown" ? (item.children ?? []) : [];
            const active = itemMatches(item, currentPath);
            if (kind === "dropdown") {
              return (
                <li key={navItemKey(item, index)} className="group relative">
                  <button
                    type="button"
                    className={`relative flex items-center px-3 py-3 text-sm font-medium transition-colors hover:bg-white/10 ${
                      active ? "text-[var(--college-accent)]" : "text-white"
                    }`}
                    aria-haspopup="menu"
                  >
                    <ItemIcon item={item} />
                    {item.label}
                    <ChevronDown />
                    {active ? (
                      <span
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-[var(--college-accent)]"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                  {children.length > 0 ? (
                    <div className="invisible absolute top-full left-0 z-50 min-w-52 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      <div className="overflow-hidden rounded-b-md bg-white py-1 text-slate-900 shadow-lg ring-1 ring-black/10">
                        <ChildLinks items={children} currentPath={currentPath} />
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            }

            return (
              <li key={navItemKey(item, index)}>
                <NavAnchor item={item} variant="desktop" active={kind === "page" && active} />
              </li>
            );
          })}
        </ul>
      </div>

      {menuOpen ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default lg:hidden"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={closeMenu}
          />
          <div
            id="main-nav-mobile-panel"
            className="absolute top-full right-0 left-0 z-50 max-h-[min(70vh,28rem)] overflow-y-auto border-t border-white/10 bg-[var(--college-primary)] shadow-lg lg:hidden"
          >
            <ul>
              {data.items.map((item, index) => {
                const kind = kindOf(item);
                const children = kind === "dropdown" ? (item.children ?? []) : [];
                return (
                  <li key={`mobile-${navItemKey(item, index)}`}>
                    {kind === "dropdown" ? (
                      <p className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 text-sm font-medium text-white">
                        <span className="flex items-center">
                          <ItemIcon item={item} />
                          {item.label}
                        </span>
                        <ChevronDown className="h-3 w-3 opacity-80" />
                      </p>
                    ) : (
                      <NavAnchor
                        item={item}
                        variant="mobile"
                        active={kind === "page" && itemMatches(item, currentPath)}
                        onNavigate={closeMenu}
                      />
                    )}
                    {children.length > 0 ? (
                      <ChildLinks
                        items={children}
                        currentPath={currentPath}
                        onNavigate={closeMenu}
                        nested
                      />
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      ) : null}
    </nav>
  );
}
