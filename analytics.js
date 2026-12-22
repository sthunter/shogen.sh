// Cookieless first-party analytics beacons to https://seanhunter.dev/_e.
// Progressive enhancement only: the page works without this script.
// Active on shogen.sh / www.shogen.sh, or on localhost with ?beacon (?beacon=0 to disable).
(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  const host = location.hostname;
  const isProd = host === "shogen.sh" || host === "www.shogen.sh";
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";

  const enabled =
    isProd ||
    (isLocal &&
      (() => {
        try {
          const params = new URLSearchParams(location.search);
          if (params.has("beacon")) {
            if (params.get("beacon") === "0") sessionStorage.removeItem("beacon");
            else sessionStorage.setItem("beacon", "1");
          }
          return sessionStorage.getItem("beacon") === "1";
        } catch {
          return false;
        }
      })());

  if (!enabled) return;

  const ENDPOINT = isProd
    ? "https://seanhunter.dev/_e"
    : "https://seanhunter.dev/_e?site=shogen.sh";

  const makePv = () =>
    (typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36)
    ).slice(0, 12);

  // Send JSON as plain text (no Content-Type: application/json) to avoid CORS preflight.
  const send = (payload) => {
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, body)) return;
      fetch(ENDPOINT, { method: "POST", body, keepalive: true }).catch(() => {});
    } catch {}
  };

  let pv = makePv();
  let viewSent = false;
  let leaveSent = false;
  let engagedMs = 0;
  let maxScroll = 0;
  let visibleSince = document.visibilityState === "visible" ? performance.now() : null;

  const measureScroll = () => {
    const docHeight = Math.max(1, document.documentElement.scrollHeight);
    const pct = Math.min(100, Math.round(((scrollY + innerHeight) / docHeight) * 100));
    if (pct > maxScroll) maxScroll = pct;
  };

  const sendView = () => {
    if (viewSent) return;
    viewSent = true;
    measureScroll();

    let ref = "";
    if (document.referrer) {
      try {
        const u = new URL(document.referrer);
        if (u.origin !== location.origin) ref = u.hostname;
      } catch {}
    }

    const q = new URLSearchParams(location.search);
    const utm = [q.get("utm_source"), q.get("utm_campaign")].filter(Boolean).join("/");
    const vp = innerWidth < 640 ? "sm" : innerWidth < 1024 ? "md" : "lg";
    const cs = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

    send({
      t: "view",
      pv,
      p: location.pathname,
      ref: ref.slice(0, 120),
      utm: utm.slice(0, 120),
      vp,
      cs,
    });
  };

  const flushLeave = () => {
    if (leaveSent || !viewSent) return;
    if (visibleSince !== null) {
      engagedMs += performance.now() - visibleSince;
      visibleSince = null;
    }
    measureScroll();
    leaveSent = true;
    send({
      t: "leave",
      pv,
      p: location.pathname,
      dur: Math.min(3600, Math.max(0, Math.round(engagedMs / 1000))),
      sc: maxScroll,
    });
  };

  const trackInteraction = (target) => {
    if (!(target instanceof Element)) return;

    const actionEl = target.closest("[data-action]");
    if (actionEl) {
      const tg = (actionEl.getAttribute("data-action") || "").trim().slice(0, 200);
      if (tg) {
        const payload = { t: "action", p: location.pathname, tg };
        const lb = (actionEl.getAttribute("data-action-label") || actionEl.textContent || "")
          .replace(/[↗→]/g, "")
          .trim()
          .slice(0, 120);
        if (lb) payload.lb = lb;
        send(payload);
        return;
      }
    }

    const link = target.closest("a[href]");
    if (!link) return;
    try {
      const u = new URL(link.href, location.href);
      if (u.origin === location.origin || !/^https?:$/.test(u.protocol)) return;
      const payload = {
        t: "click",
        p: location.pathname,
        tg: `${u.host}${u.pathname}`.replace(/\/$/, "").slice(0, 200),
      };
      const lb = link.textContent.replace(/[↗→]/g, "").trim().slice(0, 120);
      if (lb) payload.lb = lb;
      send(payload);
    } catch {}
  };

  if (document.visibilityState === "visible") sendView();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      visibleSince = performance.now();
      leaveSent = false;
      sendView();
    } else {
      flushLeave();
    }
  });

  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    pv = makePv();
    viewSent = false;
    leaveSent = false;
    engagedMs = 0;
    maxScroll = 0;
    visibleSince = document.visibilityState === "visible" ? performance.now() : null;
    if (document.visibilityState === "visible") sendView();
  });

  addEventListener("pagehide", flushLeave);
  addEventListener("scroll", measureScroll, { passive: true });
  document.addEventListener("click", (e) => trackInteraction(e.target));
  document.addEventListener("auxclick", (e) => {
    if (e.button === 1) trackInteraction(e.target);
  });
})();
