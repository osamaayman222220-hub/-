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
  "طوارئ الطريق": "Roadside Emergency",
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
  "عميل راضٍ": "Satisfied customers",
  "محافظة شحن": "Delivery governorates",
  "قطع غيار أصلية 100%": "Genuine spare parts",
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
  "القطع التي يثق بها آلاف العملاء": "Parts trusted by our customers",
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
    if (!document.getElementById("carak-emergency-shortcut")) {
      const emergency = document.createElement("a");
      emergency.id = "carak-emergency-shortcut";
      emergency.href = prefix + "emergency.html";
      emergency.className = "carak-emergency-shortcut";
      emergency.setAttribute("aria-label", locale === "ar" ? "اطلب مساعدة طوارئ الطريق" : "Request roadside emergency help");
      emergency.innerHTML = '<span aria-hidden="true">🚨</span><span>' + (locale === "ar" ? "طوارئ الطريق" : "Roadside Help") + '</span>';
      document.body.appendChild(emergency);
    }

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
    const phone = settings?.phone || "+20 100 000 0000";
    const email = settings?.email || "support@carak.eg";
    const whatsappNumber = String(settings?.whatsapp || "").replace(/[^0-9]/g, "");
    const whatsappIsPlaceholder = !whatsappNumber || whatsappNumber === "201000000000";
    const whatsappUrl = whatsappIsPlaceholder ? "" : "https://wa.me/" + whatsappNumber;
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
              <a href="${prefix}emergency.html" class="nav-emergency" aria-label="${locale === "ar" ? "طوارئ الطريق" : "Roadside emergency"}">🚨 ${locale === "ar" ? "طوارئ الطريق" : "Roadside Help"}</a>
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
        const nav = document.getElementById("main-nav");
        const opened = nav?.classList.toggle("open");
        document.getElementById("mobile-menu-btn")?.setAttribute("aria-expanded", String(Boolean(opened)));
      });
      document.querySelectorAll("#main-nav a").forEach(link => link.addEventListener("click", () => {
        document.getElementById("main-nav")?.classList.remove("open");
        document.getElementById("mobile-menu-btn")?.setAttribute("aria-expanded", "false");
      }));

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
      const socialLinks = {
        whatsapp: whatsappUrl,
        facebook: settings?.facebook_url || "",
        instagram: settings?.instagram_url || ""
      };
      widget.querySelectorAll("[data-contact-placeholder]").forEach(link => {
        const target = socialLinks[link.dataset.contactPlaceholder];
        if (target) {
          link.href = target;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        } else {
          link.hidden = true;
          link.setAttribute("aria-hidden", "true");
        }
      });
      if (!whatsappUrl && !settings?.facebook_url && !settings?.instagram_url) {
        links.hidden = true;
        toggle.disabled = true;
      }
    }

    updateHeaderBadges();
  }


.nav-emergency{color:#fecaca!important;font-weight:900!important;background:rgba(220,38,38,.13);padding:8px 12px;border-radius:10px}
.nav-emergency:hover{background:#dc2626;color:#fff!important}
.carak-emergency-shortcut{position:fixed;z-index:9998;left:22px;bottom:22px;display:flex;align-items:center;gap:9px;padding:13px 18px;border-radius:999px;background:#dc2626;color:#fff!important;font-weight:900;text-decoration:none!important;box-shadow:0 8px 24px rgba(127,29,29,.3);border:2px solid rgba(255,255,255,.9)}
.carak-emergency-shortcut:hover{background:#b91c1c;transform:translateY(-2px)}
@media(max-width:600px){.carak-emergency-shortcut{left:12px;bottom:14px;padding:11px 14px;font-size:13px}.nav-emergency{display:inline-flex!important}}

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
