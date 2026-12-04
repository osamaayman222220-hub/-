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


  const CARAK_TRANSLATIONS = {
  "أقسام قطع الغيار": "Spare parts categories",
  "اختر القسم المناسب لسيارتك": "Choose the right category for your car",
  "قطع الغيار": "Spare Parts",
  "كل الأقسام في مكان واحد، افتح القائمة واختر ما تحتاجه.": "All categories in one place. Open the list and choose what you need.",
  "اضغط هنا لعرض الأقسام الـ15": "Tap to view all 15 categories",
  "عرض الأقسام": "View categories",
  "كل الأقسام": "All Categories",
  "اضغط لعرض الأقسام أو إخفائها": "Tap to show or hide categories",
  "الأقسام": "Categories",
  "عرض الكل": "View all",
  "الرئيسية": "Home",
  "المتجر": "Shop",
  "العروض": "Offers",
  "خدمات السيارات": "Car Services",
  "طلباتي": "My Orders",
  "اتصل بنا": "Contact Us",
  "لوحة الإدارة": "Admin Panel",
  "اختر سيارتك": "Choose your car",
  "سيارتي": "My Car",
  "تسجيل الدخول": "Sign in",
  "إنشاء حساب": "Create account",
  "حسابي": "My Account",
  "المفضلة": "Favorites",
  "السلة": "Cart",
  "بحث": "Search",
  "ابحث باسم القطعة، رقم القطعة (Part Number)، ماركة السيارة أو الموديل...": "Search by part name, part number, car make or model...",
  "اسم قطعة الغيار (مثال: تيل فرامل)": "Part name (e.g. brake pads)",
  "رقم القطعة (Part Number)": "Part number",
  "ماركة السيارة": "Car make",
  "موديل السيارة": "Car model",
  "الشركة المصنعة": "Manufacturer",
  "ابحث بالسيارة، رقم القطعة، أو الشركة المصنعة لعرض القطع المتوافقة": "Search by car, part number or manufacturer to find compatible parts",
  "البحث الذكي عن قطع الغيار": "Smart spare parts search",
  "حفظ سيارتي": "Save my car",
  "ابحث عن القطع المتوافقة": "Find compatible parts",
  "قطع غيار موثوقة، وخدمات صيانة وتركيب باحترافية": "Reliable spare parts, maintenance and professional installation",
  "في جميع أنحاء مصر مع ضمان حقيقي": "Across Egypt with a clear warranty",
  "تصفح قطع الغيار": "Browse spare parts",
  "اكتشف خدماتنا": "Explore services",
  "الأول في مصر لقطع الغيار": "Your destination for spare parts",
  "قطعة غيار": "Spare parts",
  "ماركة سيارة": "Car makes",
  
  
  
  "ضمان حقيقي واستبدال": "Warranty and replacement",
  "شحن سريع لكل مصر": "Fast delivery across Egypt",
  "تركيب احترافي": "Professional installation",
  "دفع مرن": "Flexible payment",
  "عند الاستلام": "Cash on delivery",
  "🔥 العروض والخصومات": "🔥 Offers and discounts",
  "عروض محدودة المدة على أفضل قطع الغيار": "Limited-time offers on selected parts",
  "تنتهي العروض خلال:": "Offers end in:",
  "ساعة": "Hours",
  "دقيقة": "Minutes",
  "ثانية": "Seconds",
  "⭐ الأكثر مبيعاً": "⭐ Best sellers",
  "منتجات مختارة لسيارتك": "Selected products for your car",
  "✨ أحدث قطع الغيار": "✨ New arrivals",
  "وصل حديثاً إلى مستودعاتنا": "Recently added",
  "🏆 القطع المميزة": "🏆 Featured parts",
  "اختيار خبرائنا لأفضل القطع جودةً وسعراً": "Selected for quality and value",
  "🚗 اختر سيارتك وشوف القطع المتوافقة": "🚗 Choose your car to find matching parts",
  "حدد ماركة وموديل وسنة سيارتك وسنعرض لك القطع التي تناسبها فقط – بدون بحث مضيّع للوقت.": "Choose your car make, model and year to see matching parts.",
  "تحديد سيارتي الآن": "Set my car now",
  "🔧 خدمات السيارات الاحترافية": "🔧 Professional car services",
  "فنيون معتمدون · مواعيد مرنة · أسعار شفافة": "Qualified technicians · Flexible times · Clear prices",
  "عرض كل الخدمات ←": "View all services ←",
  "الصيانة الدورية": "Regular maintenance",
  "فحص شامل + تغيير الزيت + الفلاتر": "Full check + oil and filter change",
  "تغيير زيت المحرك": "Engine oil change",
  "تغيير الزيت مع فلتر الزيت والفحص": "Oil and filter change with inspection",
  "فحص كمبيوتر السيارة": "Computer diagnostics",
  "تشخيص الأعطال الكهربائية والإلكترونية": "Electrical and electronic fault diagnosis",
  "صيانة الفرامل": "Brake service",
  "فحص وتبديل تيالي وأقراص الفرامل": "Brake pad and disc inspection and replacement",
  "صيانة التكييف": "Air conditioning service",
  "شحن فريون + فحص الكمبروسر والمكثف": "AC gas refill + compressor and condenser check",
  "تركيب قطع الغيار": "Spare parts installation",
  "احجز الآن": "Book now",
  "لماذا CARAK – كارك؟": "Why CARAK?",
  "أسعار تنافسية": "Competitive prices",
  "قطع غيار مضمونة": "Guaranteed spare parts",
  "بحث ذكي بالسيارة": "Smart car-based search",
  "كل ما تحتاجه": "Everything you need",
  "لسيارتك": "For your car",
  "في مكان واحد": "in one place",
  "تنبيه الإعداد:": "Setup notice:",
  "قاعدة البيانات Supabase غير مربوطة بعد. أضف بيانات المشروع في": "Supabase is not connected yet. Add project settings in",
  "عرض الكل ←": "View all ←"
};
  function translateSubtree(root = document.body) {
    if (getLocale() !== "en" || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const raw = node.nodeValue;
      const key = raw.trim();
      if (CARAK_TRANSLATIONS[key]) node.nodeValue = raw.replace(key, CARAK_TRANSLATIONS[key]);
    });
    if (root.querySelectorAll) {
      root.querySelectorAll("[placeholder]").forEach(el => {
        const value = el.getAttribute("placeholder");
        if (CARAK_TRANSLATIONS[value]) el.setAttribute("placeholder", CARAK_TRANSLATIONS[value]);
      });
      root.querySelectorAll("[aria-label], [title]").forEach(el => {
        ["aria-label","title"].forEach(attr => {
          const value = el.getAttribute(attr);
          if (CARAK_TRANSLATIONS[value]) el.setAttribute(attr, CARAK_TRANSLATIONS[value]);
        });
      });
    }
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
    translateSubtree(document.body);
    if (!window.__carakTranslationObserver) {
      window.__carakTranslationObserver = new MutationObserver(records => {
        if (getLocale() !== "en") return;
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) translateSubtree(node);
        }));
      });
      window.__carakTranslationObserver.observe(document.body, { childList: true, subtree: true });
    }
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
    const phone = settings?.phone || "";
    const email = settings?.email || "";
    const address = locale === "ar" ? (settings?.address_ar || "غير متاح حاليًا") : (settings?.address_en || "Not available yet");
    const policy =
      locale === "ar"
        ? settings?.return_policy_ar || "يرجى مراجعة سياسة الاستبدال والاسترجاع قبل تأكيد الطلب."
        : settings?.return_policy_en || "Please review the return policy before confirming your order.";

    const headerEl = document.getElementById("site-header");
    if (headerEl) {
      headerEl.className = "site-header";
      headerEl.innerHTML = `
        <div class="top-bar">
          <div class="container top-bar-inner">
            <div>${phone ? `<span dir="ltr">${window.escHtml(phone)}</span> • ` : ""}${locale === "ar" ? "منصة كارك لقطع غيار وخدمات السيارات" : "CARAK auto parts and services platform"}</div>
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
              <a href="${prefix}marketplace.html">${locale === "ar" ? "سوق كارك" : "CARAK Marketplace"}</a>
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
            <div><strong>🛡️ ${locale === "ar" ? "تفاصيل المنتج والضمان" : "Product and warranty details"}</strong><div style="font-size:12px;color:#94a3b8;">${locale === "ar" ? "راجع بيانات كل منتج قبل الطلب" : "Check each product details before ordering"}</div></div>
            <div><strong>🚚 ${locale === "ar" ? "تفاصيل التوصيل" : "Delivery details"}</strong><div style="font-size:12px;color:#94a3b8;">${locale === "ar" ? "تختلف الخيارات حسب المنتج والعنوان وتظهر قبل تأكيد الطلب." : "Options depend on the product and address and are shown before order confirmation."}</div></div>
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
              ${phone ? `<span dir="ltr">📞 ${window.escHtml(phone)}</span>` : ""}
              ${email ? `<span>✉️ ${window.escHtml(email)}</span>` : ""}
              ${address ? `<span>📍 ${window.escHtml(address)}</span>` : ""}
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
        <a class="carak-contact-toggle" href="${prefix}contact.html" aria-label="${locale === "ar" ? "اتصل بنا" : "Contact us"}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11 11 0 0 0 3.4.5 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17.8 17.8 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .5 3.4 1 1 0 0 1-.2 1l-2.2 2.4Z"/></svg>
          <span>${locale === "ar" ? "اتصل بنا" : "Contact"}</span>
        </a>
      `;
      document.body.appendChild(widget);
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
