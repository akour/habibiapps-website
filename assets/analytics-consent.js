(() => {
  const measurementId = "G-WPJDCWYN5E";
  const consentKey = "habibiapps.analyticsConsent";
  const cookieName = "hb-analytics";
  const appNames = {
    "com.oneapps.voidstack": "void_stack",
    "com.oneapps.habibirun": "habibi_run",
  };
  const arabic = (document.documentElement.lang || "").slice(0, 2) === "ar";
  const T = arabic ? {
    title: "خيارات الخصوصية", read: "اقرأ إشعار الخصوصية", link: "https://habibiapps.com/ar/privacy/", allow: "السماح بالتحليلات", deny: "رفض",
    body: "اسمح لـ Google Analytics بقياس زيارات الصفحات والنقرات على روابط Google Play والبريد الإلكتروني. يمكنك تغيير اختيارك في أي وقت.",
  } : {
    title: "Your privacy choices", read: "Read our privacy notice", link: "https://habibiapps.com/privacy/", allow: "Allow analytics", deny: "Reject",
    body: "Allow Google Analytics to measure page visits and clicks to our Google Play and email links. You can change your choice at any time.",
  };
  let analyticsLoaded = false;
  let banner;

  function onHabibi() {
    return /(^|\.)habibiapps\.com$/.test(location.hostname);
  }

  function cookieChoice() {
    const match = document.cookie.match(/(?:^|;\s*)hb-analytics=(granted|denied)/);
    return match ? match[1] : null;
  }

  function saveChoice(value) {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    const domain = onHabibi() ? "; domain=.habibiapps.com" : "";
    document.cookie = `${cookieName}=${value}; path=/; max-age=31536000; SameSite=Lax${secure}${domain}`;
    try {
      window.localStorage.setItem(consentKey, value);
    } catch {
      // Cookie storage is enough when localStorage is blocked.
    }
  }

  function storedChoice() {
    const fromCookie = cookieChoice();
    if (fromCookie) return fromCookie;
    try {
      const fromStore = window.localStorage.getItem(consentKey);
      if (fromStore === "granted" || fromStore === "denied") {
        saveChoice(fromStore);
        return fromStore;
      }
    } catch {
      return null;
    }
    return null;
  }

  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window[`ga-disable-${measurementId}`] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("consent", "default", { analytics_storage: "granted" });
    window.gtag("config", measurementId, {
      page_location: `${window.location.origin}${window.location.pathname}`,
      page_title: document.title,
      cookie_domain: onHabibi() ? "habibiapps.com" : "auto",
      cookie_flags: location.protocol === "https:" ? "SameSite=Lax;Secure" : "SameSite=Lax",
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function showBanner() {
    if (!banner) {
      banner = document.createElement("section");
      banner.className = "analytics-consent";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-labelledby", "analytics-consent-title");
      banner.innerHTML = `
        <div class="analytics-consent__copy">
          <h2 id="analytics-consent-title">${T.title}</h2>
          <p>${T.body}</p>
          <a href="${T.link}">${T.read}</a>
        </div>
        <div class="analytics-consent__actions">
          <button type="button" data-analytics-choice="allow">${T.allow}</button>
          <button type="button" data-analytics-choice="deny">${T.deny}</button>
        </div>`;
      document.body.appendChild(banner);
      banner.addEventListener("click", (event) => {
        const choice = event.target.closest("button[data-analytics-choice]");
        if (!choice) return;
        const allowed = choice.dataset.analyticsChoice === "allow";
        saveChoice(allowed ? "granted" : "denied");
        if (allowed) {
          loadAnalytics();
        } else {
          window[`ga-disable-${measurementId}`] = true;
          if (window.gtag) {
            window.gtag("consent", "update", { analytics_storage: "denied" });
          }
        }
        hideBanner();
      });
    }
    banner.hidden = false;
  }

  document.addEventListener("click", (event) => {
    if (storedChoice() !== "granted" || typeof window.gtag !== "function") return;
    const link = event.target.closest("a[href]");
    if (!link) return;

    let destination;
    try {
      destination = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (destination.hostname === "play.google.com" && destination.pathname === "/store/apps/details") {
      const appId = destination.searchParams.get("id");
      const appName = Object.hasOwn(appNames, appId) ? appNames[appId] : null;
      if (appName) window.gtag("event", "play_store_click", { app_name: appName });
      return;
    }

    if (destination.protocol === "mailto:") {
      window.gtag("event", "contact_email_click", { contact_method: "email" });
    }
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-privacy-settings]")) {
      event.preventDefault();
      showBanner();
    }
  });

  const choice = storedChoice();
  if (choice === "granted") loadAnalytics();
  if (!choice || window.location.hash === "#privacy-settings") showBanner();
})();
