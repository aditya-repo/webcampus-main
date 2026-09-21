"use client";

import { useCallback, useEffect, useState } from "react";
import type { NavigationV1Data, NavItemV1 } from "@/data/v1/types";

type NavbarV1Props = {
  data: NavigationV1Data;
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

function NavLink({
  item,
  variant,
  onNavigate,
}: {
  item: NavItemV1;
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const isMobile = variant === "mobile";

  return (
    <a
      href={item.href}
      onClick={onNavigate}
      className={
        isMobile
          ? `flex items-center justify-between border-b border-white/10 px-4 py-3.5 text-sm font-medium transition-colors hover:bg-white/10 ${
              item.isActive ? "text-[#f4c430]" : "text-white"
            }`
          : `relative flex items-center px-3 py-3 text-sm font-medium transition-colors hover:bg-white/10 ${
              item.isActive ? "text-[#f4c430]" : "text-white"
            }`
      }
      aria-current={item.isActive ? "page" : undefined}
    >
      <span className="flex items-center">
        {item.label}
        {item.hasDropdown && !isMobile ? <ChevronDown /> : null}
      </span>
      {item.hasDropdown && isMobile ? (
        <ChevronDown className="h-3 w-3 opacity-80" />
      ) : null}
      {!isMobile && item.isActive ? (
        <span
          className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#f4c430]"
          aria-hidden
        />
      ) : null}
    </a>
  );
}

export function NavbarV1({ data }: NavbarV1Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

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
      className="relative z-50 bg-[#002147] text-white shadow-md"
      aria-label="Main navigation"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between lg:hidden">
          <span className="py-3 text-sm font-semibold tracking-wide">
            Menu
          </span>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10"
            aria-expanded={menuOpen}
            aria-controls="main-nav-mobile-panel"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="sr-only">
              {menuOpen ? "Close menu" : "Open menu"}
            </span>
            {menuOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        <ul className="hidden flex-wrap lg:flex">
          {data.items.map((item) => (
            <li key={item.href + item.label}>
              <NavLink item={item} variant="desktop" />
            </li>
          ))}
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
            className="absolute left-0 right-0 top-full z-50 max-h-[min(70vh,28rem)] overflow-y-auto border-t border-white/10 bg-[#002147] shadow-lg lg:hidden"
          >
            <ul>
              {data.items.map((item) => (
                <li key={`mobile-${item.href}-${item.label}`}>
                  <NavLink
                    item={item}
                    variant="mobile"
                    onNavigate={closeMenu}
                  />
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </nav>
  );
}
