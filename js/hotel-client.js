/*
 * Connects the static hotel website to the Python API (hotel-api).
 *  1. Offers are loaded from GET /api/hotels/{hotel}/offers
 *  2. "Sprawdź dostępność" calls GET /api/hotels/{hotel}/availability
 *  3. E-mail buttons open a contact form that sends POST /api/hotels/{hotel}/inquiries
 * If the API is not reachable, the site keeps working with its built-in data.
 */
(() => {
  "use strict";

  const script = document.currentScript;
  const HOTEL = script.dataset.hotel;            // "buczynski" | "park-hotel"
  const OFFICIAL = script.dataset.site;          // official website of the hotel
  const API = (window.HOTEL_API_URL || "").replace(/\/$/, "");
  const site = window.HotelSite;                 // exposed by the main page script
  if (!API || !site) return;

  const isPl = () => (site.getLang ? site.getLang() : "pl") === "pl";
  const T = (pl, en) => (isPl() ? pl : en);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = n => new Intl.NumberFormat("pl-PL").format(n) + " zł";
  // Polish plural: 1 noc, 2-4 noce, 5+ nocy (but 12-14 nocy, 22-24 noce)
  const nightsWord = n => {
    if (!isPl()) return n === 1 ? "night" : "nights";
    if (n === 1) return "noc";
    return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "noce" : "nocy";
  };

  async function getJson(path, options = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000); // free hosting can be slow to wake up
    try {
      const res = await fetch(API + path, { ...options, signal: ctrl.signal });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw Object.assign(new Error(body?.detail || res.statusText), { status: res.status, body });
      return body;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---------- 1. offers from the API ---------- */

  // The page uses short keys (t, c, m, v...). The API uses readable names.
  const UNIT = { person_stay: "stay", person_night: "ppn", voucher: "pc", on_request: "ask" };
  const toSiteOffer = o => ({
    t: o.title,
    c: o.category,
    m: o.meal_plan || "",
    img: o.image_url.split("/").pop(),
    u: UNIT[o.price_unit] || "stay",
    hot: o.badge || undefined,
    d: o.description,
    inc: o.includes,
    note: o.note || undefined,
    nr: o.non_refundable || undefined,
    v: o.variants.map(v => ({ n: v.nights, min: v.min_nights || undefined, p: v.price, id: v.external_id })),
  });

  async function loadOffers() {
    try {
      const offers = await getJson(`/api/hotels/${HOTEL}/offers`);
      if (!offers.length) return;
      const mapped = offers.map(toSiteOffer);
      mapped.forEach((o, i) => { o.i = i; o.sel = 0; });
      site.OFFERS.splice(0, site.OFFERS.length, ...mapped); // same array, new content
      site.renderOffers();
      document.documentElement.dataset.api = "on";
    } catch (e) {
      console.info("Hotel API not available, using built-in offers.", e.message);
    }
  }

  /* ---------- shared dialog ---------- */

  const style = document.createElement("style");
  style.textContent = `
    .api-dlg{border:0;border-radius:16px;padding:0;width:min(520px,calc(100% - 32px));max-height:calc(100% - 32px);
      color:#1b1b1f;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.35);font:15px/1.45 system-ui,"Segoe UI",Arial,sans-serif}
    .api-dlg::backdrop{background:rgba(10,10,15,.55)}
    .api-dlg .in{padding:22px 22px 18px}
    .api-dlg h3{margin:0 0 4px;font-size:21px}
    .api-dlg .sub{margin:0 0 14px;color:#666;font-size:13.5px}
    .api-dlg .x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:24px;cursor:pointer;color:#555}
    .api-dlg label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}
    .api-dlg input,.api-dlg select,.api-dlg textarea{width:100%;font:inherit;padding:9px 11px;border:1px solid #d5d5dc;border-radius:9px}
    .api-dlg textarea{min-height:96px;resize:vertical}
    .api-dlg .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .api-dlg .go{margin-top:16px;width:100%;padding:11px;border:0;border-radius:10px;background:#1b1b1f;color:#fff;font:600 15px system-ui;cursor:pointer}
    .api-dlg .go[disabled]{opacity:.6}
    .api-dlg .msg{margin-top:10px;font-size:14px}
    .api-dlg .msg.err{color:#b42318}.api-dlg .msg.ok{color:#067647}
    .api-dlg ul{list-style:none;margin:0;padding:0}
    .api-dlg li{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid #eee}
    .api-dlg li small{display:block;color:#666}
    .api-dlg li b{white-space:nowrap}
    .api-dlg .demo{margin-top:12px;font-size:12px;color:#777}
    .api-dlg .hp{position:absolute;left:-9999px}`;
  document.head.appendChild(style);

  function dialog(html) {
    const d = document.createElement("dialog");
    d.className = "api-dlg";
    d.innerHTML = `<button class="x" type="button" aria-label="Close">&times;</button><div class="in">${html}</div>`;
    d.querySelector(".x").addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d) d.close(); }); // click on the backdrop
    d.addEventListener("close", () => d.remove());
    document.body.appendChild(d);
    d.showModal();
    return d;
  }

  /* ---------- 2. availability ---------- */

  async function checkAvailability() {
    const checkIn = site.dIn.value, checkOut = site.dOut.value;
    const d = dialog(`<h3>${T("Dostępne pokoje", "Available rooms")}</h3>
      <p class="sub">${checkIn} → ${checkOut}</p>
      <label>${T("Liczba gości", "Guests")}<select id="apiGuests">${[1, 2, 3, 4].map(n => `<option ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <div id="apiRooms" class="msg">${T("Sprawdzam…", "Checking…")}</div>
      <p class="demo">${T("Dostępność demonstracyjna (projekt portfolio). Prawdziwa rezerwacja:", "Demo availability (portfolio project). Real booking:")}
        <a href="${OFFICIAL}" target="_blank" rel="noopener">${OFFICIAL.replace(/^https?:\/\/(www\.)?/, "")}</a></p>`);

    const box = d.querySelector("#apiRooms");
    const run = async () => {
      box.className = "msg";
      box.textContent = T("Sprawdzam…", "Checking…");
      const q = new URLSearchParams({ check_in: checkIn, check_out: checkOut, guests: d.querySelector("#apiGuests").value });
      try {
        const r = await getJson(`/api/hotels/${HOTEL}/availability?${q}`);
        if (!r.rooms.length) {
          box.textContent = T("Brak wolnych pokoi w tym terminie.", "No rooms available for these dates.");
          return;
        }
        box.innerHTML = `<p class="sub">${r.nights} ${nightsWord(r.nights)} ·${r.guests} ${T("os.", "guests")}</p><ul>${r.rooms.map(room => `
          <li><span>${esc(room.name)}<small>${T("zostało", "left")}: ${room.rooms_left} · ${money(room.price_per_night)} ${room.price_unit === "person_night" ? T("/ os. / noc", "/ person / night") : T("/ noc", "/ night")}</small></span>
          <b>${money(room.total_price)}</b></li>`).join("")}</ul>`;
      } catch (e) {
        box.className = "msg err";
        box.textContent = e.status === 422 ? e.message : T("Serwer jest niedostępny. Spróbuj za chwilę.", "Server is not available. Try again in a moment.");
      }
    };
    d.querySelector("#apiGuests").addEventListener("change", run);
    run();
  }

  // Capture phase on document runs BEFORE the page's own submit handler,
  // so we can replace it.
  document.addEventListener("submit", e => {
    if (e.target.id !== "bookForm") return;
    e.preventDefault();
    e.stopPropagation();
    checkAvailability();
  }, true);

  /* ---------- 3. contact form ---------- */

  function topicFor(href) {
    if (/spa@/i.test(href)) return "spa";
    if (/marketing@|wydarzenie|event/i.test(href)) return "event";
    if (/voucher/i.test(href)) return "voucher";
    return "stay";
  }

  function openInquiry(topic) {
    const topics = { stay: T("Pobyt", "Stay"), spa: "SPA", event: T("Wydarzenie firmowe", "Company event"), voucher: "Voucher", other: T("Inne", "Other") };
    const d = dialog(`<h3>${T("Napisz do nas", "Contact us")}</h3>
      <p class="sub">${T("Odpowiemy najszybciej, jak to możliwe.", "We will reply as soon as possible.")}</p>
      <form novalidate>
        <label>${T("Temat", "Topic")}<select name="topic">${Object.entries(topics).map(([k, v]) => `<option value="${k}" ${k === topic ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <div class="row">
          <label>${T("Imię i nazwisko", "Name")}<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>
          <label>E-mail<input name="email" type="email" required autocomplete="email"></label>
        </div>
        <div class="row">
          <label>${T("Przyjazd", "Arrival")}<input name="check_in" type="date"></label>
          <label>${T("Wyjazd", "Departure")}<input name="check_out" type="date"></label>
        </div>
        <label>${T("Wiadomość", "Message")}<textarea name="message" required minlength="10" maxlength="2000"></textarea></label>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="go">${T("Wyślij", "Send")}</button>
        <div class="msg" role="status"></div>
      </form>
      <p class="demo">${T("Formularz demonstracyjny (projekt portfolio) – wiadomość nie trafia do hotelu.", "Demo form (portfolio project) – the message is not sent to the hotel.")}</p>`);

    const form = d.querySelector("form"), msg = d.querySelector(".msg"), btn = d.querySelector(".go");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form));
      for (const k of ["check_in", "check_out", "website"]) if (!data[k]) delete data[k];
      btn.disabled = true;
      msg.className = "msg";
      msg.textContent = T("Wysyłanie…", "Sending…");
      try {
        await getJson(`/api/hotels/${HOTEL}/inquiries`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        msg.className = "msg ok";
        msg.textContent = T("Dziękujemy! Wiadomość została zapisana.", "Thank you! Your message has been saved.");
        form.querySelectorAll("input,select,textarea,button").forEach(el => (el.disabled = true));
      } catch (err) {
        btn.disabled = false;
        msg.className = "msg err";
        // FastAPI returns validation errors as a list in "detail"
        const detail = Array.isArray(err.body?.detail) ? err.body.detail.map(x => x.msg).join("; ") : null;
        msg.textContent = detail || T("Nie udało się wysłać. Spróbuj ponownie.", "Could not send. Please try again.");
      }
    });
  }

  if (window.HOTEL_DEMO_FORM) {
    document.addEventListener("click", e => {
      const a = e.target.closest('a.btn[href^="mailto:"]');
      if (!a) return;
      e.preventDefault();
      openInquiry(topicFor(a.href));
    });
  }

  loadOffers();
})();
