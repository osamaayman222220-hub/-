// ============================================================================
// CARAK – كارك | Public Configuration & I18N Dictionary
// NOTE: Only place public Supabase URL and Anon Key here. NEVER put service_role key!
// ============================================================================

window.CARAK_CONFIG = {
  SUPABASE_URL: "https://zgadatffggaolxpezpme.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_8A2B2wI9V1ftJajz3TIywA_uPi0Deuj",
  DEFAULT_LOCALE: "ar",
  CURRENCY_AR: "ج.م",
  CURRENCY_EN: "EGP"
};

window.CARAK_I18N = {
  ar: {
    brand: "CARAK – كارك",
    tagline: "منصتك المتكاملة لقطع غيار وخدمات السيارات في مصر",
    searchPlaceholder: "ابحث باسم القطعة، رقم القطعة (Part Number)، ماركة السيارة أو الموديل...",
    searchBtn: "بحث",
    home: "الرئيسية",
    products: "المتجر",
    categories: "الأقسام",
    offers: "العروض",
    services: "خدمات السيارات",
    myCar: "سيارتي",
    selectCar: "اختر سيارتك",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    account: "حسابي",
    orders: "طلباتي",
    contact: "اتصل بنا",
    cart: "السلة",
    admin: "لوحة الإدارة",
    addToCart: "أضف للسلة",
    outOfStock: "نفد المخزون",
    inStock: "متوفر",
    newCond: "جديد",
    usedCond: "مستعمل",
    currency: "ج.م",
    bookService: "احجز الخدمة",
    orderStatuses: {
      new: "جديد",
      reviewing: "قيد المراجعة",
      confirmed: "تم التأكيد",
      preparing: "جاري التجهيز",
      shipped: "تم الشحن",
      delivered: "تم التسليم",
      cancelled: "ملغي",
      returned: "مرتجع"
    }
  },
  en: {
    brand: "CARAK",
    tagline: "Egypt's Complete Auto Parts & Car Services Platform",
    searchPlaceholder: "Search by part name, part number, car brand or model...",
    searchBtn: "Search",
    home: "Home",
    products: "Shop",
    categories: "Categories",
    offers: "Offers",
    services: "Car Services",
    myCar: "My Car",
    selectCar: "Select Your Car",
    login: "Sign In",
    register: "Sign Up",
    account: "My Account",
    orders: "My Orders",
    contact: "Contact Us",
    cart: "Cart",
    admin: "Admin Panel",
    addToCart: "Add to Cart",
    outOfStock: "Out of Stock",
    inStock: "In Stock",
    newCond: "New",
    usedCond: "Used",
    currency: "EGP",
    bookService: "Book Service",
    orderStatuses: {
      new: "New",
      reviewing: "Reviewing",
      confirmed: "Confirmed",
      preparing: "Preparing",
      shipped: "Shipped",
      delivered: "Delivered",
      cancelled: "Cancelled",
      returned: "Returned"
    }
  }
};

window.CARAK_RBAC = {
  super_admin: ["dashboard", "products", "categories", "services", "orders", "customers", "reviews", "coupons", "banners", "inventory", "settings", "employees"],
  product_manager: ["dashboard", "products", "categories", "coupons", "banners"],
  order_manager: ["dashboard", "orders", "services"],
  customer_service: ["dashboard", "orders", "customers", "reviews", "services"],
  inventory_manager: ["dashboard", "inventory", "products"]
};

window.CARAK_ROLE_LABELS = {
  super_admin: "Super Admin (مدير عام)",
  product_manager: "مدير المنتجات",
  order_manager: "مدير الطلبات",
  customer_service: "خدمة العملاء",
  inventory_manager: "مدير المخزون"
};
