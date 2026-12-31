"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/content";
import { SITE_KINDS } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { clamp } from "@/lib/engine/math";
import { EASE, play } from "@/lib/motion";
import { isStill } from "@/lib/preferences";

import { SitePanel, warmPanels } from "./panels";
import { SITES_ID, useShelf } from "./shelf-context";
import { SiteObject } from "./SiteObject";
import styles from "./Sites.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The stage and the shelf. Whatever is picked from the shelf opens on the stage out of its own place. */
export function SitesSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  const { sites, current, leaving, opening, filter, show, settled, filterBy } = useShelf();
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const s = t.sites;

  useIsoLayoutEffect(() => {
    if (!leaving || !stage.current || !rail.current) return;
    const box = stage.current;
    const panel = box.querySelector<HTMLElement>('[data-current="true"]');
    const item = rail.current.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!panel || !item) return settled();
    const a = box.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    let cancel: () => void;
    if (opening === "bloom") {
      const x = clamp(b.left + b.width / 2 - a.left, 0, a.width);
      const at = `at ${x}px ${b.top > a.top + 60 ? "100%" : "0%"}`;
      const reach = Math.round(Math.hypot(a.width, a.height) * 1.1);
      cancel = play(
        panel,
        { clipPath: [`circle(0px ${at})`, `circle(${reach}px ${at})`] },
        { duration: 0.85, ease: EASE.bloom },
        settled,
      );
    } else cancel = play(panel, { opacity: [0, 1] }, { duration: 0.35 }, settled);
    const r = rail.current.getBoundingClientRect();
    if (b.left < r.left + 30 || b.right > r.right - 30)
      rail.current.scrollBy({ left: b.left + b.width / 2 - r.left - r.width / 2, behavior: "smooth" });
    return cancel;
  }, [current, leaving, opening, settled]);

  useEffect(() => {
    const el = rail.current!;
    const measure = () => setOverflows(el.scrollWidth > el.clientWidth + 6);
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    sized.observe(el.firstElementChild!);
    return () => sized.disconnect();
  }, []);

  useEffect(() => {
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      warmPanels();
    });
    near.observe(stage.current!);
    return () => near.disconnect();
  }, []);

  const pull = (way: 1 | -1) => {
    const el = rail.current!;
    const onward = locale === "ar" ? -1 : 1;
    el.scrollBy({ left: way * onward * el.clientWidth * 0.7, behavior: isStill() ? "auto" : "smooth" });
  };

  return (
    <section id={SITES_ID} className={styles.section} aria-labelledby="sites-title">
      <h2 id="sites-title" className={`display ${styles.title}`}>
        {s.title}
      </h2>
      <div className={styles.bar}>
        <p>{s.lead}</p>
        <div className={styles.controls}>
          <div className={styles.chips} role="group" aria-label={s.filter}>
            {[null, ...SITE_KINDS].map((kind) => (
              <button
                key={kind ?? "all"}
                className={styles.chip}
                type="button"
                aria-pressed={filter === kind}
                onClick={() => filterBy(kind)}
              >
                {kind ? s.filters[kind] : s.all}
              </button>
            ))}
          </div>
          <div className={styles.arrows} hidden={!overflows}>
            <button className={styles.arrow} type="button" aria-label={s.previous} onClick={() => pull(-1)}>
              <Icon name="chevron" size={22} flip={locale === "ar"} />
            </button>
            <button className={styles.arrow} type="button" aria-label={s.next} onClick={() => pull(1)}>
              <Icon name="chevron" size={22} flip={locale !== "ar"} />
            </button>
          </div>
        </div>
      </div>
      <div className={styles.show}>
        <div ref={stage} className={styles.stage} data-stop="stage">
          {[leaving, current].map(
            (site) =>
              site && (
                <div
                  key={site.slug}
                  className={styles.panel}
                  data-current={site === current}
                  inert={site !== current}
                >
                  <SitePanel site={site} t={t} locale={locale} />
                </div>
              ),
          )}
        </div>
        <div ref={rail} className={styles.rail} data-stop="shelf">
          <ul>
            {sites.map((site) => (
              <li key={site.slug} hidden={!!filter && site.kind !== filter}>
                <button
                  className={styles.item}
                  type="button"
                  aria-pressed={site === current}
                  onClick={() => show(site.slug)}
                >
                  <SiteObject site={site} place="shelf" />
                  <span className={styles.plank} />
                  <strong>{site.name}</strong>
                  <small>{site.status === "live" ? s.kinds[site.kind] : s.soon}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
