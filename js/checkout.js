// ============================================================================
// CARAK – كارك | Secure Checkout (Coupons, Shipping, COD / Vodafone Cash / InstaPay)
// ============================================================================

(function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    const db = window.carakDb;
    const locale = window.carakLayout.getLocale();
    const tr = window.CARAK_I18N[locale];
    const cart = window.carakLayout.getLocalCart();

    if (cart.length === 0) {
      window.location.href = "cart.html";
      return;
    }

    const user = await window.getCurrentUser();
    if (!user) {
      window.location.href = "login.html?redirect=checkout.html";
      return;
    }

    const settings = await window.getSiteSettings();
    const shippingRates = settings?.shipping_rates || { القاهرة: 60, الجيزة: 60, الإسكندرية: 80, أخرى: 100 };
    const govs = settings?.enabled_governorates || ["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الدقهلية", "الشرقية"];

    const govSel = document.getElementById("co-gov");
    govSel.innerHTML = govs.map((g) => `<option value="${window.escHtml(g)}">${window.escHtml(g)}</option>`).join("");

    let discountPercent = 0;
    let appliedCoupon = "";

    const subtotal = cart.reduce((s, i) => s + Number(i.product?.price_egp || 0) * Number(i.quantity || 1), 0);

    const updateTotals = () => {
      const gov = govSel.value;
      const shipping = Number(shippingRates[gov] ?? shippingRates["أخرى"] ?? 80);
      const discount = Math.round((subtotal * discountPercent) / 100);
      const total = Math.max(0, subtotal - discount + shipping);

      document.getElementById("co-subtotal").textContent = `${subtotal.toLocaleString()} ${tr.currency}`;
      document.getElementById("co-discount").textContent = `-${discount.toLocaleString()} ${tr.currency}`;
      document.getElementById("co-shipping").textContent = `${shipping.toLocaleString()} ${tr.currency}`;
      document.getElementById("co-total").textContent = `${total.toLocaleString()} ${tr.currency}`;
    };

    govSel.addEventListener("change", updateTotals);
    updateTotals();

    // Payment method reference toggle
    document.querySelectorAll('input[name="payment_method"]').forEach((r) => {
      r.addEventListener("change", () => {
        const refBox = document.getElementById("co-ref-box");
        refBox.style.display = r.value === "vodafone_cash" || r.value === "instapay" ? "block" : "none";
      });
    });

    // Apply coupon
    document.getElementById("apply-coupon-btn")?.addEventListener("click", async () => {
      const code = document.getElementById("co-coupon").value.trim();
      const msgEl = document.getElementById("coupon-msg");
      if (!code || !db) return;

      const { data: c } = await db.from("coupons").select("*").ilike("code", code).eq("is_active", true).maybeSingle();
      if (!c) {
        discountPercent = 0;
        appliedCoupon = "";
        msgEl.textContent = "كود الخصم غير صالح";
      } else if (subtotal < Number(c.min_order_egp)) {
        discountPercent = 0;
        msgEl.textContent = `الحد الأدنى للطلب ${c.min_order_egp} ج.م`;
      } else {
        discountPercent = Number(c.discount_percent);
        appliedCoupon = c.code;
        msgEl.textContent = `تم تطبيق خصم ${discountPercent}% ✓`;
      }
      updateTotals();
    });

    // Submit Order via PostgreSQL RPC create_secure_order
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("co-error");
      errBox.style.display = "none";

      const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value || "cod";
      const paymentRef = document.getElementById("co-payment-ref").value.trim();
      if ((paymentMethod === "vodafone_cash" || paymentMethod === "instapay") && !paymentRef) {
        errBox.textContent = "يرجى إدخال رقم العملية المرجعي للتحويل.";
        errBox.style.display = "block";
        return;
      }

      const itemsPayload = cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity }));
      const { error } = await db.rpc("create_secure_order", {
        p_user_id: user.id,
        p_items: itemsPayload,
        p_shipping_address: {
          full_name: document.getElementById("co-name").value.trim(),
          phone: document.getElementById("co-phone").value.trim(),
          governorate: govSel.value,
          city: document.getElementById("co-city").value.trim(),
          street_address: document.getElementById("co-street").value.trim(),
        },
        p_payment_method: paymentMethod,
        p_payment_reference: paymentRef || null,
        p_coupon_code: appliedCoupon || null,
      });

      if (error) {
        errBox.textContent = error.message;
        errBox.style.display = "block";
        return;
      }

      window.carakLayout.setLocalCart([]);
      window.location.href = "orders.html";
    });
  });
})();
