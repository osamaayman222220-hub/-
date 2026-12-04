// ============================================================================
// CARAK – كارك | Complete RTL Admin Dashboard & RBAC Controller
// ============================================================================

(function () {
  const ADMIN_LINKS = [
    { mod: "dashboard", href: "dashboard.html", label: "📊 لوحة الإحصائيات" },
    { mod: "products", href: "products.html", label: "📦 إدارة المنتجات" },
    { mod: "categories", href: "categories.html", label: "🗂️ إدارة الأقسام" },
    { mod: "services", href: "services.html", label: "🔧 الخدمات والحجوزات" },
    { mod: "services", href: "roadside.html", label: "🚨 طلبات طوارئ الطريق" },
    { mod: "orders", href: "orders.html", label: "🛍️ إدارة الطلبات" },
    { mod: "inventory", href: "inventory.html", label: "📉 إدارة المخزون" },
    { mod: "customers", href: "customers.html", label: "👥 إدارة العملاء" },
    { mod: "reviews", href: "reviews.html", label: "💬 إدارة التقييمات" },
    { mod: "coupons", href: "coupons.html", label: "🎟️ الكوبونات والعروض" },
    { mod: "banners", href: "banners.html", label: "🖼️ إدارة البانرات" },
    { mod: "settings", href: "settings.html", label: "⚙️ إعدادات الموقع" },
    { mod: "employees", href: "employees.html", label: "🛡️ الموظفون والصلاحيات" },
  ];

  async function initAdminShell() {
    const db = window.carakDb;
    const sidebar = document.getElementById("admin-sidebar");
    if (!db) {
      if (sidebar) sidebar.innerHTML = `<div class="admin-brand"><h2>CARAK <span>Admin</span></h2></div><p style="font-size:12px;">يرجى ضبط Supabase في js/config.js</p>`;
      return null;
    }

    const user = await window.getCurrentUser();
    if (!user) {
      window.location.href = "../login.html?redirect=admin/dashboard.html";
      return null;
    }

    const { data: roleRow } = await db
      .from("admin_roles")
      .select("role, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!roleRow) {
      window.location.href = "../index.html";
      return null;
    }

    const allowed = window.CARAK_RBAC[roleRow.role] || [];
    const currentFile = window.location.pathname.split("/").pop() || "dashboard.html";
    const currentItem = ADMIN_LINKS.find((l) => l.href === currentFile);
    if (currentItem && !allowed.includes(currentItem.mod)) {
      window.location.href = "dashboard.html";
      return null;
    }

    if (sidebar) {
      sidebar.innerHTML = `
        <div class="admin-brand">
          <h2>CARAK <span>Admin</span></h2>
          <div class="admin-role-badge">${window.CARAK_ROLE_LABELS[roleRow.role] || roleRow.role}</div>
        </div>
        <nav class="admin-nav">
          ${ADMIN_LINKS.filter((l) => allowed.includes(l.mod))
            .map((l) => `<a href="${l.href}" class="${l.href === currentFile ? "active" : ""}">${l.label}</a>`)
            .join("")}
        </nav>
        <div style="margin-top:16px;padding-top:12px;border-top:1px solid #1b3158;">
          <a href="../index.html" style="font-size:12px;color:#cbd5e1;">→ العودة للمتجر</a>
        </div>
      `;
    }

    return { db, user, role: roleRow.role };
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const ctx = await initAdminShell();
    if (!ctx) return;
    const { db } = ctx;
    const tr = window.CARAK_I18N.ar;

    // 1. DASHBOARD
    if (document.getElementById("admin-dashboard-page")) {
      const [oRes, pRes, cRes] = await Promise.all([
        db.from("orders").select("*").order("created_at", { ascending: false }),
        db.from("products").select("id, name_ar, stock_qty, is_best_seller"),
        db.from("profiles").select("id", { count: "exact", head: true }),
      ]);
      const orders = oRes.data || [];
      const products = pRes.data || [];

      const renderStats = (period) => {
        const now = new Date();
        const filtered = orders.filter((o) => {
          const d = new Date(o.created_at);
          if (period === "today") return d.toDateString() === now.toDateString();
          if (period === "week") return now - d <= 7 * 86400000;
          if (period === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          return d.getFullYear() === now.getFullYear();
        });
        const valid = filtered.filter((o) => o.status !== "cancelled" && o.status !== "returned");
        const sales = valid.reduce((s, o) => s + Number(o.total_egp || 0), 0);

        document.getElementById("kpi-sales").textContent = `${sales.toLocaleString()} ج.م`;
        document.getElementById("kpi-profit").textContent = `${Math.round(sales * 0.25).toLocaleString()} ج.م`;
        document.getElementById("kpi-orders").textContent = String(filtered.length);
        document.getElementById("kpi-new-orders").textContent = String(filtered.filter((o) => o.status === "new").length);
        document.getElementById("kpi-products").textContent = String(products.length);
        document.getElementById("kpi-out").textContent = String(products.filter((p) => p.stock_qty <= 0).length);
        document.getElementById("kpi-customers").textContent = String(cRes.count || 0);
        document.getElementById("kpi-avg").textContent = `${valid.length ? Math.round(sales / valid.length).toLocaleString() : 0} ج.م`;

        document.getElementById("latest-orders-body").innerHTML = filtered
          .slice(0, 8)
          .map(
            (o) => `<tr><td><strong>${window.escHtml(o.order_number)}</strong></td><td>${window.escHtml(o.shipping_address?.full_name || "—")}</td><td style="color:#dc2626;font-weight:700;">${Number(o.total_egp).toLocaleString()} ج.م</td><td><span class="status-pill">${tr.orderStatuses[o.status] || o.status}</span></td></tr>`
          )
          .join("");
      };

      document.getElementById("period-filter")?.addEventListener("change", (e) => renderStats(e.target.value));
      renderStats("month");
    }

    // 2. ADMIN PRODUCTS
    if (document.getElementById("admin-products-page")) {
      const loadProducts = async () => {
        const [{ data: prods }, { data: cats }, { data: brands }] = await Promise.all([
          db.from("products").select("*, categories(name_ar)").order("created_at", { ascending: false }),
          db.from("categories").select("*").order("sort_order"),
          db.from("brands").select("*").order("name"),
        ]);
        document.getElementById("ap-cat").innerHTML = `<option value="">اختر القسم</option>` + (cats || []).map((c) => `<option value="${c.id}">${window.escHtml(c.name_ar)}</option>`).join("");
        document.getElementById("ap-brand").innerHTML = `<option value="">الشركة المصنعة</option>` + (brands || []).map((b) => `<option value="${b.id}">${window.escHtml(b.name)}</option>`).join("");

        document.getElementById("admin-products-body").innerHTML = (prods || [])
          .map(
            (p) => `<tr>
              <td>
                <strong>${window.escHtml(p.name_ar)}</strong>
                <div style="font-size:11px;color:#94a3b8;">${window.escHtml(p.name_en || "")}</div>
              </td>
              <td style="font-family:monospace;font-size:12px;">${window.escHtml(p.part_number)}</td>
              <td>${Number(p.price_egp).toLocaleString()} ج.م</td>
              <td style="font-weight:700;color:${p.stock_qty <= 0 ? '#dc2626' : '#059669'};">${p.stock_qty}</td>
              <td>${window.escHtml(p.categories?.name_ar || "—")}</td>
              <td>
                <button class="btn btn-sm btn-outline" onclick="window.toggleProdPub('${p.id}', ${p.is_published})">${p.is_published ? "منشور" : "مخفي"}</button>
              </td>
              <td style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-sm btn-navy" onclick="window.openEditProd('${p.id}')">تعديل</button>
                <button class="btn btn-sm" style="background:#fef2f2;color:#dc2626;" onclick="window.delProd('${p.id}')">حذف</button>
              </td>
            </tr>`
          )
          .join("");
      };

      window.toggleProdPub = async (id, cur) => {
        await db.from("products").update({ is_published: !cur }).eq("id", id);
        loadProducts();
      };
      window.delProd = async (id) => {
        if (!confirm("حذف المنتج نهائياً؟")) return;
        await db.from("products").delete().eq("id", id);
        loadProducts();
      };

      // Open Edit Modal
      window.openEditProd = async (id) => {
        const { data: p } = await db
          .from("products")
          .select("*, product_images(*)")
          .eq("id", id)
          .maybeSingle();
        if (!p) return;

        const { data: cats } = await db.from("categories").select("*").order("sort_order");
        const { data: brands } = await db.from("brands").select("*").order("name");

        // Build modal HTML
        let modal = document.getElementById("edit-prod-modal");
        if (!modal) {
          modal = document.createElement("div");
          modal.id = "edit-prod-modal";
          modal.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:16px;";
          document.body.appendChild(modal);
        }

        modal.innerHTML = `
          <div style="background:#fff;border-radius:16px;padding:28px;width:100%;max-width:700px;max-height:90vh;overflow-y:auto;direction:rtl;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
              <h2 style="margin:0;font-size:18px;">✏️ تعديل المنتج</h2>
              <button onclick="document.getElementById('edit-prod-modal').remove()" style="background:none;border:none;font-size:24px;cursor:pointer;color:#64748b;">×</button>
            </div>
            <form id="edit-prod-form" style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">اسم المنتج (عربي)</label>
                <input type="text" id="ep-name-ar" required class="form-control" value="${window.escHtml(p.name_ar)}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">اسم المنتج (إنجليزي)</label>
                <input type="text" id="ep-name-en" required class="form-control" value="${window.escHtml(p.name_en)}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">رقم القطعة</label>
                <input type="text" id="ep-part" required class="form-control" value="${window.escHtml(p.part_number)}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">السعر (ج.م)</label>
                <input type="number" id="ep-price" required class="form-control" min="0" value="${p.price_egp}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">السعر قبل الخصم (ج.م)</label>
                <input type="number" id="ep-compare" class="form-control" min="0" value="${p.compare_at_price_egp || ""}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">نسبة الخصم %</label>
                <input type="number" id="ep-discount" class="form-control" min="0" max="100" value="${p.discount_percent || 0}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">الكمية المتاحة</label>
                <input type="number" id="ep-stock" class="form-control" min="0" value="${p.stock_qty}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">القسم</label>
                <select id="ep-cat" class="form-control">
                  <option value="">بدون قسم</option>
                  ${(cats || []).map(c => `<option value="${c.id}" ${p.category_id === c.id ? "selected" : ""}>${window.escHtml(c.name_ar)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">الشركة المصنعة</label>
                <select id="ep-brand" class="form-control">
                  <option value="">بدون شركة</option>
                  ${(brands || []).map(b => `<option value="${b.id}" ${p.brand_id === b.id ? "selected" : ""}>${window.escHtml(b.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">الحالة</label>
                <select id="ep-cond" class="form-control">
                  <option value="new" ${p.condition === "new" ? "selected" : ""}>جديد</option>
                  <option value="used" ${p.condition === "used" ? "selected" : ""}>مستعمل</option>
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">بلد المنشأ</label>
                <input type="text" id="ep-origin" class="form-control" value="${window.escHtml(p.origin_country || "")}">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#64748b;">الضمان</label>
                <input type="text" id="ep-warranty" class="form-control" value="${window.escHtml(p.warranty_ar || "")}">
              </div>
              <div style="grid-column:1/-1;">
                <label style="font-size:12px;font-weight:600;color:#64748b;">الوصف (عربي)</label>
                <textarea id="ep-desc-ar" class="form-control" rows="3">${window.escHtml(p.description_ar || "")}</textarea>
              </div>
              <div style="grid-column:1/-1;">
                <label style="font-size:12px;font-weight:600;color:#64748b;">الوصف (إنجليزي)</label>
                <textarea id="ep-desc-en" class="form-control" rows="2">${window.escHtml(p.description_en || "")}</textarea>
              </div>
              <div style="grid-column:1/-1;">
                <label style="font-size:12px;font-weight:600;color:#64748b;">إضافة صور جديدة</label>
                <input type="file" id="ep-images" multiple accept="image/*" class="form-control">
              </div>
              <div style="grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;">
                ${(p.product_images || []).map(img => `
                  <div style="position:relative;width:80px;height:80px;">
                    <img src="${window.escHtml(img.url)}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;border:2px solid ${img.is_primary ? "#dc2626" : "#e2e8f0"};">
                    <button type="button" onclick="window.deleteProductImage('${img.id}', '${p.id}')" style="position:absolute;top:-6px;left:-6px;width:20px;height:20px;background:#dc2626;color:#fff;border:none;border-radius:50%;cursor:pointer;font-size:12px;line-height:20px;padding:0;">×</button>
                  </div>`).join("")}
              </div>
              <div style="grid-column:1/-1;display:flex;gap:10px;justify-content:flex-end;">
                <button type="button" onclick="document.getElementById('edit-prod-modal').remove()" class="btn btn-outline">إلغاء</button>
                <button type="submit" class="btn btn-primary">💾 حفظ التعديلات</button>
              </div>
            </form>
          </div>`;

        modal.style.display = "flex";

        window.deleteProductImage = async (imgId, prodId) => {
          if (!confirm("حذف الصورة؟")) return;
          await db.from("product_images").delete().eq("id", imgId);
          window.openEditProd(prodId);
        };

        document.getElementById("edit-prod-form").addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const updates = {
            name_ar:              document.getElementById("ep-name-ar").value.trim(),
            name_en:              document.getElementById("ep-name-en").value.trim(),
            part_number:          document.getElementById("ep-part").value.trim(),
            price_egp:            Number(document.getElementById("ep-price").value),
            compare_at_price_egp: Number(document.getElementById("ep-compare").value || 0) || null,
            discount_percent:     Number(document.getElementById("ep-discount").value || 0),
            stock_qty:            Number(document.getElementById("ep-stock").value || 0),
            category_id:          document.getElementById("ep-cat").value || null,
            brand_id:             document.getElementById("ep-brand").value || null,
            condition:            document.getElementById("ep-cond").value,
            origin_country:       document.getElementById("ep-origin").value.trim(),
            warranty_ar:          document.getElementById("ep-warranty").value.trim(),
            description_ar:       document.getElementById("ep-desc-ar").value.trim(),
            description_en:       document.getElementById("ep-desc-en").value.trim(),
          };
          const { error } = await db.from("products").update(updates).eq("id", p.id);
          if (error) { alert(error.message); return; }

          // Upload new images
          const files = document.getElementById("ep-images").files;
          const existingCount = (p.product_images || []).length;
          for (let i = 0; i < files.length; i++) {
            const path = `${p.id}/${Date.now()}-${files[i].name}`;
            const { error: upErr } = await db.storage.from("product-images").upload(path, files[i]);
            if (!upErr) {
              const url = db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
              await db.from("product_images").insert({ product_id: p.id, url, is_primary: existingCount === 0 && i === 0, sort_order: existingCount + i });
            }
          }

          document.getElementById("edit-prod-modal").remove();
          loadProducts();
          alert("تم حفظ التعديلات بنجاح ✓");
        });
      };

      document.getElementById("add-product-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nameEn = document.getElementById("ap-name-en").value.trim();
        const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
        const { data: prod, error } = await db
          .from("products")
          .insert({
            name_ar:              document.getElementById("ap-name-ar").value.trim(),
            name_en:              nameEn,
            slug,
            part_number:          document.getElementById("ap-part").value.trim(),
            price_egp:            Number(document.getElementById("ap-price").value),
            compare_at_price_egp: Number(document.getElementById("ap-compare")?.value || 0) || null,
            discount_percent:     Number(document.getElementById("ap-discount").value || 0),
            stock_qty:            Number(document.getElementById("ap-stock").value || 0),
            category_id:          document.getElementById("ap-cat").value || null,
            brand_id:             document.getElementById("ap-brand").value || null,
            condition:            document.getElementById("ap-cond").value,
            description_ar:       document.getElementById("ap-desc").value.trim(),
            description_en:       document.getElementById("ap-desc-en")?.value.trim() || "",
            origin_country:       document.getElementById("ap-origin")?.value.trim() || "",
            warranty_ar:          document.getElementById("ap-warranty")?.value.trim() || "6 أشهر",
            is_featured:          document.getElementById("ap-featured")?.checked || false,
            is_best_seller:       document.getElementById("ap-bestseller")?.checked || false,
            is_published:         true,
          })
          .select()
          .single();

        if (error) {
          alert(error.message);
          return;
        }

        const files = document.getElementById("ap-images").files;
        for (let i = 0; i < files.length; i++) {
          const path = `${prod.id}/${Date.now()}-${files[i].name}`;
          const { error: upErr } = await db.storage.from("product-images").upload(path, files[i]);
          if (!upErr) {
            const url = db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
            await db.from("product_images").insert({ product_id: prod.id, url, is_primary: i === 0, sort_order: i });
          }
        }
        e.target.reset();
        loadProducts();
      });

      // Product search filter
      document.getElementById("prod-search")?.addEventListener("input", (e) => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll("#admin-products-body tr").forEach((row) => {
          row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
        });
      });

      loadProducts();
    }

    // 3. ADMIN CATEGORIES
    if (document.getElementById("admin-categories-page")) {
      const loadCats = async () => {
        const { data } = await db.from("categories").select("*").order("sort_order");
        document.getElementById("admin-cats-body").innerHTML = (data || [])
          .map((c) => `<tr><td>${c.sort_order}</td><td><strong>${window.escHtml(c.name_ar)}</strong></td><td>${window.escHtml(c.name_en)}</td><td><button class="btn btn-sm" style="color:#dc2626;" onclick="window.delCat('${c.id}')">حذف</button></td></tr>`)
          .join("");
      };
      window.delCat = async (id) => {
        await db.from("categories").delete().eq("id", id);
        loadCats();
      };
      document.getElementById("add-cat-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const en = document.getElementById("ac-en").value.trim();
        await db.from("categories").insert({
          name_ar: document.getElementById("ac-ar").value.trim(),
          name_en: en,
          slug: en.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          sort_order: Number(document.getElementById("ac-order").value || 1),
        });
        e.target.reset();
        loadCats();
      });
      loadCats();
    }

    // 4. ADMIN SERVICES & BOOKINGS
    if (document.getElementById("admin-services-page")) {
      const loadSrv = async () => {
        const [{ data: srvs }, { data: bks }] = await Promise.all([
          db.from("services").select("*").order("created_at", { ascending: false }),
          db.from("service_bookings").select("*, services(name_ar)").order("created_at", { ascending: false }),
        ]);
        document.getElementById("admin-srv-body").innerHTML = (srvs || [])
          .map((s) => `<tr><td><strong>${window.escHtml(s.name_ar)}</strong></td><td>${s.price_egp} ج.م</td><td>${s.duration_minutes} د</td><td><button class="btn btn-sm" style="color:#dc2626;" onclick="window.delSrv('${s.id}')">حذف</button></td></tr>`)
          .join("");
        document.getElementById("admin-bookings-list").innerHTML = (bks || [])
          .map(
            (b) => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <div><strong>${window.escHtml(b.services?.name_ar)}</strong> — ${window.escHtml(b.car_info?.summary)}<div style="font-size:12px;color:#64748b;">${b.booking_date} ${b.booking_time} • ${window.escHtml(b.phone)}</div></div>
              <select class="form-control" style="width:auto;" onchange="window.updBooking('${b.id}', this.value)">
                ${["pending", "confirmed", "in_progress", "completed", "cancelled"].map((st) => `<option value="${st}" ${b.status === st ? "selected" : ""}>${st}</option>`).join("")}
              </select>
            </div>`
          )
          .join("");
      };
      window.delSrv = async (id) => {
        await db.from("services").delete().eq("id", id);
        loadSrv();
      };
      window.updBooking = async (id, status) => {
        await db.from("service_bookings").update({ status }).eq("id", id);
        loadSrv();
      };
      document.getElementById("add-srv-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const en = document.getElementById("as-en").value.trim();
        await db.from("services").insert({
          name_ar: document.getElementById("as-ar").value.trim(),
          name_en: en,
          slug: `${en.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
          price_egp: Number(document.getElementById("as-price").value),
          duration_minutes: Number(document.getElementById("as-dur").value || 60),
          description_ar: document.getElementById("as-desc").value.trim(),
        });
        e.target.reset();
        loadSrv();
      });
      loadSrv();
    }

    // 5. ADMIN ORDERS
    if (document.getElementById("admin-orders-page")) {
      const loadOrders = async () => {
        const { data } = await db.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
        document.getElementById("admin-orders-list").innerHTML = (data || [])
          .map(
            (o) => `<div class="card" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:10px;">
                <div><strong>${window.escHtml(o.order_number)}</strong><div style="font-size:12px;color:#64748b;">${window.escHtml(o.shipping_address?.full_name)} • ${window.escHtml(o.shipping_address?.phone)}</div></div>
                <div style="display:flex;gap:10px;align-items:center;">
                  <select class="form-control" style="width:auto;" onchange="window.updOrderStatus('${o.id}', this.value)">
                    ${Object.keys(tr.orderStatuses).map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${tr.orderStatuses[st]}</option>`).join("")}
                  </select>
                  <strong style="color:#dc2626;">${Number(o.total_egp).toLocaleString()} ج.م</strong>
                </div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;">
                <input id="trk-${o.id}" class="form-control" style="max-width:240px;" value="${window.escHtml(o.tracking_number || "")}" placeholder="رقم تتبع الشحنة">
                <button class="btn btn-navy btn-sm" onclick="window.saveTracking('${o.id}')">حفظ التتبع</button>
              </div>
            </div>`
          )
          .join("");
      };
      window.updOrderStatus = async (id, status) => {
        await db.from("orders").update({ status }).eq("id", id);
        loadOrders();
      };
      window.saveTracking = async (id) => {
        await db.from("orders").update({ tracking_number: document.getElementById(`trk-${id}`).value.trim() }).eq("id", id);
        loadOrders();
      };
      loadOrders();
    }

    // 6. ADMIN INVENTORY
    if (document.getElementById("admin-inventory-page")) {
      const loadInv = async () => {
        const { data } = await db.from("products").select("*").order("stock_qty", { ascending: true });
        document.getElementById("admin-inv-body").innerHTML = (data || [])
          .map(
            (p) => `<tr>
              <td><strong>${window.escHtml(p.name_ar)}</strong></td>
              <td style="font-family:monospace;">${window.escHtml(p.part_number)}</td>
              <td style="font-weight:900;color:${p.stock_qty <= 0 ? "#dc2626" : "#059669"};">${p.stock_qty}</td>
              <td>
                <button class="btn btn-sm btn-outline" onclick="window.adjStock('${p.id}', ${p.stock_qty}, 5)">+5</button>
                <button class="btn btn-sm btn-outline" onclick="window.adjStock('${p.id}', ${p.stock_qty}, -1)">-1</button>
              </td>
            </tr>`
          )
          .join("");
      };
      window.adjStock = async (id, cur, delta) => {
        const next = Math.max(0, Number(cur) + delta);
        await db.from("products").update({ stock_qty: next }).eq("id", id);
        await db.from("inventory_transactions").insert({ product_id: id, change_qty: delta, previous_qty: cur, new_qty: next, reason: "admin_adjust" });
        loadInv();
      };
      loadInv();
    }

    // 7. ADMIN CUSTOMERS
    if (document.getElementById("admin-customers-page")) {
      const { data } = await db.from("profiles").select("*, orders(total_egp)").order("created_at", { ascending: false });
      document.getElementById("admin-cust-body").innerHTML = (data || [])
        .map((c) => {
          const sum = (c.orders || []).reduce((s, o) => s + Number(o.total_egp || 0), 0);
          return `<tr><td><strong>${window.escHtml(c.full_name || "—")}</strong></td><td>${window.escHtml(c.email)}</td><td>${window.escHtml(c.phone || "—")}</td><td>${c.orders?.length || 0}</td><td>${sum.toLocaleString()} ج.م</td></tr>`;
        })
        .join("");
    }

    // 8. ADMIN REVIEWS
    if (document.getElementById("admin-reviews-page")) {
      const loadRevs = async () => {
        const { data } = await db.from("reviews").select("*, products(name_ar), profiles(full_name)").order("created_at", { ascending: false });
        document.getElementById("admin-reviews-list").innerHTML = (data || [])
          .map(
            (r) => `<div class="card" style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;"><strong>${window.escHtml(r.products?.name_ar)}</strong><button class="btn btn-sm btn-outline" onclick="window.toggleRev('${r.id}', ${r.is_approved})">${r.is_approved ? "معتمد" : "مخفي"}</button></div>
              <p>${window.escHtml(r.comment)}</p>
              <div style="display:flex;gap:8px;"><input id="rep-${r.id}" class="form-control" value="${window.escHtml(r.admin_reply || "")}" placeholder="رد الإدارة"><button class="btn btn-navy btn-sm" onclick="window.replyRev('${r.id}')">رد</button></div>
            </div>`
          )
          .join("");
      };
      window.toggleRev = async (id, cur) => {
        await db.from("reviews").update({ is_approved: !cur }).eq("id", id);
        loadRevs();
      };
      window.replyRev = async (id) => {
        await db.from("reviews").update({ admin_reply: document.getElementById(`rep-${id}`).value.trim() }).eq("id", id);
        loadRevs();
      };
      loadRevs();
    }

    // 9. ADMIN COUPONS
    if (document.getElementById("admin-coupons-page")) {
      const loadCoup = async () => {
        const { data } = await db.from("coupons").select("*").order("created_at", { ascending: false });
        document.getElementById("admin-coupons-body").innerHTML = (data || [])
          .map((c) => `<tr><td style="font-family:monospace;font-weight:800;">${window.escHtml(c.code)}</td><td>${c.discount_percent}%</td><td>${c.min_order_egp} ج.م</td><td><button class="btn btn-sm" style="color:#dc2626;" onclick="window.delCoup('${c.id}')">حذف</button></td></tr>`)
          .join("");
      };
      window.delCoup = async (id) => {
        await db.from("coupons").delete().eq("id", id);
        loadCoup();
      };
      document.getElementById("add-coupon-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await db.from("coupons").insert({
          code: document.getElementById("cp-code").value.trim().toUpperCase(),
          discount_percent: Number(document.getElementById("cp-disc").value),
          min_order_egp: Number(document.getElementById("cp-min").value || 0),
        });
        e.target.reset();
        loadCoup();
      });
      loadCoup();
    }

    // 10. ADMIN BANNERS & HERO VIDEO
    if (document.getElementById("admin-banners-page")) {
      const { data: hs } = await db.from("site_settings").select("hero_video_url, hero_use_banner").eq("id", 1).maybeSingle();
      if (hs) {
        if (document.getElementById("hv-url")) document.getElementById("hv-url").value = hs.hero_video_url || "";
        if (document.getElementById("hv-use-banner")) document.getElementById("hv-use-banner").checked = Boolean(hs.hero_use_banner);
      }

      document.getElementById("hero-video-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        let videoUrl = document.getElementById("hv-url").value.trim();
        const file = document.getElementById("hv-file").files[0];
        if (file) {
          const path = `hero-video-${Date.now()}-${file.name}`;
          const { error: upErr } = await db.storage.from("banners").upload(path, file);
          if (upErr) { alert(upErr.message); return; }
          videoUrl = db.storage.from("banners").getPublicUrl(path).data.publicUrl;
          document.getElementById("hv-url").value = videoUrl;
        }
        const useBanner = document.getElementById("hv-use-banner").checked;
        const { error } = await db.from("site_settings").update({ hero_video_url: videoUrl || null, hero_use_banner: useBanner }).eq("id", 1);
        if (error) alert(error.message);
        else alert("تم حفظ إعدادات الواجهة الرئيسية ✓");
      });

      document.getElementById("hv-reset-3d")?.addEventListener("click", async () => {
        document.getElementById("hv-url").value = "";
        document.getElementById("hv-use-banner").checked = false;
        await db.from("site_settings").update({ hero_video_url: null, hero_use_banner: false }).eq("id", 1);
        alert("تمت استعادة المشهد ثلاثي الأبعاد التفاعلي (3D) ✓");
      });

      const loadBan = async () => {
        const { data } = await db.from("banners").select("*").order("sort_order");
        document.getElementById("admin-banners-list").innerHTML = (data || [])
          .map((b) => `<div class="card"><img src="${window.escHtml(b.image_url)}" style="width:100%;height:140px;object-fit:cover;border-radius:10px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;"><strong>${window.escHtml(b.title_ar)}</strong><button class="btn btn-sm" style="color:#dc2626;" onclick="window.delBan('${b.id}')">حذف</button></div></div>`)
          .join("");
      };
      window.delBan = async (id) => {
        await db.from("banners").delete().eq("id", id);
        loadBan();
      };
      document.getElementById("add-banner-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        let url = "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1600&q=80";
        const file = document.getElementById("bn-file").files[0];
        if (file) {
          const path = `banner-${Date.now()}-${file.name}`;
          const { error } = await db.storage.from("banners").upload(path, file);
          if (!error) url = db.storage.from("banners").getPublicUrl(path).data.publicUrl;
        }
        await db.from("banners").insert({
          title_ar: document.getElementById("bn-ar").value.trim(),
          title_en: document.getElementById("bn-en").value.trim(),
          link_url: document.getElementById("bn-link").value.trim() || "products.html",
          image_url: url,
        });
        e.target.reset();
        loadBan();
      });
      loadBan();
    }

    // 11. ADMIN SETTINGS
    if (document.getElementById("admin-settings-page")) {
      const { data: s } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (s) {
        document.getElementById("st-name").value = s.site_name || "";
        document.getElementById("st-phone").value = s.phone || "";
        document.getElementById("st-whatsapp").value = s.whatsapp || "";
        document.getElementById("st-email").value = s.email || "";
        document.getElementById("st-addr").value = s.address_ar || "";
        document.getElementById("st-policy").value = s.return_policy_ar || "";
      }
      document.getElementById("settings-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await db
          .from("site_settings")
          .update({
            site_name: document.getElementById("st-name").value.trim(),
            phone: document.getElementById("st-phone").value.trim(),
            whatsapp: document.getElementById("st-whatsapp").value.trim(),
            email: document.getElementById("st-email").value.trim(),
            address_ar: document.getElementById("st-addr").value.trim(),
            return_policy_ar: document.getElementById("st-policy").value.trim(),
          })
          .eq("id", 1);
        alert("تم حفظ إعدادات الموقع ✓");
      });
    }

    // ROAD-SIDE EMERGENCY REQUESTS
    if (document.getElementById("admin-roadside-page")) {
      const statusLabels = { pending: "قيد المراجعة", accepted: "تم القبول", on_the_way: "في الطريق", in_progress: "جاري التنفيذ", completed: "مكتمل", cancelled: "ملغي" };
      const loadRoadside = async () => {
        const box = document.getElementById("roadside-admin-body");
        box.innerHTML = '<tr><td colspan="7">جاري تحميل الطلبات...</td></tr>';
        const { data, error } = await db.from("roadside_requests").select("id,customer_id,service_type,location_text,description,status,quoted_price,created_at").order("created_at", { ascending: false }).limit(200);
        if (error) { box.innerHTML = '<tr><td colspan="7">تعذر تحميل الطلبات: ' + window.escHtml(error.message) + '</td></tr>'; return; }
        if (!data?.length) { box.innerHTML = '<tr><td colspan="7">لا توجد طلبات طوارئ حالياً.</td></tr>'; return; }
        box.innerHTML = data.map(r => '<tr><td>' + window.escHtml(r.id.slice(0,8)) + '</td><td>' + window.escHtml(r.service_type) + '</td><td>' + window.escHtml(r.location_text) + '</td><td>' + window.escHtml(r.description || '—') + '</td><td><select id="rs-' + r.id + '" class="form-control">' + Object.entries(statusLabels).map(([v,l]) => '<option value="' + v + '"' + (r.status===v?' selected':'') + '>' + l + '</option>').join('') + '</select></td><td><input id="rp-' + r.id + '" class="form-control" type="number" min="0" step="0.01" placeholder="السعر" value="' + (r.quoted_price ?? '') + '"></td><td><button class="btn btn-primary btn-sm" onclick="window.saveRoadside(\'' + r.id + '\')">حفظ</button></td></tr>').join("");
      };
      window.saveRoadside = async (id) => {
        const status = document.getElementById("rs-" + id).value;
        const priceText = document.getElementById("rp-" + id).value.trim();
        const price = priceText === "" ? null : Number(priceText);
        if (price !== null && (!Number.isFinite(price) || price < 0)) { alert("أدخل سعراً صحيحاً."); return; }
        const { error } = await db.from("roadside_requests").update({ status, quoted_price: price, updated_at: new Date().toISOString() }).eq("id", id);
        if (error) { alert("تعذر حفظ التحديث: " + error.message); return; }
        alert("تم تحديث الطلب."); loadRoadside();
      };
      loadRoadside();
    }

    // 12. ADMIN EMPLOYEES (RBAC)
    if (document.getElementById("admin-employees-page")) {
      const loadEmp = async () => {
        const { data } = await db.from("admin_roles").select("*, profiles(full_name, email)");
        document.getElementById("admin-emp-body").innerHTML = (data || [])
          .map((r) => `<tr><td>${window.escHtml(r.profiles?.full_name || "—")}</td><td>${window.escHtml(r.profiles?.email)}</td><td>${window.CARAK_ROLE_LABELS[r.role] || r.role}</td><td><button class="btn btn-sm btn-outline" onclick="window.toggleEmp('${r.id}', ${r.is_active})">${r.is_active ? "نشط" : "معطل"}</button></td></tr>`)
          .join("");
      };
      window.toggleEmp = async (id, cur) => {
        await db.from("admin_roles").update({ is_active: !cur }).eq("id", id);
        loadEmp();
      };
      document.getElementById("add-emp-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("emp-email").value.trim();
        const role = document.getElementById("emp-role").value;
        const { data: prof } = await db.from("profiles").select("id").eq("email", email).maybeSingle();
        if (!prof) {
          alert("لم يتم العثور على مستخدم بهذا البريد.");
          return;
        }
        await db.from("admin_roles").upsert({ user_id: prof.id, role, is_active: true }, { onConflict: "user_id" });
        e.target.reset();
        loadEmp();
      });
      loadEmp();
    }
  });
})();
