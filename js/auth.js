// ============================================================================
// CARAK – كارك | Authentication, Customer Account, Cars, Addresses & Orders
// ============================================================================

(function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const db = window.carakDb;
    const locale = window.carakLayout.getLocale();
    const tr = window.CARAK_I18N[locale];

    // =========================================================
    // 1. LOGIN PAGE
    // =========================================================
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errBox = document.getElementById("auth-error");
        errBox.style.display = "none";
        if (!db) {
          errBox.textContent = "يرجى ضبط مفاتيح Supabase في js/config.js";
          errBox.style.display = "block";
          return;
        }
        const email    = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) {
          errBox.textContent = error.message;
          errBox.style.display = "block";
          return;
        }
        const params = new URLSearchParams(window.location.search);
        window.location.href = params.get("redirect") || "account.html";
      });

      // Link to forgot password
      const forgotLink = document.getElementById("forgot-link");
      if (!forgotLink) {
        const link = document.createElement("div");
        link.style.cssText = "text-align:center;margin-top:12px;font-size:13px;";
        link.innerHTML = '<a href="forgot-password.html" style="color:#dc2626;">نسيت كلمة المرور؟</a>';
        loginForm.after(link);
      }
    }

    // =========================================================
    // 2. REGISTER PAGE
    // =========================================================
    const regForm = document.getElementById("register-form");
    if (regForm) {
      regForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errBox = document.getElementById("auth-error");
        errBox.style.display = "none";
        if (!db) {
          errBox.textContent = "يرجى ضبط مفاتيح Supabase في js/config.js";
          errBox.style.display = "block";
          return;
        }
        const fullName = document.getElementById("reg-name").value.trim();
        const phone    = document.getElementById("reg-phone").value.trim();
        const email    = document.getElementById("reg-email").value.trim();
        const password = document.getElementById("reg-password").value;
        const photoInput = document.getElementById("reg-photo");
        const photoFile = photoInput?.files?.[0] || null;

        if (!photoFile) {
          errBox.textContent = locale === "ar" ? "من فضلك اختر صورتك الشخصية." : "Please choose a profile photo.";
          errBox.style.display = "block";
          return;
        }
        if (!["image/jpeg", "image/png", "image/webp"].includes(photoFile.type) || photoFile.size > 2 * 1024 * 1024) {
          errBox.textContent = locale === "ar" ? "الصورة يجب أن تكون JPG أو PNG أو WEBP وبحجم أقصى 2 ميجابايت." : "Photo must be JPG, PNG or WEBP and no larger than 2 MB.";
          errBox.style.display = "block";
          return;
        }

        const { data, error } = await db.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) {
          errBox.textContent = error.message;
          errBox.style.display = "block";
          return;
        }

        // A session is returned immediately only when Supabase email confirmation is disabled.
        // Never redirect an unconfirmed user to the protected account page.
        if (!data.session || !data.user) {
          errBox.textContent = locale === "ar"
            ? "تأكيد البريد الإلكتروني ما زال مفعّلًا في إعدادات Supabase. عطّل خيار تأكيد البريد حتى يتم إنشاء الحساب والدخول مباشرةً دون رسالة تأكيد."
            : "Email confirmation is still enabled in Supabase. Disable email confirmation to allow direct signup without a confirmation email.";
          errBox.style.display = "block";
          return;
        }

        const extension = photoFile.type === "image/png" ? "png" : photoFile.type === "image/webp" ? "webp" : "jpg";
        const photoPath = `${data.user.id}/profile.${extension}`;
        const { error: photoError } = await db.storage.from("profile-photos").upload(photoPath, photoFile, {
          upsert: true,
          contentType: photoFile.type,
          cacheControl: "3600"
        });
        if (photoError) {
          errBox.textContent = locale === "ar"
            ? "تم إنشاء الحساب، لكن تعذر رفع الصورة. سجّل الدخول وحاول رفعها مرة أخرى من حسابك. " + photoError.message
            : "Account created, but photo upload failed. Sign in and try again. " + photoError.message;
          errBox.style.display = "block";
          return;
        }
        const { data: photoData } = db.storage.from("profile-photos").getPublicUrl(photoPath);
        const { error: profileError } = await db.from("profiles").update({
          full_name: fullName,
          phone,
          avatar_url: photoData.publicUrl
        }).eq("id", data.user.id);
        if (profileError) {
          errBox.textContent = locale === "ar" ? "تم رفع الصورة لكن تعذر حفظ بيانات الملف الشخصي: " + profileError.message : "Photo uploaded but profile could not be saved: " + profileError.message;
          errBox.style.display = "block";
          return;
        }
        window.location.href = "account.html";
      });
    }

    // =========================================================
    // 3. ACCOUNT PAGE
    // =========================================================
    const accountSection = document.getElementById("account-page");
    if (accountSection) {
      const user = await window.getCurrentUser();
      if (!user) {
        window.location.href = "login.html?redirect=account.html";
        return;
      }

      document.getElementById("logout-btn")?.addEventListener("click", async () => {
        await db.auth.signOut();
        window.location.href = "index.html";
      });

      const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (profile) {
        document.getElementById("prof-email").value = user.email || "";
        document.getElementById("prof-name").value  = profile.full_name || "";
        document.getElementById("prof-phone").value = profile.phone || "";
      }

      // --- Profile Update ---
      document.getElementById("profile-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await db.from("profiles").update({
          full_name: document.getElementById("prof-name").value.trim(),
          phone:     document.getElementById("prof-phone").value.trim(),
        }).eq("id", user.id);
        alert(locale === "ar" ? "تم حفظ البيانات بنجاح ✓" : "Profile updated ✓");
      });

      // --- Change Password ---
      document.getElementById("change-password-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pwMsg = document.getElementById("pw-msg");
        const newPw = document.getElementById("new-password").value;
        const confirm = document.getElementById("confirm-password").value;

        if (newPw !== confirm) {
          pwMsg.style.cssText = "display:block;background:#fef2f2;color:#dc2626;border:1px solid #fca5a5;padding:12px;border-radius:8px;";
          pwMsg.textContent = "كلمتا المرور غير متطابقتين.";
          return;
        }
        if (newPw.length < 6) {
          pwMsg.style.cssText = "display:block;background:#fef2f2;color:#dc2626;border:1px solid #fca5a5;padding:12px;border-radius:8px;";
          pwMsg.textContent = "كلمة المرور يجب أن تكون 6 أحرف على الأقل.";
          return;
        }

        const { error } = await db.auth.updateUser({ password: newPw });
        if (error) {
          pwMsg.style.cssText = "display:block;background:#fef2f2;color:#dc2626;border:1px solid #fca5a5;padding:12px;border-radius:8px;";
          pwMsg.textContent = error.message;
        } else {
          pwMsg.style.cssText = "display:block;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:12px;border-radius:8px;";
          pwMsg.textContent = "تم تغيير كلمة المرور بنجاح ✓";
          document.getElementById("change-password-form").reset();
        }
      });

      // --- Notifications ---
      await loadNotifications(db, user.id, locale);

      document.getElementById("mark-all-read-btn")?.addEventListener("click", async () => {
        await db.from("notifications")
          .update({ is_read: true })
          .eq("user_id", user.id)
          .eq("is_read", false);
        loadNotifications(db, user.id, locale);
      });

      // --- Addresses ---
      let savedAddresses = Array.isArray(profile?.saved_addresses) ? profile.saved_addresses : [];
      renderAddresses(savedAddresses, db, user.id);

      document.getElementById("add-address-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const addrObj = {
          id:     `addr-${Date.now()}`,
          label:  document.getElementById("addr-label").value.trim(),
          gov:    document.getElementById("addr-gov").value,
          city:   document.getElementById("addr-city").value.trim(),
          street: document.getElementById("addr-street").value.trim(),
          zip:    document.getElementById("addr-zip").value.trim(),
        };
        savedAddresses = [...savedAddresses, addrObj];
        await db.from("profiles").update({ saved_addresses: savedAddresses }).eq("id", user.id);
        renderAddresses(savedAddresses, db, user.id);
        e.target.reset();
      });

      window.deleteAddress = async (addrId) => {
        if (!confirm("حذف هذا العنوان؟")) return;
        savedAddresses = savedAddresses.filter(a => a.id !== addrId);
        await db.from("profiles").update({ saved_addresses: savedAddresses }).eq("id", user.id);
        renderAddresses(savedAddresses, db, user.id);
      };

      // --- My Cars ---
      const [{ data: carBrands }, { data: carModels }] = await Promise.all([
        db.from("car_brands").select("*").order("name_ar"),
        db.from("car_models").select("*").order("name_ar"),
      ]);

      const brandSel = document.getElementById("car-brand-select");
      const modelSel = document.getElementById("car-model-select");
      if (brandSel && carBrands) {
        brandSel.innerHTML =
          `<option value="">${locale === "ar" ? "ماركة السيارة" : "Car Brand"}</option>` +
          carBrands.map(b => `<option value="${b.id}">${window.escHtml(locale === "ar" ? b.name_ar : b.name_en)}</option>`).join("");

        brandSel.addEventListener("change", () => {
          const models = (carModels || []).filter(m => m.car_brand_id === brandSel.value);
          modelSel.innerHTML =
            `<option value="">${locale === "ar" ? "الموديل" : "Model"}</option>` +
            models.map(m => `<option value="${m.id}">${window.escHtml(locale === "ar" ? m.name_ar : m.name_en)}</option>`).join("");
        });
      }

      let savedCars = Array.isArray(profile?.saved_cars) ? profile.saved_cars : [];
      let activeCar = profile?.active_car || null;
      renderSavedCars(savedCars, activeCar);

      window.selectMyCar = async (carId) => {
        const found = savedCars.find(c => c.id === carId);
        if (!found) return;
        activeCar = found;
        localStorage.setItem("carak_active_car", JSON.stringify(found));
        await db.from("profiles").update({ active_car: found }).eq("id", user.id);
        renderSavedCars(savedCars, activeCar);
        window.carakLayout.updateHeaderBadges();
      };

      window.deleteMyCar = async (carId) => {
        if (!confirm("إزالة السيارة؟")) return;
        savedCars = savedCars.filter(c => c.id !== carId);
        if (activeCar?.id === carId) {
          activeCar = savedCars[0] || null;
          localStorage.setItem("carak_active_car", JSON.stringify(activeCar));
        }
        await db.from("profiles").update({ saved_cars: savedCars, active_car: activeCar }).eq("id", user.id);
        renderSavedCars(savedCars, activeCar);
        window.carakLayout.updateHeaderBadges();
      };

      document.getElementById("add-car-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const bId = brandSel.value;
        const mId = modelSel.value;
        const yr  = Number(document.getElementById("car-year-input").value || 2022);
        const eng = document.getElementById("car-engine-input").value || "1600cc";
        const b   = (carBrands || []).find(x => x.id === bId);
        const m   = (carModels || []).find(x => x.id === mId);
        const carObj = {
          id:            `${bId}-${mId}-${yr}`,
          car_brand_id:  bId,
          car_model_id:  mId,
          year:          yr,
          engine_type:   eng,
          label:         `${b?.name_ar || ""} ${m?.name_ar || ""}`.trim(),
        };
        savedCars = [...savedCars.filter(x => x.id !== carObj.id), carObj];
        activeCar = carObj;
        localStorage.setItem("carak_active_car", JSON.stringify(carObj));
        await db.from("profiles").update({ saved_cars: savedCars, active_car: carObj }).eq("id", user.id);
        renderSavedCars(savedCars, activeCar);
        window.carakLayout.updateHeaderBadges();
      });
    }

    // =========================================================
    // 4. ORDERS HISTORY PAGE
    // =========================================================
    const ordersContainer = document.getElementById("orders-list");
    if (ordersContainer) {
      const user = await window.getCurrentUser();
      if (!user) {
        window.location.href = "login.html?redirect=orders.html";
        return;
      }
      const { data: orders } = await db
        .from("orders")
        .select("*, order_items(*, products(slug))")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!orders || orders.length === 0) {
        ordersContainer.innerHTML = `<div class="card"><p>لا توجد طلبات سابقة.</p><a href="products.html" class="btn btn-primary" style="margin-top:12px;">تصفح المتجر</a></div>`;
      } else {
        ordersContainer.innerHTML = orders.map(o => `
          <div class="card" style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:10px;">
              <div>
                <strong>${window.escHtml(o.order_number)}</strong>
                <div style="font-size:12px;color:#64748b;">${new Date(o.created_at).toLocaleDateString("ar-EG")}</div>
              </div>
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="status-pill">${tr.orderStatuses[o.status] || o.status}</span>
                <strong style="color:#dc2626;">${Number(o.total_egp).toLocaleString()} ${tr.currency}</strong>
              </div>
            </div>
            ${o.payment_method ? `<div style="font-size:12px;color:#64748b;margin-bottom:8px;">طريقة الدفع: <strong>${window.escHtml(o.payment_method)}</strong></div>` : ""}
            ${o.tracking_number ? `<div class="alert alert-warn" style="padding:8px 12px;font-size:12px;margin-bottom:8px;">رقم التتبع: <strong>${window.escHtml(o.tracking_number)}</strong></div>` : ""}
            <div style="font-size:13px;">
              ${(o.order_items || []).map(it => `
                <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed #f1f5f9;">
                  <span>${window.escHtml(locale === "ar" ? it.product_name_ar : it.product_name_en)} × ${it.quantity}</span>
                  <div>
                    <strong>${Number(it.line_total_egp).toLocaleString()} ${tr.currency}</strong>
                    ${o.status === "delivered"
                      ? `<a href="product-details.html?slug=${encodeURIComponent(it.products?.slug || "")}" style="color:#dc2626;margin-inline-start:10px;font-weight:700;">★ قيّم</a>`
                      : ""}
                  </div>
                </div>`).join("")}
            </div>
          </div>`).join("");
      }
    }

    // =========================================================
    // HELPERS
    // =========================================================
    async function loadNotifications(db, userId, locale) {
      const list = document.getElementById("notifications-list");
      if (!list || !db) return;

      const { data: notifs } = await db
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (!notifs || notifs.length === 0) {
        list.innerHTML = `<p style="font-size:13px;color:#64748b;">لا توجد إشعارات جديدة.</p>`;
        return;
      }

      list.innerHTML = notifs.map(n => {
        const title = locale === "ar" ? (n.title_ar || "إشعار جديد") : (n.title_en || "New notification");
        const body = locale === "ar" ? (n.body_ar || "") : (n.body_en || "");
        const target = typeof n.link_url === "string" && n.link_url.startsWith("/") ? n.link_url : "#";
        return `
        <a href="${window.escHtml(target)}" style="display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #f1f5f9;text-decoration:none;color:inherit;${!n.is_read ? "background:#fffbeb;border-radius:8px;padding:10px;" : ""}">
          <span style="font-size:20px;">${target.includes("order") ? "📦" : "🔔"}</span>
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:${n.is_read ? "normal" : "700"};">${window.escHtml(title)}</div>
            <div style="font-size:12px;color:#475569;margin-top:3px;">${window.escHtml(body)}</div>
            <div style="font-size:11px;color:#94a3b8;margin-top:4px;">${new Date(n.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB")}</div>
          </div>
          ${!n.is_read ? `<span style="width:8px;height:8px;background:#dc2626;border-radius:50%;flex-shrink:0;margin-top:5px;"></span>` : ""}
        </a>`;
      }).join("");
    }

    function renderAddresses(addresses, db, userId) {
      const listEl = document.getElementById("saved-addresses-list");
      if (!listEl) return;
      listEl.innerHTML = (addresses || []).map(a => `
        <div class="card" style="padding:14px;position:relative;">
          <strong style="color:#0b172a;">${window.escHtml(a.label)}</strong>
          <button type="button" onclick="window.deleteAddress('${a.id}')" style="position:absolute;top:10px;left:10px;background:none;border:none;color:#dc2626;cursor:pointer;font-size:18px;">×</button>
          <div style="font-size:13px;color:#475569;margin-top:6px;line-height:1.6;">
            <div>${window.escHtml(a.street)}</div>
            <div>${window.escHtml(a.city)}، ${window.escHtml(a.gov)}</div>
            ${a.zip ? `<div>الرمز البريدي: ${window.escHtml(a.zip)}</div>` : ""}
          </div>
        </div>`).join("") || `<p style="font-size:13px;color:#64748b;grid-column:1/-1;">لا توجد عناوين محفوظة.</p>`;
    }

    function renderSavedCars(cars, active) {
      const listEl = document.getElementById("saved-cars-list");
      if (!listEl) return;
      listEl.innerHTML = (cars || []).map(c => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px;">
          <div>
            <strong>${window.escHtml(c.label)}</strong>
            <div style="font-size:12px;color:#64748b;">${c.year} • ${window.escHtml(c.engine_type)}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-sm ${active?.id === c.id ? "btn-primary" : "btn-navy"}" onclick="window.selectMyCar('${c.id}')">
              ${active?.id === c.id ? "✓ نشطة" : "تفعيل"}
            </button>
            <button type="button" class="btn btn-sm btn-outline" style="color:#dc2626;" onclick="window.deleteMyCar('${c.id}')">×</button>
          </div>
        </div>`).join("") || `<p style="font-size:13px;color:#64748b;">لا توجد سيارات محفوظة.</p>`;
    }
  });
})();
