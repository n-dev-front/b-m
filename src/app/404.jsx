'use client';

import Link from 'next/link';
import React, { useCallback, useMemo, useState } from 'react';

import { THEMES, RU_TEXTS, KY_TEXTS, LANGS, SUGGESTED_QUERIES } from '@/constants/notFound';

import styles from './404.module.scss';

// 404 page for a Kyrgyzstan-focused e‑commerce (WB‑style) project
// - Clean, responsive, production-ready Tailwind UI
// - Bilingual RU/KG toggle
// - Search, primary actions, and helpful quick links
// - Subtle Kyrgyz visual cues (Ala‑Too mountains, yurt icon)
// - Small theme switcher for accent color exploration

// Themes are applied via CSS classes (variables) in 404.module.scss

const quickLinks = t => [
  {
    title: t.track,
    desc: t.trackDesc,
    href: '/',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        strokeWidth="1.8"
        stroke="currentColor"
      >
        <path d="M3 7h18M3 12h18M3 17h18" />
      </svg>
    ),
  },
  {
    title: t.returns,
    desc: t.returnsDesc,
    href: '/catalog',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        strokeWidth="1.8"
        stroke="currentColor"
      >
        <path d="M20 12a8 8 0 10-3.3 6.5" />
        <path d="M20 12v-6m0 6h-6" />
      </svg>
    ),
  },
  {
    title: t.delivery,
    desc: t.deliveryDesc,
    href: '/catalog',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        strokeWidth="1.8"
        stroke="currentColor"
      >
        <path d="M3 7h12v10H3z" />
        <path d="M15 10h4l2 2v5h-6z" />
        <circle cx="7" cy="19" r="2" />
        <circle cx="17" cy="19" r="2" />
      </svg>
    ),
  },
  {
    title: t.help,
    desc: t.helpDesc,
    href: '/support',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6"
        fill="none"
        strokeWidth="1.8"
        stroke="currentColor"
      >
        <path d="M12 18h.01" />
        <path d="M9 9a3 3 0 116 0c0 2-3 2-3 5" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
  },
];

// Texts moved to constants

