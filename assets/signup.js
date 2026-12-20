/* Habibi Apps email signup. One script for habibiapps.com and minigames.habibiapps.com.
   Put <div data-habibi-signup data-topic="games|growth|studio"></div> where the form goes,
   and load this file with data-site="habibiapps" or data-site="minigames".
   Colours follow --hs-* CSS variables, so each site can theme it. Sends no email itself. */
(() => {
  const ENDPOINT = "https://mjmwfocpswpvqtmuxiqv.supabase.co/functions/v1/email-signup";
  const AR = (document.documentElement.lang || "").slice(0, 2) === "ar";
  const PRIVACY = AR ? "https://habibiapps.com/ar/privacy/#email-updates" : "https://habibiapps.com/privacy/#email-updates";
  // Arabic copy for pages with <html lang="ar">
  const T = AR ? {
    email: "البريد الإلكتروني", button: "اشترك", hp: "اترك هذا الحقل فارغًا", privacy: "إشعار الخصوصية",
    bad: "يرجى التحقق من عنوان بريدك الإلكتروني.", wait: "جارٍ الاشتراك…", done: "شكرًا، أصبحت على القائمة.",
    many: "محاولات كثيرة الآن. يرجى المحاولة بعد ساعة.", err: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    net: "حدث خطأ. يرجى التحقق من اتصالك والمحاولة مرة أخرى.",
  } : {
    email: "Email address", button: "Sign me up", hp: "Leave this empty", privacy: "Privacy notice",
    bad: "Please check your email address.", wait: "Signing you up…", done: "Thanks, you’re on the list.",
    many: "Too many tries just now. Please try again in an hour.", err: "Something went wrong. Please try again.",
    net: "Something went wrong. Please check your connection and try again.",
  };
  const script = document.currentScript;
  const site = (script && script.dataset.site) || (location.hostname.startsWith("minigames") ? "minigames" : "habibiapps");
  const startedAt = Date.now();

  const COPY = AR ? {
    games: { eyebrow: "ابقَ على اطلاع", title: "ألعاب جديدة، <em>أولًا بأول.</em>", body: "رسالة قصيرة عندما نطلق لعبة جديدة أو لعبة مصغّرة." },
    growth: { eyebrow: "ملاحظات من استوديو النمو", title: "ملاحظات ASO، <em>بين حين وآخر.</em>", body: "رسائل قصيرة فيها دروس عن صفحات المتجر ودراسات حالة جديدة من تطبيقاتنا." },
    studio: { eyebrow: "ابقَ على اطلاع", title: "أخبار <em>الاستوديو.</em>", body: "رسالة قصيرة عندما نطلق لعبة أو أداة أو دراسة حالة جديدة." },
  } : {
    games: {
      eyebrow: "Stay in the loop",
      title: "New games, <em>first.</em>",
      body: "Get a short email when we release a new game or mini game.",
    },
    growth: {
      eyebrow: "Notes from the growth studio",
      title: "ASO notes, <em>now and then.</em>",
      body: "Short emails with store-listing lessons and new case studies from our own apps.",
    },
    studio: {
      eyebrow: "Stay in the loop",
      title: "Hear from <em>the studio.</em>",
      body: "A short email when we launch a new game, tool or case study.",
    },
  };
  const CONSENT = AR ? "باشتراكك توافق على تلقي رسائل بريد إلكتروني من حين لآخر من Habibi Apps. يمكنك إلغاء الاشتراك في أي وقت." : "By signing up you agree to get occasional emails from Habibi Apps. Unsubscribe any time.";

  const CSS = `
.hs-signup{--_bg:var(--hs-bg,#eae7dc);--_fg:var(--hs-fg,#202c35);--_muted:var(--hs-muted,#626964);--_accent:var(--hs-accent,#c44c34);--_line:var(--hs-line,#d8dad0);--_field:var(--hs-field,#fff);--_btn:var(--hs-button,#202c35);--_btnfg:var(--hs-button-fg,#f5f3ec);
  background:var(--_bg);color:var(--_fg);border-radius:10px;padding:clamp(26px,4vw,48px);margin-block:clamp(40px,6vw,80px);
  display:grid;grid-template-columns:1fr minmax(0,1fr);gap:clamp(22px,4vw,60px);align-items:center;font-family:inherit;box-sizing:border-box}
.hs-signup *{box-sizing:border-box}
.hs-signup .hs-eyebrow{margin:0 0 12px;text-transform:uppercase;font-size:11px;font-weight:600;letter-spacing:.13em;color:var(--_fg)}
.hs-signup .hs-title{margin:0 0 12px;font-size:clamp(30px,3.4vw,46px);font-weight:600;line-height:1.05;letter-spacing:-.05em;color:var(--_fg)}
.hs-signup .hs-title em{font-family:var(--ar-serif,Georgia),Georgia,'Times New Roman',serif;font-weight:400;color:var(--_accent)}
.hs-signup .hs-body{margin:0;font-size:15px;line-height:1.6;color:var(--_muted);max-width:440px}
.hs-signup form{margin:0}
.hs-signup .hs-row{display:flex;gap:10px}
.hs-signup input[type=email]{flex:1;min-width:0;height:52px;padding:0 16px;border:1px solid var(--_line);border-radius:6px;background:var(--_field);color:#202c35;font:inherit;font-size:16px}
.hs-signup input[type=email]:focus-visible,.hs-signup button:focus-visible,.hs-signup a:focus-visible{outline:3px solid var(--_accent);outline-offset:3px}
.hs-signup button{height:52px;padding:0 22px;border:0;border-radius:6px;background:var(--_btn);color:var(--_btnfg);font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .2s}
.hs-signup button:hover{background:var(--_accent)}
.hs-signup button[disabled]{opacity:.6;cursor:wait}
.hs-signup .hs-consent{margin:12px 0 0;font-size:12px;line-height:1.5;color:var(--_muted)}
.hs-signup .hs-consent a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.hs-signup .hs-status{margin:10px 0 0;font-size:14px;font-weight:600;min-height:1.4em;color:var(--_fg)}
.hs-signup .hs-status[data-tone=error]{color:var(--_accent)}
.hs-signup .hs-done{font-size:18px;font-weight:600;color:var(--_fg);margin:0}
.hs-signup .hs-hp{position:absolute!important;left:0!important;top:0!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none}
.hs-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:760px){.hs-signup{grid-template-columns:1fr}}
@media(max-width:420px){.hs-signup .hs-row{flex-direction:column}.hs-signup button{width:100%}}`;

  function addStyles() {
    if (document.getElementById("hs-signup-css")) return;
    const style = document.createElement("style");
    style.id = "hs-signup-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  let count = 0;
  function render(slot) {
    if (slot.dataset.hsReady) return;
    slot.dataset.hsReady = "1";
    const topic = COPY[slot.dataset.topic] ? slot.dataset.topic : "studio";
    // A page can reword the box (data-eyebrow, data-title, data-body) and keep the same topic.
    const copy = Object.assign({}, COPY[topic]);
    if (slot.dataset.eyebrow) copy.eyebrow = slot.dataset.eyebrow;
    if (slot.dataset.title) copy.title = slot.dataset.title;
    if (slot.dataset.body) copy.body = slot.dataset.body;
    const id = `hs-email-${++count}`;
    const section = document.createElement("section");
    section.className = "hs-signup";
    section.setAttribute("aria-labelledby", `${id}-title`);
    section.innerHTML = `
      <div>
        <p class="hs-eyebrow">${copy.eyebrow}</p>
        <h2 class="hs-title" id="${id}-title">${copy.title}</h2>
        <p class="hs-body">${copy.body}</p>
      </div>
      <div class="hs-side">
        <form novalidate>
          <div class="hs-row">
            <label class="hs-sr" for="${id}">${T.email}</label>
            <input id="${id}" type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required maxlength="254" dir="ltr">
            <button type="submit">${T.button}</button>
          </div>
          <div class="hs-hp" aria-hidden="true"><label>${T.hp}<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
          <p class="hs-consent">${CONSENT} <a href="${PRIVACY}">${T.privacy}</a>.</p>
          <p class="hs-status" role="status" aria-live="polite"></p>
        </form>
      </div>`;
    slot.replaceChildren(section);

    const form = section.querySelector("form");
    const input = form.querySelector("input[type=email]");
    const button = form.querySelector("button");
    const status = form.querySelector(".hs-status");
    const say = (text, tone) => { status.textContent = text; status.dataset.tone = tone || ""; };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = input.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) {
        say(T.bad, "error");
        input.focus();
        return;
      }
      button.disabled = true;
      say(T.wait);
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email,
            site,
            topic,
            page: location.pathname,
            consent: CONSENT,
            website: form.website.value,
            elapsed: Date.now() - startedAt,
          }),
        });
        if (res.ok) {
          section.querySelector(".hs-side").innerHTML = `<p class="hs-done" role="status">${T.done}</p>`;
          return;
        }
        if (res.status === 429) say(T.many, "error");
        else if (res.status === 400) say(T.bad, "error");
        else say(T.err, "error");
      } catch {
        say(T.net, "error");
      }
      button.disabled = false;
    });
  }

  function start() {
    const slots = document.querySelectorAll("[data-habibi-signup]");
    if (!slots.length) return;
    addStyles();
    slots.forEach(render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
