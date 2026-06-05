import { useState, useMemo, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import CONTACTS1 from "./c-o-n-t-a-c-t-s1";
import FrameComponent17 from "./frame-component17";
import { useCustomerAuth } from "../../pages/public/CustomerAuth";
import { useLang } from "../../i18n";
import VinSearchDropdown from "../../components/public/VinSearchDropdown";
import { useGetInTouch } from "../../components/public/GetInTouchModal";
import styles from "./header1.module.css";

const API_URL = process.env.REACT_APP_BACKEND_URL || "";
const SITE_INFO_CACHE = "__bibi_site_info_promise__";

function fetchSiteInfo() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!window[SITE_INFO_CACHE]) {
    window[SITE_INFO_CACHE] = axios
      .get(`${API_URL}/api/site-info`)
      .then((r) => r.data)
      .catch(() => null);
  }
  return window[SITE_INFO_CACHE];
}

/**
 * DM Auto top header — TWO-TIER layout (June 2026 redesign).
 *
 *   ┌──────────────────────────────────────────────────────────────────┐
 *   │  📞 phone1  ·  📞 phone2   ·   ⌚ working hours          🌐 ENG ▾ 👤 │  ← utility row
 *   ├──────────────────────────────────────────────────────────────────┤
 *   │  LOGO              CATALOG · CALCULATOR · ABOUT · CONTACTS              🔍 search        [CONTACT US] │  ← main row
 *   └──────────────────────────────────────────────────────────────────┘
 *
 * Why two tiers
 * - Phones, language and profile are "utility" actions → they live in a
 *   thin row on top so the main row can focus on the primary discovery
 *   surface (logo, navigation, search, CTA).
 * - Visually different from the legacy single-row hero so the DM Auto site
 *   has its own identity.
 * - All elements from the old header are preserved 1:1 (CATALOG, CALCULATOR,
 *   ABOUT, CONTACTS, VIN search, both phones, language switcher, profile
 *   icon, CONTACT US CTA).
 */
