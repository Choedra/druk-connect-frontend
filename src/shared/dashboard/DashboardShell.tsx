"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, MoreHorizontal, Search, X, type LucideIcon } from "lucide-react";

import { useAuthStore } from "@/src/features/auth/store/authStore";
import { ProfileAvatar } from "@/src/features/profile/ProfileAvatar";
import { Wordmark } from "@/src/shared/ui/Wordmark";
import { ADMIN_DASHBOARD, BUYER_DASHBOARD, LISTER_DASHBOARD } from "./configs";

const CONFIGS = { buyer: BUYER_DASHBOARD, lister: LISTER_DASHBOARD, admin: ADMIN_DASHBOARD };
export type DashboardRole = keyof typeof CONFIGS;

export type DashboardNavItem = { label: string; href: string; icon: LucideIcon };

export type DashboardConfig = {
  /** e.g. "/buyer-dashboard" */
  home: string;
  /** Shown under the user's name: "Buyer", "Lister", "Admin". */
  roleLabel: string;
  primary: DashboardNavItem[];
  secondary: DashboardNavItem[];
  /**
   * Up to four pages for the bottom tab bar on phones, with short labels.
   * Everything else in `primary` and `secondary` goes under the "More" tab.
   */
  tabs: DashboardNavItem[];
  /** Where the header search box sends queries (omit to hide search). */
  searchAction?: string;
  /** Where the avatar in the header links. */
  profileHref: string;
};

/**
 * Shared by the buyer, lister and admin dashboards, in the marketplace theme.
 * Desktop: sidebar + top bar. Phones and tablets: slim top bar + bottom tab bar,
 * with the remaining pages in a "More" sheet.
 */
export function DashboardShell({
  role,
  sidebarExtra,
  children,
}: {
  /** Which dashboard's navigation to show. */
  role: DashboardRole;
  /** Optional extra item under the main navigation (e.g. a restriction notice). */
  sidebarExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const config = CONFIGS[role];
  // The buyer dashboard uses the warm landing palette; lister and admin stay blue for now.
  const warm = role === "buyer";
  return (
    <div
      className={`theme-marketplace theme-dashboard ${warm ? "theme-buyer" : ""} min-h-screen bg-background text-ink`}
    >
      <Sidebar config={config} extra={sidebarExtra} warm={warm} />
      <div className="relative isolate min-h-screen lg:pl-64">
        {warm && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(60%_80%_at_0%_0%,#ffd9b0,transparent_70%),radial-gradient(50%_70%_at_100%_10%,#ffc8d2,transparent_70%)] opacity-70"
          />
        )}
        <TopBar config={config} warm={warm} />
        <main
          id="main"
          className="px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pt-8 lg:px-10 lg:py-10"
        >
          {/* On phones the restriction notice sits above the page so it can't be missed. */}
          {sidebarExtra && <div className="mb-4 empty:hidden lg:hidden">{sidebarExtra}</div>}
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
        <BottomNav config={config} warm={warm} />
      </div>
    </div>
  );
}

function useSession() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Your account";
  const imageUrl = user?.profileImageUrl;
  const logout = () => {
    clearSession();
    router.replace("/");
  };
  return { name, imageUrl, logout };
}

