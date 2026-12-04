// ============================================================================
// CARAK – كارك | Car Services & Online Booking
// ============================================================================

(function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("services-page-grid");
    if (!grid) return;

    const db = window.carakDb;
    const locale = window.carakLayout.getLocale();
    const tr = window.CARAK_I18N[locale];
    const catalogTitle = document.querySelector(".service-catalog-copy strong");
    const catalogHint = document.querySelector(".service-catalog-copy small");
    if (catalogTitle) catalogTitle.textContent = locale === "ar" ? "كل خدمات السيارات" : "All Car Services";
    if (catalogHint) catalogHint.textContent = locale === "ar" ? "اضغط لعرض خدمات الصيانة والحجز" : "Tap to view maintenance and booking services";
    if (!db) {
      grid.innerHTML = '<div class="card" style="grid-column:1/-1;text-align:center;padding:24px;">' + (locale === "ar" ? "تعذر تحميل الخدمات حاليًا. حاول تحديث الصفحة." : "Services could not be loaded. Please refresh.") + '</div>';
      return;
    }

    const { data: services } = await db.from("services").select("*").eq("is_active", true);
    const list = services || [];

    grid.innerHTML = list
      .map(
        (s) => `
      <div class="service-card-light">
        ${s.image_url ? `<img src="${window.escHtml(s.image_url)}" style="width:100%;height:180px;object-fit:cover;">` : ""}
        <div style="padding:20px;display:flex;flex-direction:column;gap:10px;flex:1;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="margin:0;font-size:18px;">${window.escHtml(locale === "ar" ? s.name_ar : s.name_en)}</h3>
              <span class="badge-discount">${Number(s.price_egp).toLocaleString()} ${tr.currency}</span>
            </div>
            <p style="font-size:13px;color:#475569;">${window.escHtml(locale === "ar" ? s.description_ar : s.description_en)}</p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #f1f5f9;padding-top:12px;">
            <span style="font-size:12px;color:#64748b;">⏱️ ${s.duration_minutes} ${locale === "ar" ? "دقيقة" : "mins"}</span>
            <button type="button" class="btn btn-navy btn-sm" onclick="window.openBookingModal('${s.id}', '${window.escHtml(s.name_ar)}', ${s.price_egp})">${tr.bookService}</button>
          </div>
        </div>
      </div>`
      )
      .join("");

    const modal = document.getElementById("booking-modal");
    let selectedServiceId = null;
    let selectedServicePrice = 0;

    window.openBookingModal = async (id, name, price) => {
      const user = await window.getCurrentUser();
      if (!user) {
        window.location.href = "login.html?redirect=services.html";
        return;
      }
      selectedServiceId = id;
      selectedServicePrice = price;
      document.getElementById("booking-modal-title").textContent = `${name} (${price} ج.م)`;
      const activeCar = window.carakLayout.getActiveCar();
      if (activeCar) {
        document.getElementById("bk-car").value = `${activeCar.label} (${activeCar.year})`;
      }
      modal.classList.add("open");
    };

    document.getElementById("close-booking-modal")?.addEventListener("click", () => modal.classList.remove("open"));

    document.getElementById("booking-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = await window.getCurrentUser();
      if (!user || !selectedServiceId) return;

      const { error } = await db.from("service_bookings").insert({
        user_id: user.id,
        service_id: selectedServiceId,
        car_info: { summary: document.getElementById("bk-car").value.trim() },
        booking_date: document.getElementById("bk-date").value,
        booking_time: document.getElementById("bk-time").value,
        governorate: document.getElementById("bk-gov").value.trim(),
        address_details: document.getElementById("bk-address").value.trim(),
        phone: document.getElementById("bk-phone").value.trim(),
        notes: document.getElementById("bk-notes").value.trim(),
        price_egp: selectedServicePrice,
        status: "pending",
      });

      if (error) {
        alert(error.message);
        return;
      }
      modal.classList.remove("open");
      alert("تم تسجيل حجزك بنجاح! سيتواصل معك فريق كارك لتأكيد الموعد.");
    });
  });
})();