function KyrgyzMountains({ className = '' }) {
  return (
    <svg viewBox="0 0 1200 600" className={className} aria-hidden>
      <defs>
        <linearGradient id="mtnGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <g fill="url(#mtnGrad)">
        <path d="M0 460 L150 360 L300 420 L420 300 L560 420 L680 340 L820 420 L980 320 L1200 460 L1200 600 L0 600 Z" />
        <path d="M0 520 L200 420 L340 480 L520 380 L700 480 L860 420 L1040 480 L1200 520 L1200 600 L0 600 Z" />
      </g>
    </svg>
  );
}

function Yurt({ className = '' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M6 24l18-10 18 10v12H6z" fill="currentColor" opacity="0.08" />
      <path d="M6 24l18-10 18 10" />
      <path d="M10 36V24m28 12V24" />
      <path d="M18 30h12" />
      <circle cx="24" cy="18" r="3" />
    </svg>
  );
}

export default function KG404() {
  const [lang, setLang] = useState('ru');
  const [themeKey, setThemeKey] = useState('red');
  const t = lang === 'ru' ? RU_TEXTS : KY_TEXTS;
  const theme = THEMES[themeKey] ?? THEMES.red;
  const langs = LANGS;
  const year = useMemo(() => new Date().getFullYear(), []);
  const handleLang = useCallback(code => setLang(code), []);
  const handleTheme = useCallback(e => setThemeKey(e.target.value), []);

  const pageThemeClass =
    themeKey === 'emerald'
      ? styles['theme-emerald']
      : themeKey === 'violet'
        ? styles['theme-violet']
        : '';

  return (
    <main className={`${styles.page} ${pageThemeClass}`}>
      {/* Background visuals */}
      <div className={styles.bgVisuals}>
        <div className={styles.bgBlobOne} />
        <div className={styles.bgBlobTwo} />
      </div>

      {/* Header */}
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <div className={styles.brand}>
            {/* Logo mark with a subtle KG flag nod */}
            <div className={styles.logoMark}>
              {/* Sun motif */}
              <svg viewBox="0 0 48 48" className={styles.iconLg}>
                <circle cx="24" cy="24" r="6" fill="currentColor" />
                {Array.from({ length: 12 }).map((_, i) => (
                  <rect
                    key={i}
                    x="23"
                    y="5"
                    width="2"
                    height="6"
                    fill="currentColor"
                    transform={`rotate(${i * 30} 24 24)`}
                  />
                ))}
              </svg>
            </div>
            <div className={styles.brandText}>
              <div className={styles.brandTitle}>KG Market</div>
              <div className={styles.brandSub}>Кыргызстанга багытталган маркетплейс</div>
            </div>
          </div>

          <div className={styles.headerRight}>
            {/* Theme selector */}
            <select value={themeKey} onChange={handleTheme} className={styles.themeSelect}>
              {Object.values(THEMES).map(v => (
                <option key={v.key} value={v.key}>
                  {v.name}
                </option>
              ))}
            </select>

            {/* Lang toggle */}
            <div className={styles.langToggle}>
              {langs.map(code => (
                <button
                  key={code}
                  onClick={() => handleLang(code)}
                  className={`${styles.langBtn} ${lang === code ? styles.langBtnActive : ''}`}
                >
                  {String(code).toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <section className={styles.section}>
        <div className={styles.mountainsWrap}>
          <KyrgyzMountains className={styles.mountains} />
        </div>

        <div className={`${styles.container} ${styles.content}`}>
          <div className={styles.grid}>
            <div>
              <p className={styles.titleTag}>{t.notFound}</p>

              <h1 className={styles.h1}>
                <span className={styles.gradient404}>404</span>
                <span className={styles.h1Title}>{t.title}</span>
              </h1>

              <p className={styles.subtitle}>{t.sub}</p>

              {/* Search */}
              <div className={styles.searchWrap}>
                <div className={styles.searchBox}>
                  <svg viewBox="0 0 24 24" className={styles.iconSm}>
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                    />
                    <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  <input type="text" placeholder={t.searchPH} className={styles.searchInput} />
                </div>
                <div className={styles.chips}>
                  {SUGGESTED_QUERIES.map(k => (
                    <span key={k} className={styles.chip}>
                      #{k}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className={styles.actions}>
                <Link href="/" className={`${styles.btn} ${styles.btnPrimary}`}>
                  <svg
                    viewBox="0 0 24 24"
                    className={styles.iconMd}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M3 12l9-9 9 9" />
                    <path d="M9 21V9h6v12" />
                  </svg>
                  {t.home}
                </Link>
                <Link href="/catalog" className={`${styles.btn} ${styles.btnSecondary}`}>
                  <svg
                    viewBox="0 0 24 24"
                    className={styles.iconMd}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  {t.catalog}
                </Link>
                <Link href="/support" className={`${styles.btn} ${styles.btnGhost}`}>
                  <svg
                    viewBox="0 0 24 24"
                    className={styles.iconMd}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M21 15V8a2 2 0 00-2-2h-3" />
                    <path d="M3 9v6a2 2 0 002 2h6" />
                    <rect x="7" y="3" width="10" height="18" rx="2" />
                  </svg>
                  {t.support}
                </Link>
              </div>
            </div>

            {/* Illustration */}
            <div className={styles.illustration}>
              <div className={styles.cardWrap}>
                <div className={styles.cardInner}>
                  <div className={styles.cardHeader}>
                    <Yurt className={styles.yurtIcon} />
                    <div>
                      <div className={styles.cardTitle}>KG Marketplace</div>
                      <div className={styles.cardSub}>Кыргызстан • Bishkek • Osh • Jalal-Abad</div>
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.cardBodyTag}>{t.notFound}</div>
                    <div className={styles.cardBodyTitle}>{t.title}</div>
                    <p className={styles.cardBodyText}>
                      URL мүмкүн өзгөргөн же убактылуу жеткиликсиз. Попробуйте поиск выше, либо
                      вернитесь на главную.
                    </p>

                    <div className={styles.quickLinksGrid}>
                      {quickLinks(t).map(q => (
                        <a key={q.title} href={q.href} className={styles.quickLink}>
                          <div className={styles.quickLinkIcon}>{q.icon}</div>
                          <div>
                            <div className={styles.quickLinkTitle}>{q.title}</div>
                            <div className={styles.quickLinkDesc}>{q.desc}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className={styles.cardFooter}>
                    <span>ID: 404-KG</span>
                    <span>© {year} KG Market</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer mini */}
      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerInner}`}>
          <div className={styles.status}>
            <span className={styles.statusBadge}>
              <span className={styles.statusDot} /> Online
            </span>
            <span>Поддержка: 09:00–21:00 (GMT+6)</span>
          </div>
          <div className={styles.footerLinks}>
            <button className={styles.link}>Правила</button>
            <button className={styles.link}>Конфиденциальность</button>
            <button className={styles.link}>Контакты</button>
          </div>
        </div>
      </footer>
    </main>
  );
}