function isActive(pathname: string, href: string, home: string) {
  if (href === home) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Sidebar({
  config,
  extra,
  warm,
}: {
  config: DashboardConfig;
  extra?: React.ReactNode;
  warm: boolean;
}) {
  const pathname = usePathname();
  const { name, imageUrl, logout } = useSession();

  if (warm) return <WarmSidebar config={config} extra={extra} pathname={pathname} name={name} imageUrl={imageUrl} logout={logout} />;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-white lg:flex lg:flex-col">
      <div className="flex h-16 items-center px-6">
        <Link href={config.home} aria-label="Bhutanese Marketplace dashboard">
          <Wordmark tone="light" className="text-[1.05rem]" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto px-4 pb-5 pt-4">
        <nav aria-label="Dashboard" className="space-y-1">
          {config.primary.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(pathname, item.href, config.home)} />
          ))}
        </nav>

        {extra && <div className="mt-3">{extra}</div>}

        <div className="my-5 border-t border-line" />

        <nav aria-label="Account" className="space-y-1">
          {config.secondary.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(pathname, item.href, config.home)} />
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-canvas p-3">
          <div className="flex items-center gap-3">
            <ProfileAvatar name={name} imageUrl={imageUrl} className="h-10 w-10 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{name}</p>
              <p className="text-xs text-muted">{config.roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-sm font-semibold text-muted transition-colors hover:border-ink/20 hover:text-ink"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}

/** Buyer sidebar in the warm landing style: labelled groups, icon tiles, orange active state. */
function WarmSidebar({
  config,
  extra,
  pathname,
  name,
  imageUrl,
  logout,
}: {
  config: DashboardConfig;
  extra?: React.ReactNode;
  pathname: string;
  name: string;
  imageUrl?: string | null;
  logout: () => void;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-white lg:flex lg:flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(80%_100%_at_0%_0%,#ffe6cc,transparent_70%)] opacity-70"
      />

      <div className="relative flex h-16 items-center px-6">
        <Link href={config.home} aria-label="Bhutanese Marketplace dashboard">
          <Wordmark tone="warm" className="text-[1.05rem]" />
        </Link>
      </div>

      <div className="relative flex flex-1 flex-col overflow-y-auto px-3 pb-4 pt-5">
        <p className="mb-2 px-3 text-xs font-bold text-faint">Menu</p>
        <nav aria-label="Dashboard" className="space-y-0.5">
          {config.primary.map((item) => (
            <NavLink key={item.href} item={item} warm active={isActive(pathname, item.href, config.home)} />
          ))}
        </nav>

        {extra && <div className="mt-3">{extra}</div>}

        <p className="mb-2 mt-6 px-3 text-xs font-bold text-faint">Account</p>
        <nav aria-label="Account" className="space-y-0.5">
          {config.secondary.map((item) => (
            <NavLink key={item.href} item={item} warm active={isActive(pathname, item.href, config.home)} />
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-3 rounded-2xl border border-line bg-cream/70 p-2.5 pl-3">
          <ProfileAvatar name={name} imageUrl={imageUrl} className="h-10 w-10 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{name}</p>
            <p className="text-xs text-muted">{config.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-danger-tint hover:text-danger"
          >
            <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function NavLink({
  item: { label, href, icon: Icon },
  active,
  onNavigate,
  warm = false,
}: {
  item: DashboardNavItem;
  active: boolean;
  onNavigate?: () => void;
  warm?: boolean;
}) {
  if (warm) {
    return (
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 rounded-2xl px-2 py-1.5 text-sm font-semibold transition-colors ${
          active ? "bg-accent-tint text-accent-dark" : "text-muted hover:bg-cream hover:text-ink"
        }`}
      >
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition-colors ${
            active
              ? "bg-linear-to-br from-saffron to-flame text-ink shadow-[0_6px_14px_-6px_rgba(255,122,26,0.8)]"
              : "bg-cream text-muted group-hover:bg-white group-hover:text-accent"
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="truncate">{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
        active ? "bg-ink text-white" : "text-muted hover:bg-canvas hover:text-ink"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

function SearchBox({ action, className = "" }: { action: string; className?: string }) {
  return (
    <form action={action} role="search" className={className}>
      <label className="flex items-center gap-2.5 rounded-full border border-line bg-canvas px-4 py-2 focus-within:border-sky">
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <span className="sr-only">Search services</span>
        <input
          type="search"
          name="q"
          placeholder="Search services or listers"
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint"
        />
      </label>
    </form>
  );
}

function TopBar({ config, warm }: { config: DashboardConfig; warm: boolean }) {
  const { name, imageUrl } = useSession();
  // The buyer home and Browse pages have their own large search bar, so skip this one there.
  const pathname = usePathname();
  const showSearch =
    config.searchAction && !(warm && (pathname === config.home || pathname === config.searchAction));

  return (
    <header
      className={`sticky top-0 z-30 h-14 border-b border-line backdrop-blur-md lg:h-16 ${warm ? "bg-cream/80" : "bg-white/90"}`}
    >
      <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
        <Link href={config.home} aria-label="Bhutanese Marketplace dashboard" className="lg:hidden">
          <Wordmark tone={warm ? "warm" : "light"} className="text-base sm:text-[1.05rem]" />
        </Link>

        {showSearch && config.searchAction ? (
          <SearchBox action={config.searchAction} className="hidden w-80 lg:block" />
        ) : (
          <span className="hidden lg:block" />
        )}

        <Link
          href={config.profileHref}
          className="grid h-9 w-9 place-items-center rounded-full bg-sky-soft text-sm font-bold text-sky transition-colors hover:bg-sky hover:text-white lg:h-10 lg:w-10"
          aria-label="Open your profile"
        >
          <ProfileAvatar name={name} imageUrl={imageUrl} className="h-9 w-9 text-xs lg:h-10 lg:w-10 lg:text-sm" />
        </Link>
      </div>
    </header>
  );
}

/** Bottom tab bar for phones and tablets: the main pages plus a "More" sheet. */
function BottomNav({ config, warm }: { config: DashboardConfig; warm: boolean }) {
  const pathname = usePathname();
  // Remember which page the sheet was opened on, so it closes by itself on navigation.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const moreOpen = openedOn === pathname;

  const tabHrefs = new Set(config.tabs.map((tab) => tab.href));
  const moreItems = [...config.primary, ...config.secondary].filter((item) => !tabHrefs.has(item.href));
  const activeTab = config.tabs.find((tab) => isActive(pathname, tab.href, config.home));
  const moreActive = !activeTab && moreItems.some((item) => isActive(pathname, item.href, config.home));

  return (
    <>
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {config.tabs.map((tab) => (
            <li key={tab.href}>
              <TabLink item={tab} active={tab === activeTab} />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setOpenedOn(pathname)}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              className={tabClass(moreActive || moreOpen)}
            >
              <TabIcon icon={MoreHorizontal} active={moreActive || moreOpen} />
              More
            </button>
          </li>
        </ul>
      </nav>

      {moreOpen && <MoreSheet config={config} items={moreItems} warm={warm} onClose={() => setOpenedOn(null)} />}
    </>
  );
}

function tabClass(active: boolean) {
  return `flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
    active ? "text-sky" : "text-muted hover:text-ink"
  }`;
}

function TabIcon({ icon: Icon, active }: { icon: LucideIcon; active: boolean }) {
  return (
    <span
      className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${active ? "bg-sky-soft" : ""}`}
    >
      <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
    </span>
  );
}

function TabLink({ item, active }: { item: DashboardNavItem; active: boolean }) {
  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className={tabClass(active)}>
      <TabIcon icon={item.icon} active={active} />
      {item.label}
    </Link>
  );
}

/** Slide-up sheet with the account card, the pages not in the tab bar, search and log out. */
function MoreSheet({
  config,
  items,
  warm,
  onClose,
}: {
  config: DashboardConfig;
  items: DashboardNavItem[];
  warm: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { name, imageUrl, logout } = useSession();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="More">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 animate-fade"
      />
      <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-24px_48px_-24px_rgba(15,23,42,0.35)] animate-sheet">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />

        <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
          <ProfileAvatar name={name} imageUrl={imageUrl} className="h-11 w-11 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-ink">{name}</p>
            <p className="text-xs text-muted">{config.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {config.searchAction && <SearchBox action={config.searchAction} className="mt-3" />}

        <nav aria-label="More pages" className="mt-3 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={isActive(pathname, item.href, config.home)}
              onNavigate={onClose}
              warm={warm}
            />
          ))}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-3 text-sm font-semibold text-muted hover:text-ink"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );
}
