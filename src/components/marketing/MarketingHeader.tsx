"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";

const navigation = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function MarketingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="marketing-header">
      <div className="marketing-container marketing-header-inner">
        <Link
          aria-label="1Vanta home"
          className="marketing-brand"
          href="/"
          onClick={closeMenu}
        >
          <span className="marketing-brand-mark">1</span>
          <span>vanta</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className={`marketing-nav${menuOpen ? " marketing-nav-open" : ""}`}
          id="marketing-navigation"
        >
          {navigation.map((item) => (
            <Link href={item.href} key={item.href} onClick={closeMenu}>
              {item.label}
            </Link>
          ))}
          <div className="marketing-mobile-actions">
            <Link href="/login" onClick={closeMenu}>Log in</Link>
            <Link className="marketing-button marketing-button-primary" href="/register" onClick={closeMenu}>
              Get started <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </nav>

        <div className="marketing-header-actions">
          <Link className="marketing-login-link" href="/login">Log in</Link>
          <Link className="marketing-button marketing-button-primary marketing-header-cta" href="/register">
            Get started <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <button
          aria-controls="marketing-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          className="marketing-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
