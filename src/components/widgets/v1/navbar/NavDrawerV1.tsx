"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import type { NavigationV1Data, NavItemV1 } from "@/data/v1/types";

import {
  ChevronDown,
  ExternalIcon,
  ItemIcon,
  itemMatches,
  kindOf,
  navItemKey,
  pathOf,
} from "./nav-items";

export type NavDrawerSide = "left" | "right";

type NavDrawerV1Props = {
  id: string;
  data: NavigationV1Data;
  currentPath: string;
  side: NavDrawerSide;
  open: boolean;
  onClose: () => void;
};

function groupKey(item: NavItemV1, path: string) {
  return item.id ?? `${path}/${item.label}`;
}

/** Keys of every dropdown that holds the current page, so it starts open. */
function openGroupsFor(items: NavItemV1[], currentPath: string, parent = ""): string[] {
  return items.flatMap((item) => {
    if (kindOf(item) !== "dropdown" || !itemMatches(item, currentPath)) return [];
    const key = groupKey(item, parent);
    return [key, ...openGroupsFor(item.children ?? [], currentPath, key)];
  });
}

/**
 * The phone and tablet menu as a drawer that slides in from the left or right
 * edge, over a dimmed page. Dropdowns open in place as expandable groups,
 * nested to any depth; the group holding the current page starts open.
 */
export function NavDrawerV1({ id, data, currentPath, side, open, onClose }: NavDrawerV1Props) {
  const [expanded, setExpanded] = useState(() => new Set(openGroupsFor(data.items, currentPath)));
  const closeButton = useRef<HTMLButtonElement>(null);

  // While open: keep the page behind still and start keyboard focus in the drawer.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  function toggle(key: string) {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const hiddenOffset = side === "left" ? "-translate-x-full" : "translate-x-full";

  return (
    <div className={`fixed inset-0 z-[70] lg:hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close menu"
        onClick={onClose}
        className={`absolute inset-0 cursor-default bg-slate-950/55 transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 flex w-[min(20rem,85vw)] flex-col bg-[var(--college-primary)] text-white shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          side === "left" ? "left-0" : "right-0"
        } ${open ? "translate-x-0" : hiddenOffset}`}
      >
        <div className="flex items-center justify-between border-b border-white/10 py-2 pr-2 pl-5">
          <span className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">Menu</span>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-white/10"
          >
            <span className="sr-only">Close menu</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
          <DrawerList
            items={data.items}
            currentPath={currentPath}
            side={side}
            depth={0}
            parentKey=""
            expanded={expanded}
            onToggle={toggle}
            onNavigate={onClose}
          />
        </div>
      </div>
    </div>
  );
}

type ListProps = {
  items: NavItemV1[];
  currentPath: string;
  side: NavDrawerSide;
  depth: number;
  parentKey: string;
  expanded: Set<string>;
  onToggle: (key: string) => void;
  onNavigate: () => void;
};

function DrawerList({ items, currentPath, side, depth, parentKey, expanded, onToggle, onNavigate }: ListProps) {
  return (
    <ul className={depth > 0 ? "bg-black/15" : undefined}>
      {items.map((item, index) => {
        const kind = kindOf(item);
        const children = item.children ?? [];
        if (kind === "dropdown" && children.length > 0) {
          const key = groupKey(item, parentKey);
          return (
            <li key={navItemKey(item, index)}>
              <DrawerGroup
                item={item}
                expanded={expanded.has(key)}
                active={itemMatches(item, currentPath)}
                depth={depth}
                onToggle={() => onToggle(key)}
              >
                <DrawerList
                  items={children}
                  currentPath={currentPath}
                  side={side}
                  depth={depth + 1}
                  parentKey={key}
                  expanded={expanded}
                  onToggle={onToggle}
                  onNavigate={onNavigate}
                />
              </DrawerGroup>
            </li>
          );
        }
        return (
          <li key={navItemKey(item, index)}>
            <DrawerLink
              item={item}
              active={kind === "page" && pathOf(item.href) === currentPath}
              side={side}
              depth={depth}
              onNavigate={onNavigate}
            />
          </li>
        );
      })}
    </ul>
  );
}

/** Left padding grows with depth so nested links read as part of their group. */
function indent(depth: number) {
  return { paddingLeft: `${1.25 + depth * 0.875}rem` };
}

function rowText(depth: number) {
  return depth === 0 ? "text-[15px] font-medium" : "text-sm";
}

function DrawerGroup({
  item,
  expanded,
  active,
  depth,
  onToggle,
  children,
}: {
  item: NavItemV1;
  expanded: boolean;
  active: boolean;
  depth: number;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        style={indent(depth)}
        className={`flex w-full items-center justify-between gap-2 border-b border-white/10 py-3.5 pr-4 text-left transition-colors hover:bg-white/10 ${rowText(
          depth,
        )} ${active ? "text-[var(--college-accent)]" : "text-white"}`}
      >
        <span className="flex min-w-0 items-center">
          <ItemIcon item={item} />
          <span className="truncate">{item.label}</span>
        </span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 opacity-80 transition-transform duration-200 motion-reduce:transition-none ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>
      {/* Grid rows animate from 0 to the content's own height. */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
        inert={!expanded}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </>
  );
}

function DrawerLink({
  item,
  active,
  side,
  depth,
  onNavigate,
}: {
  item: NavItemV1;
  active: boolean;
  side: NavDrawerSide;
  depth: number;
  onNavigate: () => void;
}) {
  const external = kindOf(item) === "external";
  return (
    <a
      href={item.href}
      target={item.openInNewTab ? "_blank" : undefined}
      rel={external || item.openInNewTab ? "noreferrer" : undefined}
      aria-current={active ? "page" : undefined}
      // Same-page links (#anchors) need the drawer gone before the jump.
      onClick={() => (item.href.startsWith("#") ? onNavigate() : window.setTimeout(onNavigate, 0))}
      style={indent(depth)}
      className={`relative flex items-center border-b border-white/10 py-3.5 pr-4 transition-colors hover:bg-white/10 ${rowText(
        depth,
      )} ${active ? "bg-white/10 font-semibold text-[var(--college-accent)]" : "text-white"}`}
    >
      {active ? (
        <span
          aria-hidden
          className={`absolute inset-y-2 w-1 rounded-full bg-[var(--college-accent)] ${
            side === "left" ? "left-0" : "right-0"
          }`}
        />
      ) : null}
      <ItemIcon item={item} />
      <span className="min-w-0 truncate">{item.label}</span>
      {external ? <ExternalIcon /> : null}
    </a>
  );
}
