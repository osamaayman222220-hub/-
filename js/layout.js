// ============================================================================
// CARAK – كارك | Shared Storefront Header, Footer, Locale & Cart Helpers
// ============================================================================

(function () {
  function getLocale() {
    return localStorage.getItem("carak_locale") || "ar";
  }

  function applyLocale(locale) {
    localStorage.setItem("carak_locale", locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }

  function getLocalCart() {
    try {
      return JSON.parse(localStorage.getItem("carak_cart") || "[]");
    } catch {
      return [];
    }
  }

  function setLocalCart(items) {
    localStorage.setItem("carak_cart", JSON.stringify(items));
    updateHeaderBadges();
  }

  function getActiveCar() {
    try {
      return JSON.parse(localStorage.getItem("carak_active_car") || "null");
    } catch {
      return null;
    }
  }

  function updateHeaderBadges() {
    const cart = getLocalCart();
    const count = cart.reduce((s, i) => s + Number(i.quantity || 0), 0);
    const badge = document.getElementById("header-cart-count");
    if (badge) badge.textContent = String(count);

    const activeCar = getActiveCar();
    const carLabel = document.getElementById("header-car-label");
    if (carLabel) {
      const tr = window.CARAK_I18N[getLocale()];
      carLabel.textContent = activeCar ? `${activeCar.label || tr.myCar} (${activeCar.year})` : tr.selectCar;
    }
  }

  async function renderLayout() {
    const locale = getLocale();
    applyLocale(locale);
    const tr = window.CARAK_I18N[locale];
    const isAdminPage = window.location.pathname.includes("/admin/");
    const prefix = isAdminPage ? "../" : "";

    const user = await window.getCurrentUser();
    const settings = await window.getSiteSettings();
    const phone = settings?.phone || "+20 100 000 0000";
    const email = settings?.email || "support@carak.eg";
    const address = locale === "ar" ? (settings?.address_ar || "القاهرة، مصر") : (settings?.address_en || "Cairo, Egypt");
    const policy =
      locale === "ar"
        ? settings?.return_policy_ar || "يمكنك استبدال أو استرجاع قطع الغيار خلال 14 يوماً من تاريخ الاستلام."
        : settings?.return_policy_en || "Parts can be returned within 14 days in original condition.";

    const headerEl = document.getElementById("site-header");
    if (headerEl) {
      headerEl.className = "site-header";
      headerEl.innerHTML = `
        <div class="top-bar">
          <div class="container top-bar-inner">
            <div><span dir="ltr">${window.escHtml(phone)}</span> • ${locale === "ar" ? "شحن لجميع محافظات مصر" : "Delivery across Egypt"}</div>
            <div class="top-bar-actions">
              <a href="${prefix}account.html#cars" class="my-car-pill">🚗 <span id="header-car-label">${tr.selectCar}</span></a>
              <button type="button" id="toggle-lang-btn" class="lang-btn">${locale === "ar" ? "EN" : "عربي"}</button>
            </div>
          </div>
        </div>
        <div class="container main-header">
          <button type="button" id="mobile-menu-btn" class="mobile-menu-btn" aria-label="Menu">☰</button>
          <a href="${prefix}index.html" class="logo">
            <div class="logo-mark">C</div>
            <div>
              <div class="logo-text">CARAK <span>– كارك</span></div>
              <div class="logo-sub">${locale === "ar" ? "قطع غيار وخدمات السيارات" : "Auto Parts & Services"}</div>
            </div>
          </a>
          <form id="header-search-form" class="header-search">
            <input type="text" id="header-search-input" placeholder="${tr.searchPlaceholder}">
            <button type="submit">${tr.searchBtn}</button>
          </form>
          <div class="header-actions">
            <a href="${prefix}${user ? "account.html" : "login.html"}" class="icon-pill">👤 <span>${user ? tr.account : tr.login}</span></a>
            ${user ? `<a href="${prefix}favorites.html" class="icon-pill">❤️ <span>${locale === "ar" ? "المفضلة" : "Wishlist"}</span></a>` : ""}
            <a href="${prefix}cart.html" class="icon-pill cart-pill">🛒 <span>${tr.cart}</span> <span id="header-cart-count" class="badge">0</span></a>
          </div>
        </div>
        <nav id="main-nav" class="main-nav">
          <div class="container main-nav-inner">
            <div class="nav-links">
              <a href="${prefix}index.html">${tr.home}</a>
              <a href="${prefix}products.html">${tr.products}</a>
              <a href="${prefix}categories.html">${tr.categories}</a>
              <a href="${prefix}products.html?deals=true" style="color:#fbbf24;">${tr.offers}</a>
              <a href="${prefix}services.html">${tr.services}</a>
              <a href="${prefix}orders.html">${tr.orders}</a>
              <a href="${prefix}contact.html">${tr.contact}</a>
              ${user ? `<a href="${prefix}favorites.html">${locale === "ar" ? "المفضلة" : "Wishlist"}</a>` : ""}
            </div>
            <a href="${prefix}admin/dashboard.html" style="font-size:12px;color:#cbd5e1;">⚙️ ${tr.admin}</a>
          </div>
        </nav>
      `;

      document.getElementById("toggle-lang-btn")?.addEventListener("click", () => {
        applyLocale(getLocale() === "ar" ? "en" : "ar");
        window.location.reload();
      });

      document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
        document.getElementById("main-nav")?.classList.toggle("open");
      });

      document.getElementById("header-search-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = document.getElementById("header-search-input").value.trim();
        window.location.href = `${prefix}products.html${q ? `?q=${encodeURIComponent(q)}` : ""}`;
      });
    }

    const footerEl = document.getElementById("site-footer");
    if (footerEl) {
      footerEl.className = "site-footer";
      footerEl.innerHTML = `
        <div class="footer-trust">
          <div class="container footer-trust-grid">
            <div><strong>🛡️ ${locale === "ar" ? "قطع غيار أصلية ومضمونة" : "100% Genuine Parts"}</strong><div style="font-size:12px;color:#94a3b8;">${locale === "ar" ? "ضمان حقيقي واستبدال خلال 14 يوم" : "14-day return policy"}</div></div>
            <div><strong>🚚 ${locale === "ar" ? "شحن سريع لجميع المحافظات" : "Nationwide Delivery"}</strong><div style="font-size:12px;color:#94a3b8;">${locale === "ar" ? "القاهرة، الجيزة، الإسكندرية وكافة المحافظات" : "All Egypt Governorates"}</div></div>
            <div><strong>💳 ${locale === "ar" ? "طرق دفع مرنة" : "Flexible Payments"}</strong><div style="font-size:12px;color:#94a3b8;">${locale === "ar" ? "عند الاستلام • Vodafone Cash • InstaPay" : "COD • Vodafone Cash • InstaPay"}</div></div>
          </div>
        </div>
        <div class="container footer-main">
          <div>
            <div class="logo-text" style="color:#fff;margin-bottom:8px;">CARAK <span>– كارك</span></div>
            <p style="font-size:13px;color:#94a3b8;">${tr.tagline}</p>
          </div>
          <div>
            <h4 style="color:#fff;margin-top:0;">${locale === "ar" ? "روابط سريعة" : "Quick Links"}</h4>
            <div style="display:flex;flex-direction:column;gap:6px;font-size:13px;">
              <a href="${prefix}products.html">${tr.products}</a>
              <a href="${prefix}categories.html">${tr.categories}</a>
              <a href="${prefix}services.html">${tr.services}</a>
              <a href="${prefix}account.html">${tr.account}</a>
              <a href="${prefix}contact.html">${tr.contact}</a>
            </div>
          </div>
          <div>
            <h4 style="color:#fff;margin-top:0;">${locale === "ar" ? "سياسة الاستبدال" : "Return Policy"}</h4>
            <p style="font-size:12px;color:#94a3b8;">${window.escHtml(policy)}</p>
          </div>
          <div>
            <h4 style="color:#fff;margin-top:0;">${locale === "ar" ? "تواصل معنا" : "Contact"}</h4>
            <div style="font-size:13px;display:flex;flex-direction:column;gap:6px;">
              <span dir="ltr">📞 ${window.escHtml(phone)}</span>
              <span>✉️ ${window.escHtml(email)}</span>
              <span>📍 ${window.escHtml(address)}</span>
            </div>
          </div>
        </div>
        <div class="footer-bottom">© ${new Date().getFullYear()} CARAK – كارك. ${locale === "ar" ? "جميع الحقوق محفوظة." : "All rights reserved."}</div>
      `;
    }

    // Floating social/contact launcher shared across storefront pages
    if (!document.getElementById("carak-contact-widget")) {
      const widget = document.createElement("div");
      widget.id = "carak-contact-widget";
      widget.className = "carak-contact-widget";
      widget.innerHTML = `
        <div class="carak-contact-links" id="carak-contact-links" hidden>
          <a class="carak-social-link carak-whatsapp" href="#" aria-label="WhatsApp" title="WhatsApp" data-contact-placeholder="whatsapp">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 2 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 23.5 11a11.7 11.7 0 0 0-3-7.5ZM12 21a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.5.9.9-3.4-.2-.4A9.8 9.8 0 1 1 12 21Zm5.4-7.3c-.3-.2-1.7-.9-2-.9s-.5-.2-.7.2-.8.9-1 1.1-.4.2-.7.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.2-.7l.5-.6.2-.5-.1-.5-.9-2c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.3 1 2.7 1.2 2.9a11 11 0 0 0 4.2 4c.6.3 1.1.5 1.5.6.6.2 1.2.2 1.7.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.1-1.4-.1-.1-.3-.2-.6-.4Z"/></svg>
          </a>
          <a class="carak-social-link carak-facebook" href="#" aria-label="Facebook" title="Facebook" data-contact-placeholder="facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.6V13h2.7v8h3.2Z"/></svg>
          </a>
          <a class="carak-social-link carak-instagram" href="#" aria-label="Instagram" title="Instagram" data-contact-placeholder="instagram">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"/></svg>
          </a>
        </div>
        <button type="button" class="carak-contact-toggle" id="carak-contact-toggle" aria-label="${locale === "ar" ? "اتصل بنا" : "Contact us"}" aria-expanded="false" aria-controls="carak-contact-links">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11 11 0 0 0 3.4.5 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17.8 17.8 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .5 3.4 1 1 0 0 1-.2 1l-2.2 2.4Z"/></svg>
          <span>${locale === "ar" ? "اتصل بنا" : "Contact"}</span>
        </button>
      `;
      document.body.appendChild(widget);
      const toggle = widget.querySelector("#carak-contact-toggle");
      const links = widget.querySelector("#carak-contact-links");
      toggle.addEventListener("click", () => {
        const opening = links.hidden;
        links.hidden = !opening;
        toggle.setAttribute("aria-expanded", String(opening));
        widget.classList.toggle("is-open", opening);
      });
      widget.querySelectorAll("[data-contact-placeholder]").forEach(link => {
        link.addEventListener("click", event => event.preventDefault());
      });
    }

    updateHeaderBadges();
  }

  window.carakLayout = {
    getLocale,
    getLocalCart,
    setLocalCart,
    getActiveCar,
    updateHeaderBadges,
    renderLayout,
  };

  document.addEventListener("DOMContentLoaded", renderLayout);
})();
