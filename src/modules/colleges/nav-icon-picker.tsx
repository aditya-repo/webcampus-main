"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { NavIcon } from "@/components/ui/nav-icon";
import { cn } from "@/lib/cn";
import { NAV_ICONS } from "@/shared/nav-icons";

/**
 * Picks the icon for a menu item and whether the website shows it. The chosen
 * icon is kept when it is hidden, so it can be turned back on later.
 */
export function NavIconPicker({
  icon,
  showIcon,
  onIconChange,
  onShowIconChange,
}: {
  icon: string | null;
  showIcon: boolean;
  onIconChange: (icon: string | null) => void;
  onShowIconChange: (show: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = NAV_ICONS.find((entry) => entry.name === icon);

  return (
    <fieldset className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-700">Show icon</span>
        <button
          type="button"
          role="switch"
          aria-checked={showIcon}
          aria-label="Show icon on the website"
          onClick={() => {
            const next = !showIcon;
            onShowIconChange(next);
            if (next && !icon) setOpen(true);
          }}
          className={cn(
            "relative h-5 w-9 rounded-full transition-colors",
            showIcon ? "bg-blue-600" : "bg-slate-300",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
              showIcon && "translate-x-4",
            )}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex h-8 w-full items-center gap-2 rounded-md border border-slate-200 px-2 text-left text-[12px] text-slate-700 hover:bg-slate-50"
      >
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-700">
          {current ? <NavIcon name={current.name} className="h-3.5 w-3.5" /> : null}
        </span>
        <span className={cn("min-w-0 flex-1 truncate", !current && "text-slate-400")}>
          {current ? current.label : "Choose an icon"}
        </span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform", open && "rotate-180")}
          strokeWidth={1.75}
        />
      </button>

      {open ? (
        <div className="rounded-md border border-slate-200 p-1.5">
          <div className="grid grid-cols-6 gap-1">
            {NAV_ICONS.map((entry) => {
              const selected = entry.name === icon;
              return (
                <button
                  key={entry.name}
                  type="button"
                  title={entry.label}
                  aria-label={entry.label}
                  aria-pressed={selected}
                  onClick={() => {
                    onIconChange(entry.name);
                    if (!showIcon) onShowIconChange(true);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex h-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    selected && "bg-blue-50 text-blue-700 ring-1 ring-blue-300 hover:bg-blue-50",
                  )}
                >
                  <NavIcon name={entry.name} className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
          {icon ? (
            <button
              type="button"
              onClick={() => {
                onIconChange(null);
                onShowIconChange(false);
                setOpen(false);
              }}
              className="mt-1.5 h-7 w-full rounded text-[11px] font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            >
              Remove icon
            </button>
          ) : null}
        </div>
      ) : null}

      <p className="text-[10px] text-slate-400">
        {showIcon && icon
          ? "Shown beside the label on the website."
          : showIcon
            ? "Pick an icon to show it on the website."
            : icon
              ? "Icon kept but hidden on the website."
              : "No icon on the website."}
      </p>
    </fieldset>
  );
}
