"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/cn";

type MenuPosition = {
  top: number;
  left: number;
};

function computeMenuPosition(
  anchor: DOMRect,
  menuWidth: number,
  menuHeight: number,
): MenuPosition {
  const gap = 4;
  const padding = 8;

  let left = anchor.right - menuWidth;
  if (left < padding) left = padding;
  if (left + menuWidth > window.innerWidth - padding) {
    left = window.innerWidth - menuWidth - padding;
  }

  let top = anchor.bottom + gap;
  if (top + menuHeight > window.innerHeight - padding) {
    top = anchor.top - menuHeight - gap;
  }
  if (top < padding) top = padding;

  return { top, left };
}

type AnchoredMenuProps = {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  menuWidth: number;
  children: ReactNode;
  className?: string;
};

export function AnchoredMenu({
  open,
  onClose,
  anchorRef,
  menuWidth,
  children,
  className,
}: AnchoredMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    const menu = menuRef.current;
    if (!anchor || !menu) return;

    const anchorRect = anchor.getBoundingClientRect();
    const menuHeight = menu.getBoundingClientRect().height;
    setPosition(computeMenuPosition(anchorRect, menuWidth, menuHeight));
  }, [anchorRef, menuWidth]);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    updatePosition();
  }, [open, updatePosition, children]);

  useEffect(() => {
    if (!open) return;

    function handleScrollOrResize() {
      updatePosition();
    }

    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);
    return () => {
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      onClose();
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, onClose, anchorRef]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const style: CSSProperties = position
    ? {
        position: "fixed",
        top: position.top,
        left: position.left,
        width: menuWidth,
        zIndex: 50,
      }
    : {
        position: "fixed",
        top: 0,
        left: 0,
        width: menuWidth,
        visibility: "hidden",
        zIndex: 50,
      };

  return createPortal(
    <div
      ref={menuRef}
      style={style}
      className={cn(
        "overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg",
        className,
      )}
      role="menu"
    >
      {children}
    </div>,
    document.body,
  );
}
