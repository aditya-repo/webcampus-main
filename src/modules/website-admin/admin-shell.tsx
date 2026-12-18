"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  ImageUp,
  Inbox,
  type LucideIcon,
  MessageSquareWarning,
  Scale,
  ShieldAlert,
  FileQuestion,
  Landmark,
  LayoutGrid,
  LogOut,
  Megaphone,
  BookOpen,
  UsersRound,
  MessageSquareQuote,
  Menu,
  Navigation,
  FileStack,
  Palette,
  Users,
  X,
  Mail,
} from "lucide-react";

import { cn } from "@/lib/cn";
import {
  CONTACT_FORM_TYPES,
  type ContactFormType,
} from "@/shared/validation/college-contact-message.validation";

const WEBSITE_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true as const },
  { href: "/admin/branding", label: "Branding & Theme", icon: Palette },
  { href: "/admin/media", label: "Media uploads", icon: ImageUp },
  { href: "/admin/navigation", label: "Navigation", icon: Navigation },
  { href: "/admin/pages", label: "Pages", icon: FileStack },
  { href: "/admin/notices", label: "Notice & Update", icon: Megaphone },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/leadership", label: "Leadership", icon: UsersRound },
  { href: "/admin/principal-message", label: "Principal's Message", icon: MessageSquareQuote },
  { href: "/admin/faculty", label: "Faculty directory", icon: GraduationCap },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/activity", label: "Activity Logs", icon: Activity },
] as const;

const CONTACT_FORM_ICONS: Record<ContactFormType, LucideIcon> = {
  contact: Inbox,
  complaints: MessageSquareWarning,
  grievance: Scale,
  rti: FileQuestion,
  "anti-ragging": ShieldAlert,
};

const CONTACT_FORM_LINKS = CONTACT_FORM_TYPES.map((type) => ({
  href: `/admin/contact-forms/${type.slug}`,
  label: type.label,
  icon: CONTACT_FORM_ICONS[type.slug] ?? AlertTriangle,
}));

type NavLink = { href: string; label: string; icon: LucideIcon; exact?: boolean };

/** Every signed-in staff member shares the college's inbox with the WebCampus team. */
const MESSAGE_LINKS: NavLink[] = [{ href: "/admin/messages", label: "Messages", icon: Mail }];

type AdminShellProps = {
  collegeName: string;
  user: { fullName: string; role: string };
  canManageUsers: boolean;
  /** Website view pages: any website, notices, media or users permission. */
  canViewWebsite: boolean;
  /** Contact Form pages: the Student Affairs role. */
  canViewContactForms: boolean;
  children: ReactNode;
};

function isActivePath(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isSectionPath(pathname: string, links: readonly NavLink[]) {
  return links.some((link) => isActivePath(pathname, link.href, link.exact));
}

export function AdminShell({
  collegeName,
  user,
  canManageUsers,
  canViewWebsite,
  canViewContactForms,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const websiteLinks: NavLink[] = canViewWebsite
    ? WEBSITE_LINKS.filter((link) => canManageUsers || link.href !== "/admin/users")
    : [];
  const contactLinks: NavLink[] = canViewContactForms ? CONTACT_FORM_LINKS : [];

  return (
    <div className="min-h-svh bg-[#f4f6fa] text-slate-800">
      <button
        type="button"
        aria-label="Close navigation"
        className={cn(
          "fixed inset-0 z-30 bg-slate-950/40 transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-svh w-[17.5rem] flex-col bg-sidebar text-white transition-transform",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
          <div className="border-b border-white/10 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15">
                <Landmark className="h-5 w-5 text-amber-400" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold tracking-tight">WebCampus</p>
                <p className="truncate text-[11px] text-sidebar-muted">College website admin</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
              <p className="truncate text-[13px] font-medium text-white">{collegeName}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Online
              </p>
            </div>
          </div>

          <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
            {websiteLinks.length > 0 ? (
              <NavGroup
                title="Website view"
                links={websiteLinks}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
            ) : null}
            {contactLinks.length > 0 ? (
              <NavGroup
                title="Contact Form"
                links={contactLinks}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
            ) : null}
            <NavGroup
              title="WebCampus support"
              links={MESSAGE_LINKS}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </nav>

          <div className="border-t border-white/10 px-4 py-3">
            <p className="truncate text-[13px] font-medium text-white">{user.fullName}</p>
            <p className="truncate text-[11px] text-sidebar-muted">{user.role}</p>
            {/* A plain form post: the server clears the cookie and redirects with a full page load. */}
            <form action="/api/college-auth/sign-out" method="post" onSubmit={() => setSigningOut(true)}>
              <button
                type="submit"
                disabled={signingOut}
                className="mt-2.5 inline-flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-sidebar-muted hover:bg-sidebar-hover hover:text-white disabled:opacity-60"
              >
                <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </form>
          </div>
      </aside>

      <div className="flex min-h-svh min-w-0 flex-col lg:ml-[17.5rem]">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                onClick={() => setMobileOpen((current) => !current)}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-slate-900">{collegeName}</p>
                <p className="text-[12px] text-slate-500">Manage this college website</p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              View website
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
        </header>
        <main className="min-w-0 flex-1 px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  );
}

/** A collapsible sidebar group, open by default and whenever one of its pages is open. */
function NavGroup({
  title,
  links,
  pathname,
  onNavigate,
}: {
  title: string;
  links: readonly NavLink[];
  pathname: string;
  onNavigate: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const expanded = !collapsed || isSectionPath(pathname, links);

  return (
    <div>
      <button
        type="button"
        onClick={() => setCollapsed((current) => !current)}
        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-sidebar-muted hover:bg-sidebar-hover hover:text-white"
        aria-expanded={expanded}
      >
        <span>{title}</span>
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", expanded ? "rotate-0" : "-rotate-90")}
        />
      </button>

      {expanded ? (
        <div className="mt-1 space-y-0.5 pl-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActivePath(pathname, link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium",
                  active
                    ? "bg-sidebar-active text-white"
                    : "text-sidebar-muted hover:bg-sidebar-hover hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {link.label}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
