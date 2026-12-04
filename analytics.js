// Cookieless first-party analytics beacons to /_e.
// Progressive enhancement only: the page works without this script.
// Active on shogen.sh, or locally with ?beacon=1 (?beacon=0 to disable).
(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  const ENDPOINT = "/_e";
  const host = location.hostname;
  const enabled =
    host === "shogen.sh" ||
    (() => {
      try {
        const flag = new URLSearchParams(location.search).get("beacon");
        if (flag === "1") sessionStorage.setItem("beacon", "1");
        else if (flag === "0") sessionStorage.removeItem("beacon");
        return sessionStorage.getItem("beacon") === "1";
      } catch {
        return false;
      }
    })();

  if (!enabled) return;

  const makePv = () =>
    (typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36)
    ).slice(0, 12);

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

  const trackOutbound = (target) => {
    if (!(target instanceof Element)) return;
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
  document.addEventListener("click", (e) => trackOutbound(e.target));
  document.addEventListener("auxclick", (e) => {
    if (e.button === 1) trackOutbound(e.target);
  });
})();
