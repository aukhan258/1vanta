"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BarChart3,
  Bot,
  ChevronDown,
  CircleHelp,
  Command,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Images,
  Network,
  Moon,
  Newspaper,
  Palette,
  PanelBottom,
  PanelTop,
  Search,
  Shield,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { getWebsiteDomain, getWebsiteDomains, signOutFromApi } from "@/lib/auth-api";
import { signOut } from "@/store/usersSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function DashboardShell({ children }: { children: ReactNode }) {
  const user = useAppSelector((state) => state.users.currentUser);
  const { items: users, directoryLoaded } = useAppSelector((state) => state.users);
  const canViewPeople = user?.role.name === "owner" || user?.role.name === "admin";
  const isSystemOwner = user?.role.name === "owner";
  const visiblePeopleCount = users.filter((item) =>
    user?.role.name === "owner"
      ? item.role.name === "admin"
      : item.role.name === "team_member",
  ).length;
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const websiteRoute = pathname.match(/^\/websites\/([^/]+)(?:\/|$)/);
  const currentWebsiteId =
    websiteRoute?.[1] && websiteRoute[1] !== "new" ? websiteRoute[1] : undefined;
  const [dnsManagementWebsiteId, setDnsManagementWebsiteId] = useState<string | null>(null);
  const [activeDomainWebsiteId, setActiveDomainWebsiteId] = useState<string | null>(null);
  const [customDomainWebsiteId, setCustomDomainWebsiteId] = useState<string | null>(null);
  const hasActiveWebsiteDomain = Boolean(
    currentWebsiteId && activeDomainWebsiteId === currentWebsiteId,
  );
  const hasCustomDomain = Boolean(
    currentWebsiteId && customDomainWebsiteId === currentWebsiteId,
  );
  const canManageWebsiteDns = Boolean(
    currentWebsiteId && dnsManagementWebsiteId === currentWebsiteId,
  );
  const websiteBasePath = currentWebsiteId
    ? `/websites/${currentWebsiteId}`
    : "";
  const isWebsitePages = Boolean(
    currentWebsiteId && pathname.startsWith(`${websiteBasePath}/pages`),
  );
  const isWebsitePosts = Boolean(
    currentWebsiteId && pathname.startsWith(`${websiteBasePath}/posts`),
  );
  const isWebsitePostComments = Boolean(
    isWebsitePosts && pathname.endsWith("/comments"),
  );
  const isWebsiteMedia = Boolean(
    currentWebsiteId &&
      pathname.replace(/\/+$/, "") === `${websiteBasePath}/media`,
  );
  const isWebsiteDesign = Boolean(
    currentWebsiteId && pathname.startsWith(`${websiteBasePath}/design`),
  );
  const isWebsiteTheme = pathname.endsWith("/design/theme");
  const isWebsiteHeader = pathname.endsWith("/design/header");
  const isWebsiteFooter = pathname.endsWith("/design/footer");
  const isWebsiteSinglePost = pathname.endsWith("/design/single-post");
  const isWebsiteBuilder = pathname.replace(/\/+$/, "").endsWith("/builder");
  const websiteTool = currentWebsiteId
    ? pathname.slice(websiteBasePath.length).replace(/^\/+|\/+$/g, "")
    : "";
  const websiteToolLabels: Record<string, string> = {
    sitemap: "Sitemap",
    dns: "DNS",
    "llms-txt": "llms.txt",
    analytics: "Analytics",
    "search-console": "Google Search Console",
  };
  const isWebsiteTool = Boolean(websiteToolLabels[websiteTool]);
  const isWebsiteEdit = Boolean(
    currentWebsiteId && pathname === `${websiteBasePath}/edit`,
  );
  const isWebsiteOverview = Boolean(
    currentWebsiteId &&
      !isWebsitePages &&
      !isWebsitePosts &&
      !isWebsiteMedia &&
      !isWebsiteDesign &&
      !isWebsiteBuilder &&
      !isWebsiteTool &&
      !isWebsiteEdit,
  );

  useEffect(() => {
    let active = true;
    const websiteId = currentWebsiteId ?? "";

    if (websiteId === "") return () => {
      active = false;
    };

    function refreshLegacyDnsAccess(activeDomainExists = false) {
      void getWebsiteDomain(websiteId)
        .then(({ connection }) => {
          if (active) {
            const isActive = ["active", "connected"].includes(connection.connection_status);
            if (isActive || !activeDomainExists) {
              setActiveDomainWebsiteId(isActive ? websiteId : null);
            }
            setDnsManagementWebsiteId(
              connection.method === "NAMESERVER" &&
                isActive
                ? websiteId
                : null,
            );
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setDnsManagementWebsiteId(null);
            if (!activeDomainExists) setActiveDomainWebsiteId(null);
            console.error("Could not check website DNS management access.", error);
          }
        });
    }

    function refreshWebsiteDomainAccess() {
      void getWebsiteDomains(websiteId)
        .then((domains) => {
          if (!active) return;
          setCustomDomainWebsiteId(domains.domains.length > 0 ? websiteId : null);
          const hasActiveDomain = domains.domains.some((domain) =>
            ["active", "connected"].includes(domain.connection_status),
          );
          setActiveDomainWebsiteId(hasActiveDomain ? websiteId : null);
          const primaryDomain = domains.domains.find((domain) => domain.is_primary);
          if (primaryDomain) {
            setDnsManagementWebsiteId(
              primaryDomain.method === "NAMESERVER" &&
                ["active", "connected"].includes(primaryDomain.connection_status)
                ? websiteId
                : null,
            );
            return;
          }
          refreshLegacyDnsAccess(hasActiveDomain);
        })
        .catch((error: unknown) => {
          if (active) {
            setCustomDomainWebsiteId(null);
            console.error("Could not check website custom domain access.", error);
            refreshLegacyDnsAccess();
          }
        });
    }

    refreshWebsiteDomainAccess();
    window.addEventListener("website-domain-connection-changed", refreshWebsiteDomainAccess);

    return () => {
      active = false;
      window.removeEventListener("website-domain-connection-changed", refreshWebsiteDomainAccess);
    };
  }, [currentWebsiteId]);

  async function handleSignOut() {
    const result = await Swal.fire({
      icon: "question",
      title: "Sign out of 1vanto?",
      text: "You can sign back in any time.",
      showCancelButton: true,
      confirmButtonText: "Sign out",
      cancelButtonText: "Stay here",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });

    if (!result.isConfirmed) return;
    try {
      await signOutFromApi();
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Server sign-out failed",
        text: error instanceof Error ? error.message : "Please try again.",
        confirmButtonText: "Close",
        customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
        buttonsStyling: false,
      });
    } finally {
      dispatch(signOut());
      router.replace("/login");
    }
  }

  const pageTitle = currentWebsiteId
    ? isWebsiteBuilder
      ? "Page builder"
      : isWebsitePages
        ? "Pages"
        : isWebsitePosts
          ? isWebsitePostComments ? "Comments" : "Posts"
        : isWebsiteMedia
          ? "Media"
        : isWebsiteTheme
          ? "Theme"
          : isWebsiteHeader
            ? "Header"
            : isWebsiteFooter
              ? "Footer"
              : isWebsiteSinglePost
                ? "Single Post"
              : isWebsiteDesign
                ? "Design & branding"
                : isWebsiteEdit
                  ? "Edit website"
                  : isWebsiteTool
                  ? websiteToolLabels[websiteTool]
                  : "Website overview"
    : pathname === "/users"
      ? "People"
      : pathname === "/themes"
        ? "Theme presets"
        : pathname === "/header-templates"
          ? "Header templates"
          : pathname === "/footer-templates"
            ? "Footer templates"
      : pathname === "/websites/new"
        ? "Add website"
      : pathname === "/websites"
        ? "Websites"
        : "Overview";

  return (
    <div className={`workspace${isWebsiteBuilder ? " workspace-builder-mode" : ""}`}>
      {!isWebsiteBuilder && (
        <div className={`sidebar-backdrop${mobileNavOpen ? " is-visible" : ""}`} onClick={() => setMobileNavOpen(false)} />
      )}
      {!isWebsiteBuilder && (
        <aside className={`sidebar${mobileNavOpen ? " sidebar-open" : ""}`}>
        <div className="sidebar-brand-row">
          <Link className="brand" href="/dashboard" onClick={() => setMobileNavOpen(false)}>
            <span className="brand-mark">1</span><span>vanto</span>
          </Link>
          <button className="icon-button mobile-nav-close" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <button className="workspace-switcher">
          <span className="workspace-avatar">N</span>
          <span className="workspace-switcher-copy">
            <strong>Northstar Studio</strong>
            <small>Workspace</small>
          </span>
          <ChevronDown size={16} />
        </button>

        {currentWebsiteId && (
          <>
            <div className="sidebar-section-label">WEBSITE</div>
            <nav className="sidebar-nav" aria-label="Website navigation">
              <Link
                aria-current={isWebsiteOverview ? "page" : undefined}
                className={`nav-link${isWebsiteOverview ? " nav-link-active" : ""}`}
                href={websiteBasePath}
                onClick={() => setMobileNavOpen(false)}
              >
                <LayoutDashboard size={18} /><span>Overview</span>
              </Link>
              <Link
                aria-current={isWebsitePages ? "page" : undefined}
                className={`nav-link${isWebsitePages ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/pages`}
                onClick={() => setMobileNavOpen(false)}
              >
                <FileText size={18} /><span>Pages</span>
              </Link>
              <Link
                aria-current={isWebsitePosts ? "page" : undefined}
                className={`nav-link${isWebsitePosts ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/posts`}
                onClick={() => setMobileNavOpen(false)}
              >
                <Newspaper size={18} /><span>Posts</span>
              </Link>
              <Link
                aria-current={isWebsiteMedia ? "page" : undefined}
                className={`nav-link${isWebsiteMedia ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/media`}
                onClick={() => setMobileNavOpen(false)}
              >
                <Images size={18} /><span>Media</span>
              </Link>
            </nav>
            <div className="sidebar-section-label sidebar-section-spaced">SEO &amp; GROWTH</div>
            <nav className="sidebar-nav" aria-label="Website SEO and analytics">
              {hasCustomDomain ? (
                <Link
                  aria-current={websiteTool === "sitemap" ? "page" : undefined}
                  className={`nav-link${websiteTool === "sitemap" ? " nav-link-active" : ""}`}
                  href={`${websiteBasePath}/sitemap`}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <Map size={18} /><span>Sitemap</span>
                </Link>
              ) : (
                <button
                  className="nav-link nav-link-disabled"
                  disabled
                  title="Add a custom domain to enable Sitemap"
                  type="button"
                >
                  <Map size={18} /><span>Sitemap</span>
                </button>
              )}
              {hasActiveWebsiteDomain && (
                canManageWebsiteDns ? (
                  <Link
                    aria-current={websiteTool === "dns" ? "page" : undefined}
                    className={`nav-link${websiteTool === "dns" ? " nav-link-active" : ""}`}
                    href={`${websiteBasePath}/dns`}
                    onClick={() => setMobileNavOpen(false)}
                  >
                    <Network size={18} /><span>DNS</span>
                  </Link>
                ) : (
                  <button
                    className="nav-link nav-link-disabled"
                    disabled
                    title="DNS management requires an active domain using Cloudflare nameservers"
                    type="button"
                  >
                    <Network size={18} /><span>DNS</span>
                  </button>
                )
              )}
              {hasCustomDomain ? (
                <Link
                  aria-current={websiteTool === "llms-txt" ? "page" : undefined}
                  className={`nav-link${websiteTool === "llms-txt" ? " nav-link-active" : ""}`}
                  href={`${websiteBasePath}/llms-txt`}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <Bot size={18} /><span>llms.txt</span>
                </Link>
              ) : (
                <button
                  className="nav-link nav-link-disabled"
                  disabled
                  title="Add a custom domain to enable llms.txt"
                  type="button"
                >
                  <Bot size={18} /><span>llms.txt</span>
                </button>
              )}
              {hasCustomDomain ? (
                <Link
                  aria-current={websiteTool === "analytics" ? "page" : undefined}
                  className={`nav-link${websiteTool === "analytics" ? " nav-link-active" : ""}`}
                  href={`${websiteBasePath}/analytics`}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <BarChart3 size={18} /><span>Analytics</span>
                </Link>
              ) : (
                <button
                  className="nav-link nav-link-disabled"
                  disabled
                  title="Add a custom domain to enable Analytics"
                  type="button"
                >
                  <BarChart3 size={18} /><span>Analytics</span>
                </button>
              )}
              {hasCustomDomain ? (
                <Link
                  aria-current={websiteTool === "search-console" ? "page" : undefined}
                  className={`nav-link${websiteTool === "search-console" ? " nav-link-active" : ""}`}
                  href={`${websiteBasePath}/search-console`}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <Search size={18} /><span>Search Console</span>
                </Link>
              ) : (
                <button
                  className="nav-link nav-link-disabled"
                  disabled
                  title="Add a custom domain to enable Search Console"
                  type="button"
                >
                  <Search size={18} /><span>Search Console</span>
                </button>
              )}
            </nav>
            <div className="sidebar-section-label sidebar-section-spaced">DESIGN</div>
            <nav className="sidebar-nav" aria-label="Website design">
              <Link
                aria-current={isWebsiteTheme ? "page" : undefined}
                className={`nav-link${isWebsiteTheme ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/design/theme`}
                onClick={() => setMobileNavOpen(false)}
              >
                <Palette size={18} /><span>Theme</span>
              </Link>
              <Link
                aria-current={isWebsiteHeader ? "page" : undefined}
                className={`nav-link${isWebsiteHeader ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/design/header`}
                onClick={() => setMobileNavOpen(false)}
              >
                <PanelTop size={18} /><span>Header</span>
              </Link>
              <Link
                aria-current={isWebsiteFooter ? "page" : undefined}
                className={`nav-link${isWebsiteFooter ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/design/footer`}
                onClick={() => setMobileNavOpen(false)}
              >
                <PanelBottom size={18} /><span>Footer</span>
              </Link>
              <Link
                aria-current={isWebsiteSinglePost ? "page" : undefined}
                className={`nav-link${isWebsiteSinglePost ? " nav-link-active" : ""}`}
                href={`${websiteBasePath}/design/single-post`}
                onClick={() => setMobileNavOpen(false)}
              >
                <Newspaper size={18} /><span>Single Post</span>
              </Link>
            </nav>
          </>
        )}

        {!currentWebsiteId && (
          <>
            <div className="sidebar-section-label">WORKSPACE</div>
            <nav className="sidebar-nav" aria-label="Workspace navigation">
            <Link
              aria-current={pathname === "/dashboard" ? "page" : undefined}
              className={`nav-link${pathname === "/dashboard" ? " nav-link-active" : ""}`}
              href="/dashboard"
              onClick={() => setMobileNavOpen(false)}
            >
              <LayoutDashboard size={18} /><span>Overview</span>
            </Link>
            {canViewPeople && (
              <Link
                aria-current={pathname === "/users" ? "page" : undefined}
                className={`nav-link${pathname === "/users" ? " nav-link-active" : ""}`}
                href="/users"
                onClick={() => setMobileNavOpen(false)}
              >
                <Shield size={18} /><span>People</span>{directoryLoaded && <span className="nav-count">{visiblePeopleCount}</span>}
              </Link>
            )}
            <Link
              aria-current={pathname === "/websites" || pathname === "/websites/new" ? "page" : undefined}
              className={`nav-link${pathname === "/websites" || pathname === "/websites/new" ? " nav-link-active" : ""}`}
              href="/websites"
              onClick={() => setMobileNavOpen(false)}
            >
              <Globe size={18} /><span>Websites</span>
            </Link>
            </nav>

            {isSystemOwner && (
            <>
              <div className="sidebar-section-label sidebar-section-spaced">GLOBAL TEMPLATES</div>
              <nav className="sidebar-nav" aria-label="Global template management">
                <Link
                  aria-current={pathname === "/themes" ? "page" : undefined}
                  className={`nav-link${pathname === "/themes" ? " nav-link-active" : ""}`}
                  href="/themes"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <Palette size={18} /><span>Theme presets</span>
                </Link>
                <Link
                  aria-current={pathname === "/header-templates" ? "page" : undefined}
                  className={`nav-link${pathname === "/header-templates" ? " nav-link-active" : ""}`}
                  href="/header-templates"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <PanelTop size={18} /><span>Header templates</span>
                </Link>
                <Link
                  aria-current={pathname === "/footer-templates" ? "page" : undefined}
                  className={`nav-link${pathname === "/footer-templates" ? " nav-link-active" : ""}`}
                  href="/footer-templates"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <PanelBottom size={18} /><span>Footer templates</span>
                </Link>
              </nav>
            </>
            )}

            <div className="sidebar-section-label sidebar-section-spaced">YOUR SPACE</div>
            <nav className="sidebar-nav" aria-label="Personal navigation">
            <button className="nav-link nav-link-disabled" disabled title="Settings are coming soon">
              <Moon size={18} /><span>Preferences</span>
            </button>
            <button className="nav-link nav-link-disabled" disabled title="Help is coming soon">
              <CircleHelp size={18} /><span>Help &amp; support</span>
            </button>
            </nav>
          </>
        )}

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Command size={16} /></span>
            <div><strong>Good things take focus.</strong><span>Your workspace is ready when you are.</span></div>
          </div>
          <button className="profile-menu" onClick={handleSignOut}>
            <span className="profile-avatar">{user?.firstName[0]}{user?.lastName[0]}</span>
            <span className="profile-copy"><strong>{user?.firstName} {user?.lastName}</strong><small>{user?.role.name.replace("_", " ")}</small></span>
            <LogOut size={16} className="profile-logout" />
          </button>
        </div>
        </aside>
      )}

      <main className="workspace-main">
        <header className="topbar">
          {!isWebsiteBuilder && (
            <button className="icon-button mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}>
              <Menu size={20} />
            </button>
          )}
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <button className="search-trigger" type="button" onClick={() => void Swal.fire({
              icon: "info",
              title: "Search is on its way",
              text: "Workspace search will be connected with the Laravel API.",
              confirmButtonText: "Sounds good",
              customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
              buttonsStyling: false,
            })}>
              <span className="search-glyph">⌕</span><span>Search anything...</span><kbd>⌘ K</kbd>
            </button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => void Swal.fire({
              icon: "info",
              title: "You're all caught up",
              text: "New workspace activity will appear here.",
              confirmButtonText: "Done",
              customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
              buttonsStyling: false,
            })}>
              <Bell size={18} /><span className="notification-dot" />
            </button>
            <button className="topbar-avatar" aria-label={`${user?.firstName} ${user?.lastName} account`} onClick={handleSignOut}>
              {user?.firstName[0]}{user?.lastName[0]}
            </button>
          </div>
        </header>
        <div className="workspace-content">{children}</div>
        {!isWebsiteBuilder && (
          <footer className="workspace-footer">
            <span>© {new Date().getFullYear()} 1vanto</span><span>Made for the work that matters.</span>
          </footer>
        )}
      </main>
    </div>
  );
}
