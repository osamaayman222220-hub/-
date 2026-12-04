// CARAK roadside assistance request flow (uses existing roadside_requests schema).
(function(){
 const labels={towing:"ونش / سطحة",mechanic:"ميكانيكي طوارئ",tire_change:"تغيير إطار",battery_jump:"اشتراك / بطارية",fuel_delivery:"توصيل وقود",other:"مساعدة أخرى"};
 const statuses={pending:"قيد المراجعة",accepted:"تم قبول الطلب",on_the_way:"الفني في الطريق",in_progress:"جاري تنفيذ الخدمة",completed:"مكتمل",cancelled:"ملغي"};
 let coords=null;
 const $=id=>document.getElementById(id);
 function message(text,error){$("em-message").textContent=text;$("em-message").style.color=error?"#b91c1c":"#047857";}
 async function loadRequests(db,user){
  const box=$("emergency-my-requests");
  const {data,error}=await db.from("roadside_requests").select("id,service_type,location_text,status,quoted_price,created_at").eq("customer_id",user.id).order("created_at",{ascending:false}).limit(20);
  if(error){box.textContent="تعذر تحميل الطلبات حالياً.";return;}
  if(!data?.length){box.innerHTML='<p class="emergency-muted">لسه مفيش طلبات مساعدة.</p>';return;}
  box.innerHTML=data.map(r=>'<article class="emergency-item"><strong>'+window.escHtml(labels[r.service_type]||r.service_type)+'</strong><div>'+window.escHtml(r.location_text)+'</div><div class="emergency-muted">الحالة: '+window.escHtml(statuses[r.status]||r.status)+' · '+new Date(r.created_at).toLocaleString("ar-EG")+'</div>'+(r.quoted_price!=null?'<strong>'+Number(r.quoted_price).toLocaleString("ar-EG")+' ج.م</strong>':'<small class="emergency-muted">السعر لم يتحدد بعد</small>')+'</article>').join("");
 }
 document.addEventListener("DOMContentLoaded",async()=>{
  const db=window.carakDb;if(!db){$("emergency-my-requests").textContent="تعذر الاتصال بالخدمة.";return;}
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user){$("emergency-my-requests").textContent="سجل الدخول لعرض طلباتك."; $("emergency-form").addEventListener("submit",e=>{e.preventDefault();location.href="login.html?redirect=emergency.html";});return;}
  $("em-locate").addEventListener("click",()=>{
   if(!navigator.geolocation){$("em-gps-state").textContent="المتصفح لا يدعم تحديد الموقع.";return;}
   $("em-gps-state").textContent="جاري تحديد الموقع...";
   navigator.geolocation.getCurrentPosition(pos=>{coords={latitude:pos.coords.latitude,longitude:pos.coords.longitude};$("em-gps-state").textContent="تم تحديد موقعك. سيتم إرفاقه بالطلب.";},()=>{$("em-gps-state").textContent="لم نتمكن من تحديد الموقع. اكتب عنوانك يدوياً.";},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
  });
  $("emergency-form").addEventListener("submit",async e=>{
   e.preventDefault();const btn=$("em-submit");btn.disabled=true;message("جاري إرسال الطلب...");
   const payload={customer_id:user.id,service_type:$("em-type").value,description:$("em-description").value.trim()||null,location_text:$("em-location").value.trim(),latitude:coords?.latitude??null,longitude:coords?.longitude??null};
   const {error:insertError}=await db.from("roadside_requests").insert(payload);
   if(insertError){message("تعذر إرسال الطلب: "+insertError.message,true);btn.disabled=false;return;}
   $("emergency-form").reset();coords=null;$("em-gps-state").textContent="تقدر تبعت الطلب بعنوان يدوي لو مش حابب تشارك موقعك.";
   message("تم إرسال طلبك بنجاح. فريق كارك هيراجعه ويتواصل معاك لتأكيد التفاصيل.");await loadRequests(db,user);btn.disabled=false;
  });
  await loadRequests(db,user);
 });
})();