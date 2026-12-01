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
