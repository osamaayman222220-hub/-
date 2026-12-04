// CARAK marketplace interactions: part requests, quotes, provider directory and maintenance reminders.
(function(){
 const $=id=>document.getElementById(id);let db,user,providerProfile;
 const esc=v=>window.escHtml(v==null?"":v);
 function status(msg,bad){const el=$("market-status");if(el){el.textContent=msg;el.style.background=bad?"#fee2e2":"#f1f5f9";el.style.color=bad?"#991b1b":"#334155";}}
 function fail(e){console.error("CARAK marketplace",e);status(e&&e.message?e.message:"حدث خطأ أثناء تحميل السوق.",true);}
 document.addEventListener("DOMContentLoaded",()=>init().catch(fail));
 async function init(){
  db=window.carakDb;if(!db){status("قاعدة البيانات غير متصلة. راجع إعدادات Supabase.",true);return;}
  const auth=await db.auth.getUser();if(auth.error)throw auth.error;user=auth.data.user;
  if(!user){status("سجّل الدخول لاستخدام الطلبات والعروض ومتابعة الصيانة.");return;}
  const p=await db.from("provider_profiles").select("id,provider_type,business_name,verification_status,is_active").eq("user_id",user.id).maybeSingle();if(p.error)throw p.error;providerProfile=p.data;
  document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".market-panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+b.dataset.tab));if(b.dataset.tab==="requests")loadRequests();if(b.dataset.tab==="providers")loadProviders();if(b.dataset.tab==="maintenance")loadReminders();}));
  $("part-request-form").addEventListener("submit",createRequest);$("maintenance-form").addEventListener("submit",createReminder);$("refresh-requests").addEventListener("click",loadRequests);
  status(providerProfile&&providerProfile.is_active&&providerProfile.verification_status==="approved"?"حساب تاجر معتمد: يمكنك إرسال عروض الأسعار.":"أهلاً بك في سوق كارك. إرسال العروض متاح للتجار المعتمدين فقط.");
  await Promise.all([loadRequests(),loadReminders()]);
 }
 async function uploadFile(file,folder){
  if(!file||!file.size)return null;if(file.size>8*1024*1024)throw new Error("حجم الملف يجب ألا يتجاوز 8 ميجابايت.");
  if(!/^(image\/|audio\/)/.test(file.type))throw new Error("نوع الملف غير مدعوم.");
  const name=file.name.replace(/[^\w.-]/g,"_").slice(-80),path=user.id+"/"+folder+"/"+Date.now()+"-"+name;
  const up=await db.storage.from("marketplace-requests").upload(path,file,{upsert:false,contentType:file.type});if(up.error)throw up.error;
  return db.storage.from("marketplace-requests").getPublicUrl(path).data.publicUrl;
 }
 async function createRequest(e){
  e.preventDefault();const form=e.currentTarget,d=new FormData(form);
  try{status("جاري إرسال طلبك...");const photo=await uploadFile(d.get("photo"),"photos"),voice=await uploadFile(d.get("voice"),"voice");
   const row={customer_id:user.id,vehicle_make:String(d.get("vehicle_make")).trim(),vehicle_model:String(d.get("vehicle_model")).trim(),vehicle_year:d.get("vehicle_year")?Number(d.get("vehicle_year")):null,part_name:String(d.get("part_name")).trim(),requested_condition:d.get("requested_condition"),city:String(d.get("city")).trim(),description:String(d.get("description")||"").trim(),image_urls:photo?[photo]:[],voice_url:voice};
   const result=await db.from("part_requests").insert(row);if(result.error)throw result.error;form.reset();status("تم إرسال طلبك. سيظهر للتجار المعتمدين لمدة 72 ساعة.");await loadRequests();document.querySelector('[data-tab="requests"]').click();
  }catch(e){fail(e);}
 }
 async function loadRequests(){
  if(!user)return;const res=await db.from("part_requests").select("*").in("status",["open","closed"]).order("created_at",{ascending:false}).limit(40);if(res.error)throw res.error;const requests=res.data||[],ids=requests.map(r=>r.id);let quotes=[];
  if(ids.length){const q=await db.from("part_request_quotes").select("id,request_id,provider_id,price_egp,condition,delivery_days,notes,status,provider_profiles(business_name,phone,user_id)").in("request_id",ids).order("price_egp");if(q.error)throw q.error;quotes=q.data||[];}
  const visible=requests.filter(r=>r.customer_id===user.id||(providerProfile&&providerProfile.is_active&&providerProfile.verification_status==="approved"));
  $("requests-list").innerHTML=visible.length?visible.map(r=>{const own=r.customer_id===user.id,qs=quotes.filter(q=>q.request_id===r.id);let media=(r.image_urls||[]).map(u=>'<a href="'+esc(u)+'" target="_blank" rel="noopener"><img class="market-media" src="'+esc(u)+'" alt="صورة القطعة"></a>').join("");if(r.voice_url)media+='<audio controls src="'+esc(r.voice_url)+'"></audio>';return '<article class="market-card"><h3>#'+esc(r.request_number)+' · '+esc(r.part_name)+'</h3><div class="market-muted">'+esc(r.vehicle_make)+' '+esc(r.vehicle_model)+' '+esc(r.vehicle_year||"")+' · '+esc(r.city)+'</div><p>'+esc(r.description)+'</p>'+media+'<div class="market-muted">الحالة: '+esc(r.status)+' · العروض: '+qs.length+'</div>'+(own?renderQuotes(r,qs):renderQuoteForm(r))+'<div id="thread-'+r.id+'"></div></article>';}).join(""):"<div class='market-card'>لا توجد طلبات متاحة حاليًا.</div>";
  for(const r of visible){if(r.customer_id===user.id)await renderThread(r,quotes.filter(q=>q.request_id===r.id));}
 }
 function renderQuotes(r,qs){if(!qs.length)return "<p class='market-muted'>لم تصل عروض حتى الآن.</p>";return qs.map(q=>'<div class="market-status"><strong>'+esc(q.provider_profiles&&q.provider_profiles.business_name||"تاجر")+'</strong> · '+Number(q.price_egp).toLocaleString("ar-EG")+' ج.م<br><small>'+esc(q.condition)+' · '+q.delivery_days+' يوم · '+esc(q.notes)+'</small>'+(q.status==="pending"&&r.status==="open"?'<button class="btn btn-primary btn-sm accept-quote" data-id="'+q.id+'">اختيار العرض</button>':'<b> '+esc(q.status)+'</b>')+'</div>').join("");}
 function renderQuoteForm(r){if(!providerProfile||!providerProfile.is_active||providerProfile.verification_status!=="approved"||r.status!=="open")return "";return '<form class="quote-form market-form" data-request="'+r.id+'"><input name="price" type="number" min="1" step=".01" required placeholder="السعر بالجنيه"><select name="condition"><option value="new">جديد</option><option value="used">مستعمل</option><option value="refurbished">مجدد</option></select><input name="days" type="number" min="0" max="90" value="1" required placeholder="مدة التوصيل بالأيام"><input name="notes" maxlength="500" placeholder="ملاحظات"><button class="btn btn-primary btn-sm">إرسال عرض</button></form>";}
 async function renderThread(r,qs){
  const box=$("thread-"+r.id),accepted=qs.find(q=>q.status==="accepted");if(!box||!accepted||!accepted.provider_profiles||!accepted.provider_profiles.user_id)return;
  const recipient=accepted.provider_profiles.user_id,m=await db.from("marketplace_messages").select("*").eq("request_id",r.id).order("created_at").limit(50);if(m.error)throw m.error;
  box.innerHTML="<h4>محادثة الطلب</h4><div class='market-chat'>"+(m.data||[]).map(x=>'<div class="market-msg '+(x.sender_id===user.id?"mine":"")+'">'+esc(x.body)+'</div>').join("")+"</div><form class='chat-form' data-request='"+r.id+"' data-recipient='"+recipient+"'><input name='body' maxlength='2000' required placeholder='اكتب رسالتك'><button class='btn btn-sm btn-primary'>إرسال</button></form>";
 }
 document.addEventListener("submit",async e=>{
  if(e.target.matches(".quote-form")){e.preventDefault();const f=e.target,d=new FormData(f);try{const r=await db.from("part_request_quotes").insert({request_id:f.dataset.request,provider_id:providerProfile.id,price_egp:Number(d.get("price")),condition:d.get("condition"),delivery_days:Number(d.get("days")),notes:String(d.get("notes")||"").trim()});if(r.error)throw r.error;status("تم إرسال عرض السعر.");await loadRequests();}catch(x){fail(x);}}
  if(e.target.matches(".chat-form")){e.preventDefault();const f=e.target,d=new FormData(f);try{const r=await db.from("marketplace_messages").insert({request_id:f.dataset.request,sender_id:user.id,recipient_id:f.dataset.recipient,body:String(d.get("body")).trim()});if(r.error)throw r.error;await loadRequests();}catch(x){fail(x);}}
 });
 document.addEventListener("click",async e=>{const b=e.target.closest(".accept-quote");if(!b)return;try{const r=await db.rpc("accept_part_request_quote",{p_quote_id:b.dataset.id});if(r.error)throw r.error;status("تم اختيار العرض وإغلاق الطلب أمام عروض جديدة.");await loadRequests();}catch(x){fail(x);}});
 async function loadProviders(){
  const r=await db.from("provider_profiles").select("id,business_name,provider_type,description,phone,city,address,latitude,longitude,specialties,supported_makes").eq("is_active",true).eq("verification_status","approved").order("business_name").limit(100);if(r.error)throw r.error;
  $("providers-list").innerHTML=r.data&&r.data.length?r.data.map(p=>{const loc=p.latitude!=null&&p.longitude!=null?p.latitude+","+p.longitude:[p.address,p.city].filter(Boolean).join(" ");const map="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(loc);return '<article class="market-card"><h3>'+esc(p.business_name)+'</h3><p>'+esc(p.description)+'</p><div class="market-muted">'+esc(p.city)+' · '+esc(p.provider_type)+'</div><p>'+esc((p.specialties||[]).join("، "))+'</p><p class="market-muted">'+esc((p.supported_makes||[]).join("، "))+'</p><a class="market-map" href="'+map+'" target="_blank" rel="noopener">📍 افتح الموقع على الخريطة</a>'+(p.phone?'<div dir="ltr">'+esc(p.phone)+'</div>':"")+'</article>';}).join(""):"<div class='market-card'>لا توجد حسابات تجار وورش معتمدة ومفعلة للعرض بعد.</div>";
 }
 async function createReminder(e){
  e.preventDefault();const f=e.currentTarget,d=new FormData(f),last=d.get("last_service_odometer")?Number(d.get("last_service_odometer")):null,interval=d.get("interval_km")?Number(d.get("interval_km")):null;
  try{const r=await db.from("maintenance_reminders").insert({user_id:user.id,item_name:String(d.get("item_name")).trim(),interval_km:interval,last_service_odometer:last,next_due_odometer:last!==null&&interval!==null?last+interval:null,due_date:d.get("due_date")||null,notes:String(d.get("notes")||"").trim()});if(r.error)throw r.error;f.reset();status("تم حفظ تذكير الصيانة.");await loadReminders();}catch(x){fail(x);}
 }
 async function loadReminders(){if(!user)return;const r=await db.from("maintenance_reminders").select("*").order("due_date",{ascending:true,nullsFirst:false});if(r.error)throw r.error;$("maintenance-list").innerHTML=r.data&&r.data.length?r.data.map(x=>'<article class="market-card"><h3>'+esc(x.item_name)+'</h3><p class="market-muted">'+(x.next_due_odometer!==null?"عند "+Number(x.next_due_odometer).toLocaleString("ar-EG")+" كم":"")+(x.due_date?" · "+esc(x.due_date):"")+'</p><p>'+esc(x.notes)+'</p></article>').join(""):"<div class='market-card'>لم تضف تذكيرات صيانة بعد.</div>";}
})();