const Header1 = ({ className = "" }) => {
  const navigate = useNavigate();
  const { customer } = useCustomerAuth();
  const { lang } = useLang();
  const { open: openGetInTouch } = useGetInTouch();
  const [siteInfo, setSiteInfo] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchSiteInfo().then((d) => {
      if (!cancelled) setSiteInfo(d);
    });
    return () => { cancelled = true; };
  }, []);

  // Admin-managed phones (with sensible default)
  const phones = useMemo(() => {
    const fromHeader = (siteInfo?.header?.phones || []).filter(Boolean);
    if (fromHeader.length) return fromHeader;
    const fromFooter = (siteInfo?.footer?.contacts?.phones || []).filter(Boolean);
    if (fromFooter.length) return fromFooter;
    return ["+359 875 313 158", "+359 897 884 804"];
  }, [siteInfo]);

  // Working hours — admin-managed with sensible default
  const workingHours = useMemo(() => {
    const wh = siteInfo?.footer?.contacts?.working_hours
            || siteInfo?.header?.working_hours;
    if (wh) return wh;
    return lang === "ru" ? "Пн–Пт · 10:00–19:00" : "Mon–Fri · 10:00–19:00";
  }, [siteInfo, lang]);

  const navItems = useMemo(() => {
    const isRu = lang === "ru";
    return isRu
      ? [
          { key: "catalog",    label: "КАТАЛОГ",     path: "/catalog",    cONTACTSWidth: "80px",  cONTACTSWidth1: "82px"  },
          { key: "calculator", label: "КАЛЬКУЛЯТОР", path: "/calculator", cONTACTSWidth: "126px", cONTACTSWidth1: "128px" },
          { key: "about",      label: "О НАС",       path: "/about",      cONTACTSWidth: "60px",  cONTACTSWidth1: "62px"  },
          { key: "contacts",   label: "КОНТАКТЫ",    path: "/contacts",   cONTACTSWidth: "100px", cONTACTSWidth1: "102px" },
        ]
      : [
          { key: "catalog",    label: "CATALOG",    path: "/catalog",    cONTACTSWidth: "69px",  cONTACTSWidth1: "78px"  },
          { key: "calculator", label: "CALCULATOR", path: "/calculator", cONTACTSWidth: "100px", cONTACTSWidth1: "110px" },
          { key: "about",      label: "ABOUT US",   path: "/about",      cONTACTSWidth: "82px",  cONTACTSWidth1: "84px"  },
          { key: "contacts",   label: "CONTACTS",   path: "/contacts",   cONTACTSWidth: "82px",  cONTACTSWidth1: "91px"  },
        ];
  }, [lang]);

  const [vinQuery, setVinQuery] = useState("");
  const [vinOpen, setVinOpen] = useState(false);

  const handleVinSubmit = (e) => {
    e.preventDefault();
    const q = (vinQuery || "").trim();
    if (!q) return;
    setVinOpen(false);
    navigate(`/vin/${encodeURIComponent(q)}`);
  };

  const handleProfileClick = () => {
    let sess = null;
    try { sess = JSON.parse(localStorage.getItem("customer_session") || "null"); } catch { /* ignore */ }
    const id = customer?.customerId || sess?.customerId;
    navigate(id ? `/cabinet/${id}` : "/cabinet/login");
  };

  const handleContactClick = () => {
    if (typeof openGetInTouch === "function") {
      openGetInTouch();
      return;
    }
    navigate("/contacts#reach-out");
  };

  const isAuthed = !!(customer?.customerId || (() => {
    try { return JSON.parse(localStorage.getItem("customer_session") || "null")?.customerId; }
    catch { return null; }
  })());
  const customerName = customer?.name || customer?.email || "";

  return (
    <header className={[styles.header, className].join(" ")}>
      {/* ═══════════ TIER 1 — UTILITY ROW (dark navy strip) ═══════════ */}
      <div className={styles.utilityRow}>
        <div className={styles.utilityLeft}>
          {phones[0] && (
            <a
              href={`tel:${(phones[0] || "").replace(/\s+/g, "")}`}
              className={styles.utilityPhone}
              data-testid="utility-phone-1"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.91.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>{phones[0]}</span>
            </a>
          )}
          {phones[1] && (
            <>
              <span className={styles.utilityDivider} aria-hidden="true" />
              <a
                href={`tel:${(phones[1] || "").replace(/\s+/g, "")}`}
                className={styles.utilityPhone}
                data-testid="utility-phone-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.91.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>{phones[1]}</span>
              </a>
            </>
          )}
          <span className={styles.utilityDivider} aria-hidden="true" />
          <span className={styles.utilityHours} data-testid="utility-hours">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {workingHours}
          </span>
        </div>

        <div className={styles.utilityRight}>
          <FrameComponent17
            variant="utility"
            onProfileClick={handleProfileClick}
            isAuthed={isAuthed}
            customerName={customerName}
          />
        </div>
      </div>

      {/* ═══════════ TIER 2 — MAIN ROW ═══════════ */}
      <div className={styles.mainRow}>
        <Link to="/" aria-label="DM Auto — Home" className={styles.logoLink}>
          <img
            className={styles.bibiLogo021Icon}
            loading="lazy"
            height={45.8}
            sizes="100vw"
            alt="DM Auto"
            src="/figma/dm-auto-logo.png"
            style={{ height: 45.8, width: 'auto' }}
          />
        </Link>

        <nav className={styles.mainNav} aria-label="Primary">
          {navItems.map((item) => (
            <CONTACTS1
              key={item.key}
              cONTACTS={item.label}
              cONTACTSWidth={item.cONTACTSWidth}
              cONTACTSWidth1={item.cONTACTSWidth1}
              to={item.path}
              navKey={item.key}
            />
          ))}
        </nav>

        <div className={styles.mainRight}>
          <form
            className={styles.searchInput}
            onSubmit={handleVinSubmit}
            role="search"
            data-testid="header-vin-search"
            style={{ position: "relative" }}
          >
            <div className={styles.searchInputChild} />
            <div className={styles.boxiconssearchParent}>
              <img
                className={styles.boxiconssearch}
                width={20}
                height={20}
                sizes="100vw"
                alt=""
                src="/figma/boxicons-search.svg"
                onClick={handleVinSubmit}
                style={{ cursor: "pointer" }}
              />
              <input
                className={styles.searchByVin}
                placeholder={lang === "ru" ? "VIN или номер лота" : "VIN or lot number"}
                type="text"
                value={vinQuery}
                onChange={(e) => { setVinQuery(e.target.value); setVinOpen(true); }}
                onFocus={() => setVinOpen(true)}
                autoComplete="off"
                data-testid="header-vin-input"
              />
            </div>
            <VinSearchDropdown
              query={vinQuery}
              open={vinOpen}
              onClose={() => setVinOpen(false)}
              align="left"
              variant="dark"
            />
          </form>

          <FrameComponent17
            variant="cta"
            onContactClick={handleContactClick}
          />
        </div>
      </div>
    </header>
  );
};

export default Header1;
