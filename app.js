'use strict';
const SB_URL='https://fpjaupjwikaaxehcqprk.supabase.co',SB_KEY='sb_publishable_b_EiVWdAwTJDk-IGufOEBw_AzUMObDT',TS_KEY='0x4AAAAAAFRT2YVtaGHaOlpq';
// رابط استعادة كلمة المرور: نلتقطه قبل أن تمسحه مكتبة الدخول
const RECOVERY=/type=recovery/.test(location.hash)||/[?&]reset=1/.test(location.search);
const OLDHASH=/#[^#]*#.*access_token=/.test(location.hash)?new URLSearchParams(location.hash.split('#').pop()):null;
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const P=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={
 home:P('<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>'),
 building:P('<path d="M4 21V5l8-3v19M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M2 21h20"/>'),
 heart:P('<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>'),
 search:P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
 check:P('<path d="M20 6L9 17l-5-5"/>'),
 mail:P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
 list:P('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
 clock:P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 shield:P('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>'),
 plus:P('<path d="M12 5v14M5 12h14"/>'),
 lock:P('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
 grid:P('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
 out:P('<path d="M10 4H5a1 1 0 00-1 1v14a1 1 0 001 1h5M14 8l4 4-4 4M18 12H9"/>'),
 login:P('<path d="M14 4h5a1 1 0 011 1v14a1 1 0 01-1 1h-5M10 8l4 4-4 4M14 12H4"/>'),
 user:P('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>'),
 hand:P('<path d="M8 12l3 3a2 2 0 003 0l5-5M3 11l4-4 3 2 3-2 4 4M3 11l5 5M21 11l-4 4"/>'),
 apps:P('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>')
};
const CITIES=['الرياض','جدة','مكة المكرمة','المدينة المنورة','الدمام','الخبر','الأحساء','حفر الباطن','الطائف','أبها','خميس مشيط','القصيم','تبوك','حائل','جازان','نجران','الباحة','الجوف','الحدود الشمالية','أخرى'];
const NEEDS=['اضطراب طيف التوحد','تأخر النطق والتواصل','صعوبات التعلم','فرط الحركة وتشتت الانتباه','الشلل الدماغي','متلازمة داون','تأخر نمائي عام','أخرى'];
const SERVICES=['التقييم والتشخيص','علاج النطق والتخاطب','العلاج الوظيفي','العلاج الطبيعي','تعديل السلوك','التربية الخاصة','التدخل المبكر','الإرشاد الأسري'];
const AGES=['أقل من 3 سنوات','3 - 6 سنوات','7 - 12 سنة','13 - 18 سنة'];
const FUND=['ممولة من الجمعية','تحتاج ممولاً','تأمين صحي','على نفقة الأسرة'];
const KIND={center:'مركز تأهيل',charity:'جمعية'};
const OST={pending:['بانتظار الاعتماد','gd'],active:['معتمدة','v'],rejected:['مرفوضة','bad'],suspended:['موقوفة','']};
const CST={open:['مفتوحة','bl'],matched:['تم الربط','v'],closed:['مغلقة','']};
const FST={'جديد':'bl','مقبول':'v','معتذر عنه':'bad'};
const ERR={ONLY_FAMILIES:'هذه الخدمة لحسابات الأسر',NOT_YOUR_CHILD:'هذا الطفل ليس في حسابك',BAD_TARGET:'الجهة غير متاحة',NEED_CENTER:'يجب أن يكون الطفل مقبولاً في المركز المختار',NOT_ENROLLED:'الطفل غير مسجل في مركزكم',NOT_ALLOWED:'غير مسموح',ALREADY_ORG:'هذا الحساب مسجل كجهة',ALREADY_FAMILY:'هذا الحساب مسجل كأسرة',rafeeq_requests_open_uq:'أرسلت طلباً لهذه الجهة من قبل وهو قيد المراجعة',ORG_NOT_ACTIVE:'جهتك لم تُعتمد بعد',ONLY_CENTERS:'تقديم العروض للمراكز فقط',CASE_NOT_OPEN:'الحالة لم تعد مفتوحة',NOT_OWNER:'هذه الحالة ليست لجهتك','duplicate key':'قدّمت عرضاً على هذه الحالة من قبل','Invalid login credentials':'البريد أو كلمة المرور غير صحيحة','Email not confirmed':'لم تؤكد بريدك بعد. افتح رسالة التأكيد في بريدك','User already registered':'هذا البريد مسجل من قبل. سجّل الدخول','captcha':'أكمل التحقق (أنا لست روبوتاً) ثم أعد المحاولة'};
const msgOf=e=>{const m=(e&&(e.message||e.error_description))||String(e);for(const k in ERR)if(m.includes(k))return ERR[k];return 'حدث خطأ: '+m};
const WM='<span class="wm"><span class="n">رفيـ</span><span class="b">ـق</span></span>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const app=$('#app');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),3200)};
const fmt=d=>{if(!d)return '';try{return new Date(d).toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
const empty=(t,s)=>`<div class="empty"><b>${t}</b>${s||''}</div>`;
const stat=(icn,l,n,g)=>`<div class="stat"><span class="ico ${g?'gd':''}">${IC[icn]}</span><div><small>${l}</small><b>${n}</b></div></div>`;
const busy=(b,on)=>{if(!b)return;b.disabled=on;if(on){b._t=b.innerHTML;b.textContent='لحظة…'}else if(b._t)b.innerHTML=b._t};
const opts=(arr,sel)=>arr.map(x=>`<option ${x===sel?'selected':''}>${x}</option>`).join('');
const closeModal=()=>$('#modal').classList.remove('on');
const modal=h=>{$('#mbox').innerHTML=h;$('#modal').classList.add('on')};

let capTok='',capId=null;
function capMount(id){capTok='';capId=null;const go=()=>{const el=document.getElementById(id);if(!el)return;try{capId=turnstile.render(el,{sitekey:TS_KEY,language:'ar',callback:t=>{capTok=t},'expired-callback':()=>{capTok=''}})}catch(e){}};window.turnstile?go():setTimeout(()=>capMount(id),300)}
function capReset(){capTok='';try{window.turnstile&&turnstile.reset(capId)}catch(e){}}

/* الحالة */
const S={user:null,org:null,fam:null,admin:false,role:'guest'};
async function loadMe(){
 const {data:{session}}=await sb.auth.getSession();
 S.user=session?session.user:null;S.org=null;S.fam=null;S.admin=false;
 if(S.user){const [o,a,f]=await Promise.all([sb.from('rafeeq_orgs').select('*').eq('id',S.user.id).maybeSingle(),sb.from('rafeeq_admins').select('user_id').eq('user_id',S.user.id).maybeSingle(),sb.from('rafeeq_families').select('*').eq('id',S.user.id).maybeSingle()]);S.org=o.data;S.admin=!!a.data;S.fam=f.data}
 S.role=!S.user?'guest':S.admin?'admin':S.fam?'family':!S.org?'new':S.org.status!=='active'?'pending':S.org.kind;
}
const myName=()=>S.admin?'مشرف رفيق':(S.fam&&S.fam.name)||(S.org&&S.org.name)||(S.user&&S.user.email.split('@')[0])||'';

const orgCard=o=>`<article class="card" data-go="org-${o.id}" tabindex="0"><div class="ctop"><span class="ico">${IC.building}</span><div><div class="ctype">${KIND[o.kind]}</div><div class="ccity">${esc(o.city)}</div></div></div>
 <h4>${esc(o.name)}</h4><p>${esc(o.about||'')}</p><div class="cfoot" style="flex-wrap:wrap;justify-content:flex-start">${(o.services||[]).slice(0,3).map(x=>`<span class="badge bl">${esc(x)}</span>`).join('')}${(o.services||[]).length>3?`<span class="badge">+${o.services.length-3}</span>`:''}</div></article>`;
const caseItem=(k,acts)=>`<div class="item"><span class="ico gd">${IC.heart}</span><div class="main"><h4><a href="#case-${k.id}">${esc(k.title)}</a></h4><div class="meta"><span class="badge ${CST[k.status][1]}">${CST[k.status][0]}</span><span class="badge">${esc(k.need)}</span><span>${esc(k.age_group)} · ${esc(k.city)} · ${esc(k.funding)} · ${fmt(k.created_at)}</span></div></div>${acts||''}</div>`;

/* ===== عام ===== */
async function landing(){
 const {data}=await sb.from('rafeeq_orgs').select('*').eq('status','active').eq('kind','center').order('created_at',{ascending:false}).limit(6);const C=data||[];
 app.innerHTML=`<section class="hero"><div class="wrap hgrid">
  <div><h1 style="margin:0"><span class="plate">${WM}</span></h1><div class="tagl">رفيق الدرب لكل أسرة لديها طفل يحتاج دعماً</div>
   <p class="lead">نربط الأسر بالجمعيات الخيرية ومراكز تأهيل الأطفال ذوي الاحتياجات النمائية: التوحد، وتأخر النطق، وصعوبات التعلم وغيرها. الأسرة تجد المركز المناسب وتطلب الدعم، والمركز يتابع تقدّم الطفل.</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap">${S.role==='guest'?'<a class="btn g" href="#signup">سجّل الآن</a>':'<a class="btn g" href="#home">لوحتي</a>'}<a class="btn o" href="#centers">دليل المراكز</a></div></div>
  <div class="panel"><h3>لمن رفيق؟</h3>
   <div class="mini" style="cursor:default"><span class="ico">${IC.user}</span><span style="flex:1"><b>الأسر</b><small>تسجّل طفلها، وتطلب الالتحاق بمركز، وتطلب دعماً من جمعية، وتتابع تقارير الجلسات.</small></span></div>
   <div class="mini" style="cursor:default"><span class="ico gd">${IC.heart}</span><span style="flex:1"><b>الجمعيات الخيرية</b><small>تعرض حالات الأطفال دون أسماء، وتستقبل عروض المراكز وتختار الأنسب.</small></span></div>
   <div class="mini" style="cursor:default"><span class="ico">${IC.building}</span><span style="flex:1"><b>مراكز التأهيل</b><small>تصل إلى الحالات المحتاجة، وتحيل الحالات التي لا تخدمها إلى مراكز أخرى.</small></span></div>
   <div class="mini" style="cursor:default"><span class="ico">${IC.shield}</span><span style="flex:1"><b>خصوصية الطفل أولاً</b><small>بيانات الطفل لا يراها إلا من ترسل له الأسرة طلباً، والتواصل يُفتح بعد القبول فقط.</small></span></div></div>
 </div></section>
 <section class="band"><div class="wrap"><div class="sh"><div><h2>كيف يعمل رفيق؟</h2><p>أربع خطوات، وكل جهة يعتمدها فريق إتقان قبل أن تعمل.</p></div></div>
  <div class="steps">
   <div class="step"><div class="num">١</div><b>سجّل جهتك</b><p>جمعية أو مركز تأهيل، ونراجع بياناتك ونعتمدها.</p></div>
   <div class="step"><div class="num">٢</div><b>اعرض الحالة</b><p>نوع الاحتياج والعمر والمدينة والتمويل، دون أي بيانات شخصية للطفل.</p></div>
   <div class="step"><div class="num">٣</div><b>تصلك العروض</b><p>المراكز المعتمدة تقدّم عروضها، وأنت تختار.</p></div>
   <div class="step"><div class="num">٤</div><b>تواصلوا مباشرة</b><p>بعد القبول تظهر بيانات التواصل للطرفين.</p></div>
  </div></div></section>
 ${C.length?`<section class="band"><div class="wrap"><div class="sh"><div><h2>مراكز في الشبكة</h2></div><a class="more" href="#centers">الدليل كاملاً ←</a></div><div class="cards">${C.map(orgCard).join('')}</div></div></section>`:''}`;
}
let CF={city:'',svc:''};
async function centers(){
 app.innerHTML=`<section class="phead"><div class="wrap"><h1>دليل المراكز</h1><p>مراكز التأهيل المعتمدة في رفيق.</p></div></section>
 <div class="wrap"><div class="fbar"><select id="cC"><option value="">كل المدن</option>${opts(CITIES,CF.city)}</select><select id="cS"><option value="">كل الخدمات</option>${opts(SERVICES,CF.svc)}</select></div><div class="cards" id="res"><div class="loading">جارٍ التحميل…</div></div></div>`;
 const {data}=await sb.from('rafeeq_orgs').select('*').eq('status','active').eq('kind','center').order('name');const all=data||[];
 const run=()=>{const r=all.filter(o=>(!CF.city||o.city===CF.city)&&(!CF.svc||(o.services||[]).includes(CF.svc)));$('#res').innerHTML=r.length?r.map(orgCard).join(''):`<div style="grid-column:1/-1">${empty(all.length?'لا توجد مراكز مطابقة':'لم تنضم مراكز بعد','')}</div>`};
 $('#cC').onchange=e=>{CF.city=e.target.value;run()};$('#cS').onchange=e=>{CF.svc=e.target.value;run()};run();
}
async function orgPage(id){
 const [{data:o},{data:c}]=await Promise.all([sb.from('rafeeq_orgs').select('*').eq('id',id).maybeSingle(),sb.from('rafeeq_contacts').select('*').eq('org_id',id).maybeSingle()]);
 if(!o){app.innerHTML=`<div class="wrap band">${empty('الجهة غير موجودة','')}</div>`;return}
 app.innerHTML=`<div class="wrap" style="padding-top:26px"><a href="#centers" class="back">→ رجوع</a>
 <div class="meta" style="margin:0"><span class="badge gd">${KIND[o.kind]}</span>${o.status!=='active'?`<span class="badge ${OST[o.status][1]}">${OST[o.status][0]}</span>`:''}</div>
 <h1 style="margin:10px 0 8px">${esc(o.name)}</h1><p style="color:var(--onbm);margin:0">${esc(o.city)}</p>
 <div class="dgrid"><div>${o.about?`<div class="box"><h3>نبذة</h3><p style="margin:0;white-space:pre-line">${esc(o.about)}</p></div>`:''}
  ${(o.services||[]).length?`<div class="box"><h3>الخدمات</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${o.services.map(x=>`<span class="badge bl">${esc(x)}</span>`).join('')}</div></div>`:''}
  ${o.insurers?`<div class="box"><h3>شركات التأمين المتعاقد معها</h3><p style="margin:0">${esc(o.insurers)}</p></div>`:''}</div>
 <aside class="side"><div class="box">${c?`<h3>التواصل</h3><dl class="kv" style="margin:0">${c.person?`<dt>المسؤول</dt><dd>${esc(c.person)}</dd>`:''}${c.phone?`<dt>الجوال</dt><dd dir="ltr" style="text-align:right">${esc(c.phone)}</dd>`:''}${c.email?`<dt>البريد</dt><dd dir="ltr" style="text-align:right">${esc(c.email)}</dd>`:''}</dl>`:`<div class="lock"><span class="ico">${IC.lock}</span><div style="font-size:14px">بيانات التواصل تظهر بعد قبول عرض بين الجهتين.</div></div>`}</div></aside></div></div>`;
}

/* ===== الدخول ===== */
function authPage(mode){
 if(S.user&&mode!=='reset'){location.hash='home';return}
 const tabs=`<div class="tabs"><button data-go="login" class="${mode==='login'?'on':''}">الدخول</button><button data-go="signup" class="${mode==='signup'?'on':''}">حساب جديد</button></div>`;
 let f='';
 if(mode==='login')f=`<form id="aF"><label class="l" for="ae">البريد الإلكتروني</label><input id="ae" type="email" required dir="ltr"><label class="l" for="ap">كلمة المرور</label><input id="ap" type="password" required dir="ltr"><div class="cap" id="cap"></div><button class="btn n" style="width:100%;margin-top:6px">دخول</button><div class="err" id="aE"></div><p style="text-align:center;font-size:14px;margin:6px 0 0"><a href="#forgot" style="color:var(--blue)">نسيت كلمة المرور؟</a></p></form>`;
 if(mode==='signup')f=`<form id="aF"><label class="l">نوع الحساب</label><div class="roles"><button type="button" class="opt on" data-kind="charity"><span class="ico gd">${IC.heart}</span><b>جمعية خيرية</b></button><button type="button" class="opt" data-kind="center"><span class="ico">${IC.building}</span><b>مركز تأهيل</b></button><button type="button" class="opt" data-kind="family"><span class="ico">${IC.user}</span><b>أسرة طفل</b></button></div>
  <div id="soW"><label class="l" for="so">اسم الجهة</label><input id="so" required minlength="2" maxlength="150"></div>
  <div class="g2"><div><label class="l" for="sc">المدينة</label><select id="sc">${opts(CITIES,'الرياض')}</select></div><div><label class="l" for="sph">جوال التواصل</label><input id="sph" required dir="ltr" maxlength="20"></div></div>
  <label class="l" for="sn" id="snL">اسم المسؤول</label><input id="sn" required maxlength="80">
  <label class="l" for="se">البريد الإلكتروني</label><input id="se" type="email" required dir="ltr">
  <label class="l" for="sp">كلمة المرور</label><input id="sp" type="password" required minlength="8" dir="ltr"><div class="hint">8 أحرف على الأقل</div>
  <label class="check"><input type="checkbox" required> <span id="ackT">أقرّ بأن رفيق وسيط تعريفي لا يقدّم خدمات علاجية، وألتزم بعدم نشر أي بيانات شخصية للأطفال.</span></label>
  <div class="cap" id="cap"></div><button class="btn p" style="width:100%;margin-top:6px" id="sbB">تسجيل الجهة</button><div class="err" id="aE"></div></form>`;
 if(mode==='forgot')f=`<form id="aF"><h3 style="margin:0">استعادة كلمة المرور</h3><label class="l" for="ae">البريد الإلكتروني</label><input id="ae" type="email" required dir="ltr"><div class="cap" id="cap"></div><button class="btn n" style="width:100%;margin-top:6px">إرسال الرابط</button><div class="err" id="aE"></div></form>`;
 if(mode==='reset')f=`<form id="aF"><h3 style="margin:0">كلمة مرور جديدة</h3><label class="l" for="np">كلمة المرور الجديدة</label><input id="np" type="password" required minlength="8" dir="ltr"><button class="btn n" style="width:100%;margin-top:16px">حفظ</button><div class="err" id="aE"></div></form>`;
 app.innerHTML=`<div class="wrap"><div class="auth"><div style="text-align:center;margin-bottom:18px"><span class="plate" style="font-size:40px">${WM}</span></div><div class="box">${mode==='login'||mode==='signup'?tabs:''}${f}</div>${mode==='login'?'<p class="note">لديك حساب في منصات إتقان؟ ادخل بالبريد وكلمة المرور نفسيهما.</p>':''}</div></div>`;
 if(mode!=='reset')capMount('cap');
 let kind='charity';
 document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;document.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('on',x===b));
  const F=kind==='family',so=$('#so');if(so){$('#soW').style.display=F?'none':'';so.required=!F;$('#snL').textContent=F?'اسم ولي الأمر':'اسم المسؤول';$('#sbB').textContent=F?'إنشاء حساب الأسرة':'تسجيل الجهة';$('#ackT').textContent=F?'أقرّ بأن رفيق وسيط تعريفي لا يقدّم خدمات علاجية، وأن بيانات طفلي لا تظهر إلا للجهات التي أرسل لها طلباً بنفسي.':'أقرّ بأن رفيق وسيط تعريفي لا يقدّم خدمات علاجية، وألتزم بعدم نشر أي بيانات شخصية للأطفال.'}});
 const E=m=>{$('#aE').textContent=m||''};
 $('#aF').onsubmit=async e=>{e.preventDefault();E('');const b=e.submitter;busy(b,1);
  try{
   if(mode==='login'){const {error}=await sb.auth.signInWithPassword({email:$('#ae').value.trim(),password:$('#ap').value,options:{captchaToken:capTok}});capReset();if(error)throw error;await loadMe();location.hash='home'}
   else if(mode==='signup'){
    const {data,error}=await sb.auth.signUp({email:$('#se').value.trim(),password:$('#sp').value,options:{captchaToken:capTok,emailRedirectTo:location.origin+'/',data:{app:'rafeeq',kind,org_name:kind==='family'?'':$('#so').value.trim(),city:$('#sc').value,phone:$('#sph').value.trim(),full_name:$('#sn').value.trim()}}});capReset();
    if(error)throw error;if(data.user&&data.user.identities&&data.user.identities.length===0)throw new Error('User already registered');
    if(data.session){await loadMe();location.hash='home'}
    else app.innerHTML=`<div class="wrap"><div class="gate box"><span class="ico" style="margin:0 auto 12px">${IC.mail}</span><h2 style="margin:0 0 6px">تحقق من بريدك</h2><p style="color:var(--mut)">أرسلنا رسالة تأكيد. افتحها لتفعيل الحساب، ثم ادخل.${kind==='family'?' بعدها أضف طفلك.':' بعدها يراجع فريق إتقان بيانات جهتك ويعتمدها.'}</p><a class="btn n" href="#login">الدخول</a></div></div>`;
   }else if(mode==='forgot'){const {error}=await sb.auth.resetPasswordForEmail($('#ae').value.trim(),{redirectTo:location.origin+'/?reset=1',captchaToken:capTok});capReset();if(error)throw error;toast('أرسلنا الرابط إلى بريدك');location.hash='login'}
   else{const {error}=await sb.auth.updateUser({password:$('#np').value});if(error)throw error;toast('حُفظت كلمة المرور');await loadMe();location.hash='home'}
  }catch(err){E(msgOf(err))}finally{busy(b,0)}};
}
function registerOrg(){
 app.innerHTML=`<div class="wrap"><div class="auth"><div class="box"><h2 style="margin:0 0 6px">سجّل جهتك في رفيق</h2><p style="color:var(--mut);margin:0">حسابك من منصات إتقان. أكمل بيانات الجهة لنعتمدها.</p>
 <form id="rF"><label class="l">نوع الجهة</label><div class="roles"><button type="button" class="opt on" data-kind="charity"><span class="ico gd">${IC.heart}</span><b>جمعية خيرية</b></button><button type="button" class="opt" data-kind="center"><span class="ico">${IC.building}</span><b>مركز تأهيل</b></button></div>
 <label class="l" for="rn">اسم الجهة</label><input id="rn" required minlength="2" maxlength="150"><div class="g2"><div><label class="l" for="rc">المدينة</label><select id="rc">${opts(CITIES,'الرياض')}</select></div><div><label class="l" for="rp">جوال التواصل</label><input id="rp" required dir="ltr"></div></div>
 <button class="btn p" style="width:100%;margin-top:18px">تسجيل</button></form><p class="note"><a href="#family-signup" style="color:var(--blue)">← أنا ولي أمر طفل</a></p></div></div></div>`;
 let kind='charity';document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;document.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('on',x===b))});
 $('#rF').onsubmit=async e=>{e.preventDefault();const {error}=await sb.rpc('rafeeq_register',{p_kind:kind,p_name:$('#rn').value.trim(),p_city:$('#rc').value,p_phone:$('#rp').value.trim()});if(error)return toast(msgOf(error));await loadMe();route()};
}

/* ===== ملف الجهة ===== */
async function profile(){
 const {data:c}=await sb.from('rafeeq_contacts').select('*').eq('org_id',S.user.id).maybeSingle();const o=S.org;const isC=o.kind==='center';
 app.innerHTML=`<div class="wrap"><section class="phead"><h1>ملف الجهة</h1><p>${isC?'هذه البيانات تظهر في دليل المراكز، عدا بيانات التواصل.':'بيانات جمعيتك. بيانات التواصل لا تظهر إلا لمن تقبل عرضه.'}</p></section>
 <form id="pF" class="box" style="margin-top:20px;max-width:760px">
 <div class="g2"><div><label class="l" for="pn">اسم الجهة</label><input id="pn" required value="${esc(o.name)}"></div><div><label class="l" for="pc">المدينة</label><select id="pc">${opts(CITIES,o.city)}</select></div></div>
 <label class="l" for="pl">رقم الترخيص ${isC?'من الجهة المختصة':'من المركز الوطني لتنمية القطاع غير الربحي'}</label><input id="pl" value="${esc(o.license_no||'')}">
 ${isC?`<label class="l">الخدمات التي يقدمها المركز</label><div style="display:flex;gap:8px;flex-wrap:wrap" id="svc">${SERVICES.map(x=>`<label class="check" style="margin:0;border:1px solid var(--line);border-radius:999px;padding:4px 12px"><input type="checkbox" value="${x}" ${(o.services||[]).includes(x)?'checked':''}> ${x}</label>`).join('')}</div>
 <label class="l" for="pi">شركات التأمين المتعاقد معها</label><input id="pi" value="${esc(o.insurers||'')}" placeholder="مثال: بوبا، التعاونية...">`:''}
 <label class="l" for="pa">نبذة</label><textarea id="pa" maxlength="1500">${esc(o.about||'')}</textarea>
 <h3 style="margin-top:22px">التواصل</h3><div class="g2"><div><label class="l" for="cp">اسم المسؤول</label><input id="cp" value="${esc(c&&c.person||'')}"></div><div><label class="l" for="ch">الجوال</label><input id="ch" dir="ltr" value="${esc(c&&c.phone||'')}"></div></div>
 <label class="l" for="cm">بريد التواصل</label><input id="cm" dir="ltr" type="email" value="${esc(c&&c.email||'')}">
 <div class="wnav"><span></span><button class="btn p">حفظ</button></div></form></div>`;
 $('#pF').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);
  const row={name:$('#pn').value.trim(),city:$('#pc').value,license_no:$('#pl').value.trim()||null,about:$('#pa').value.trim()||null};
  if(isC){row.services=[...document.querySelectorAll('#svc input:checked')].map(x=>x.value);row.insurers=$('#pi').value.trim()||null}
  const r1=await sb.from('rafeeq_orgs').update(row).eq('id',S.user.id);
  const r2=await sb.from('rafeeq_contacts').update({person:$('#cp').value.trim()||null,phone:$('#ch').value.trim()||null,email:$('#cm').value.trim()||null}).eq('org_id',S.user.id);
  busy(b,0);if(r1.error||r2.error)return toast(msgOf(r1.error||r2.error));await loadMe();toast('حُفظ الملف');route()};
}
function pendingHome(){
 const o=S.org;
 app.innerHTML=`<div class="wrap"><div class="gate box"><span class="ico ${o.status==='pending'?'gd':''}" style="margin:0 auto 12px">${o.status==='pending'?IC.clock:IC.lock}</span>
 <h2 style="margin:0 0 6px">${o.status==='pending'?'جهتك بانتظار اعتماد فريق إتقان':o.status==='rejected'?'لم تُعتمد جهتك':'جهتك موقوفة'}</h2>
 <p style="color:var(--mut)">${o.status==='pending'?'أكمل ملف الجهة (رقم الترخيص والنبذة'+(o.kind==='center'?' والخدمات':'')+') ليسرع الاعتماد. يصلك بريد عند الاعتماد.':esc(o.admin_note||'تواصل مع إتقان للاستفسار.')}</p>
 <a class="btn p" href="#profile">إكمال ملف الجهة</a></div></div>`;
}

/* ===== الحالات ===== */
async function myCases(){const {data}=await sb.from('rafeeq_cases').select('*').eq('org',S.user.id).order('created_at',{ascending:false});return data||[]}
async function incoming(){const {data}=await sb.from('rafeeq_offers').select('*,k:rafeeq_cases!inner(id,title,org),c:rafeeq_orgs!rafeeq_offers_center_fkey(id,name,city)').eq('k.org',S.user.id).order('created_at',{ascending:false});return data||[]}
const offerItem=(f,acts)=>`<div class="item"><span class="ico">${IC.building}</span><div class="main"><h4><a href="#org-${f.center}">${esc(f.c&&f.c.name)}</a> <span class="badge">${esc(f.c&&f.c.city)}</span></h4><p style="white-space:pre-line">«${esc(f.msg)}»</p>${f.price_note?`<p>التكلفة: ${esc(f.price_note)}</p>`:''}<div class="meta"><span class="badge ${FST[f.status]}">${esc(f.status)}</span><span>على: <a href="#case-${f.case_id}" style="color:var(--blue)">${esc(f.k&&f.k.title)}</a> · ${fmt(f.created_at)}</span></div></div>
 ${acts&&f.status==='جديد'?`<div class="acts"><button class="btn okb s" data-fok="${f.id}">${IC.check} قبول</button><button class="btn badb s" data-fno="${f.id}">اعتذار</button></div>`:f.status==='مقبول'?`<a class="btn okb s" href="#org-${f.center}">بيانات التواصل</a>`:''}</div>`;
async function orgHome(){
 const isC=S.org.kind==='center';
 const [mine,inc]=await Promise.all([myCases(),incoming()]);
 let open=[],my=[];
 if(isC){const [a,b]=await Promise.all([sb.from('rafeeq_cases').select('*').eq('status','open').neq('org',S.user.id).order('created_at',{ascending:false}).limit(5),sb.from('rafeeq_offers').select('id,status').eq('center',S.user.id)]);open=a.data||[];my=b.data||[]}
 app.innerHTML=`<div class="wrap">
 <div class="welcome"><span class="av ${isC?'investor':'owner'}">${esc(myName()[0]||'')}</span><div><h1>${esc(myName())}</h1><p>${KIND[S.org.kind]} · ${esc(S.org.city)}</p></div><div class="acts"><a class="btn g" href="#new-case">${IC.plus} ${isC?'إحالة حالة':'إضافة حالة'}</a></div></div>
 <div class="stats">${stat('list',isC?'حالات أحلتها':'حالاتي',mine.length)}${stat('mail','عروض جديدة واردة',inc.filter(f=>f.status==='جديد').length,1)}${isC?stat('heart','حالات مفتوحة في الشبكة',open.length)+stat('check','عروضي المقبولة',my.filter(f=>f.status==='مقبول').length,1):stat('check','حالات تم ربطها',mine.filter(k=>k.status==='matched').length,1)+stat('building','العروض المقبولة',inc.filter(f=>f.status==='مقبول').length)}</div>
 <div class="two"><div>${isC?`<div class="sh"><h2 style="font-size:22px">أحدث الحالات المفتوحة</h2><a class="more" href="#open">الكل ←</a></div><div class="list" style="margin-bottom:24px">${open.length?open.map(k=>caseItem(k)).join(''):empty('لا توجد حالات مفتوحة الآن')}</div>`:''}
  <div class="sh"><h2 style="font-size:22px">العروض الواردة</h2><a class="more" href="#offers">الكل ←</a></div><div class="list">${inc.length?inc.slice(0,3).map(f=>offerItem(f,1)).join(''):empty('لا توجد عروض بعد',isC?'تصلك عند إحالة حالة.':'أضف حالة لتصلك عروض المراكز.')}</div></div>
 <div class="box"><h3>${isC?'حالاتي المحالة':'حالاتي'}</h3><div class="list">${mine.length?mine.slice(0,5).map(k=>`<div class="item"><div class="main"><h4><a href="#case-${k.id}">${esc(k.title)}</a></h4><div class="meta"><span class="badge ${CST[k.status][1]}">${CST[k.status][0]}</span></div></div></div>`).join(''):'<p style="color:var(--mut)">لا توجد حالات.</p>'}</div><a class="btn o s" href="#cases" style="width:100%;margin-top:12px">كل حالاتي</a></div></div></div>`;
}
async function casesPage(){
 const mine=await myCases();
 app.innerHTML=`<div class="wrap"><section class="phead"><h1>${S.org.kind==='center'?'الحالات المحالة':'حالاتي'}</h1><p>الحالات التي عرضتها جهتك وحالتها.</p></section><div style="margin:14px 0"><a class="btn g" href="#new-case">${IC.plus} حالة جديدة</a></div><div class="list">${mine.length?mine.map(k=>caseItem(k,k.status==='open'?`<div class="acts"><button class="btn o s" data-kclose="${k.id}">إغلاق</button></div>`:'')).join(''):empty('لا توجد حالات بعد')}</div></div>`;
}
function newCase(){
 app.innerHTML=`<div class="wrap"><section class="phead"><h1>${S.org.kind==='center'?'إحالة حالة':'إضافة حالة'}</h1><p>تظهر الحالة لمراكز التأهيل المعتمدة فقط، لا للزوار.</p></section>
 <form id="kF" class="box" style="margin-top:20px;max-width:760px">
 <div class="note" style="margin-bottom:8px"><b style="color:var(--ink)">خصوصية الطفل:</b> لا تكتب اسم الطفل أو اسم أسرته أو رقم هويته أو أي تقرير طبي. هذه تُشارك مباشرة مع المركز بعد القبول.</div>
 <label class="l" for="kt">عنوان مختصر</label><input id="kt" required minlength="5" maxlength="150" placeholder="مثال: طفل يحتاج جلسات نطق أسبوعية">
 <div class="g2"><div><label class="l" for="kn">نوع الاحتياج</label><select id="kn">${opts(NEEDS)}</select></div><div><label class="l" for="ka">الفئة العمرية</label><select id="ka">${opts(AGES)}</select></div>
 <div><label class="l" for="kc">المدينة</label><select id="kc">${opts(CITIES,S.org.city)}</select></div><div><label class="l" for="kf">التمويل</label><select id="kf">${opts(FUND)}</select></div></div>
 <label class="l" for="ks">الجلسات أو الخدمة المطلوبة <small style="font-weight:400;color:var(--mut)">(اختياري)</small></label><input id="ks" maxlength="200" placeholder="مثال: جلستان أسبوعياً لمدة 3 أشهر">
 <label class="l" for="kx">ملاحظات <small style="font-weight:400;color:var(--mut)">(بلا بيانات شخصية)</small></label><textarea id="kx" maxlength="1500"></textarea>
 <label class="check"><input type="checkbox" required> أقرّ بأن ولي أمر الطفل موافق على عرض حالته دون بيانات شخصية.</label>
 <div class="wnav"><a class="btn o" href="#cases">إلغاء</a><button class="btn p">نشر الحالة</button></div></form></div>`;
 $('#kF').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);
  const {error}=await sb.from('rafeeq_cases').insert({title:$('#kt').value.trim(),need:$('#kn').value,age_group:$('#ka').value,city:$('#kc').value,funding:$('#kf').value,sessions:$('#ks').value.trim()||null,notes:$('#kx').value.trim()||null});busy(b,0);
  if(error)return toast(msgOf(error));toast('نُشرت الحالة للمراكز المعتمدة');location.hash='cases'};
}
async function casePage(id){
 const {data:k}=await sb.from('rafeeq_cases').select('*,o:rafeeq_orgs!rafeeq_cases_org_fkey(id,name,kind,city)').eq('id',id).maybeSingle();
 if(!k){app.innerHTML=`<div class="wrap band">${empty('الحالة غير متاحة','')}</div>`;return}
 const own=k.org===S.user.id;let side='',offers=[];
 if(own||S.role==='admin'){const {data}=await sb.from('rafeeq_offers').select('*,k:rafeeq_cases(id,title),c:rafeeq_orgs!rafeeq_offers_center_fkey(id,name,city)').eq('case_id',id).order('created_at');offers=data||[]}
 if(S.role==='center'&&!own){const {data:f}=await sb.from('rafeeq_offers').select('*').eq('case_id',id).eq('center',S.user.id).maybeSingle();
  side=f?`<h3>عرضك</h3><div class="sentok">الحالة: <b>${esc(f.status)}</b></div>${f.status==='مقبول'?`<a class="btn okb" style="width:100%;margin-top:10px" href="#org-${k.org}">بيانات تواصل الجهة</a>`:''}`:k.status==='open'?`<h3>قدّم عرضك</h3><form id="oF"><label class="l" for="om" style="margin-top:0">ما الذي يقدمه مركزكم لهذه الحالة؟</label><textarea id="om" required minlength="5" maxlength="1000"></textarea><label class="l" for="op">التكلفة التقريبية <small style="font-weight:400;color:var(--mut)">(اختياري)</small></label><input id="op" maxlength="150" placeholder="مثال: 250 ريال للجلسة، أو مجاناً"><button class="btn p" style="width:100%;margin-top:14px">إرسال العرض</button></form>`:'<p style="color:var(--mut)">الحالة لم تعد مفتوحة.</p>'}
 app.innerHTML=`<div class="wrap" style="padding-top:26px"><a href="#${own?'cases':S.role==='admin'?'all-cases':'open'}" class="back">→ رجوع</a>
 <div class="meta" style="margin:0"><span class="badge ${CST[k.status][1]}">${CST[k.status][0]}</span><span class="badge gd">${esc(k.need)}</span></div>
 <h1 style="margin:10px 0 8px;font-size:clamp(24px,3vw,34px)">${esc(k.title)}</h1><p style="margin:0;color:var(--onbm)">عرضتها: ${esc(k.o&&k.o.name)} (${KIND[k.o&&k.o.kind]||''})</p>
 <div class="dgrid"><div><div class="box"><div class="facts"><div class="fact"><small>الفئة العمرية</small><b>${esc(k.age_group)}</b></div><div class="fact"><small>المدينة</small><b>${esc(k.city)}</b></div><div class="fact"><small>التمويل</small><b>${esc(k.funding)}</b></div><div class="fact"><small>التاريخ</small><b>${fmt(k.created_at)}</b></div></div>
  ${k.sessions?`<p style="margin:14px 0 0"><b>المطلوب:</b> ${esc(k.sessions)}</p>`:''}${k.notes?`<p style="margin:10px 0 0;white-space:pre-line">${esc(k.notes)}</p>`:''}</div>
  ${own||S.role==='admin'?`<div class="sh"><h2 style="font-size:22px">العروض (${offers.length})</h2></div><div class="list">${offers.length?offers.map(f=>offerItem(f,own)).join(''):empty('لا توجد عروض بعد')}</div>`:''}</div>
 <aside class="side">${side?`<div class="box">${side}</div>`:''}<p class="note">رفيق وسيط تعريفي فقط. يتحقق الطرفان من التراخيص والتفاصيل قبل بدء الخدمة.</p></aside></div></div>`;
 const of=$('#oF');if(of)of.onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);const {error}=await sb.from('rafeeq_offers').insert({case_id:id,msg:$('#om').value.trim(),price_note:$('#op').value.trim()||null});busy(b,0);if(error)return toast(msgOf(error));toast('أُرسل عرضك إلى الجهة');casePage(id)};
}
async function openCases(){
 app.innerHTML=`<section class="phead"><div class="wrap"><h1>الحالات المفتوحة</h1><p>حالات تبحث عن مركز. قدّم عرضك على ما يناسب خدماتكم.</p></div></section><div class="wrap"><div class="fbar"><select id="fN"><option value="">كل الاحتياجات</option>${opts(NEEDS)}</select><select id="fC"><option value="">كل المدن</option>${opts(CITIES)}</select></div><div class="list" id="res"><div class="loading">جارٍ التحميل…</div></div></div>`;
 const {data}=await sb.from('rafeeq_cases').select('*').eq('status','open').neq('org',S.user.id).order('created_at',{ascending:false});const all=data||[];
 const run=()=>{const n=$('#fN').value,c=$('#fC').value;const r=all.filter(k=>(!n||k.need===n)&&(!c||k.city===c));$('#res').innerHTML=r.length?r.map(k=>caseItem(k)).join(''):empty('لا توجد حالات مطابقة','')};
 $('#fN').onchange=run;$('#fC').onchange=run;run();
}
async function offersPage(){const inc=await incoming();app.innerHTML=`<div class="wrap"><section class="phead"><h1>العروض الواردة</h1><p>عروض المراكز على حالاتك. عند القبول تظهر بيانات التواصل للطرفين، وتُعلَّم الحالة «تم الربط».</p></section><div class="list" style="margin-top:20px">${inc.length?inc.map(f=>offerItem(f,1)).join(''):empty('لا توجد عروض بعد','')}</div></div>`}
async function myOffers(){
 const {data}=await sb.from('rafeeq_offers').select('*,k:rafeeq_cases(id,title,org,status)').eq('center',S.user.id).order('created_at',{ascending:false});const F=data||[];
 app.innerHTML=`<div class="wrap"><section class="phead"><h1>عروضي</h1><p>العروض التي قدّمها مركزكم وحالتها.</p></section><div class="list" style="margin-top:20px">${F.length?F.map(f=>`<div class="item"><span class="ico gd">${IC.heart}</span><div class="main"><h4><a href="#case-${f.case_id}">${esc(f.k&&f.k.title)}</a></h4><div class="meta"><span class="badge ${FST[f.status]}">${esc(f.status)}</span><span>${fmt(f.created_at)}</span></div></div>${f.status==='مقبول'?`<a class="btn okb s" href="#org-${f.k.org}">بيانات التواصل</a>`:''}</div>`).join(''):empty('لم تقدّم عروضاً بعد','<a class="btn p s" href="#open" style="margin-top:10px">الحالات المفتوحة</a>')}</div></div>`;
}


/* ===== الأسر ===== */
const RST={'جديد':'bl','بانتظار توثيق المركز':'gd','مقبول':'v','معتذر عنه':'bad','لم يُوثّق':'bad','ملغى':''};
const RKIND={join:'طلب التحاق',support:'طلب دعم'};
const ageOf=y=>y?`${new Date().getFullYear()-y} سنوات`:'';
const reqItem=(r,acts)=>`<div class="item"><span class="ico ${r.kind==='support'?'gd':''}">${r.kind==='support'?IC.heart:IC.building}</span><div class="main"><h4>${RKIND[r.kind]} إلى ${esc(r.t&&r.t.name)}</h4>${r.ch?`<p>الطفل: <a href="#child-${r.child_id}" style="color:var(--blue)">${esc(r.ch.name)}</a> · ${esc(r.ch.need)}${r.v?` · عبر مركز ${esc(r.v.name)}`:''}</p>`:''}${r.msg?`<p style="white-space:pre-line">«${esc(r.msg)}»</p>`:''}${r.verify_note?`<p>ملاحظة المركز: ${esc(r.verify_note)}</p>`:''}${r.reply?`<p>الرد: ${esc(r.reply)}</p>`:''}<div class="meta"><span class="badge ${RST[r.status]||''}">${esc(r.status)}</span><span>${fmt(r.created_at)}</span></div></div>${acts||''}</div>`;
const RQSEL='*,ch:rafeeq_children(id,name,need,city,birth_year),t:rafeeq_orgs!rafeeq_requests_target_fkey(id,name,kind),v:rafeeq_orgs!rafeeq_requests_via_center_fkey(id,name)';
async function famHome(){
 const [{data:K},{data:R}]=await Promise.all([sb.from('rafeeq_children').select('*').eq('family',S.user.id).order('created_at'),sb.from('rafeeq_requests').select(RQSEL).eq('family',S.user.id).order('created_at',{ascending:false})]);
 const kids=K||[],reqs=R||[];
 app.innerHTML=`<div class="wrap">
 <div class="welcome"><span class="av owner">${esc(myName()[0]||'')}</span><div><h1>${esc(myName())}</h1><p>حساب أسرة · ${esc(S.fam.city)}</p></div><div class="acts"><a class="btn g" href="#new-child">${IC.plus} إضافة طفل</a></div></div>
 <div class="stats">${stat('user','أطفالي',kids.length)}${stat('clock','طلبات قيد المراجعة',reqs.filter(r=>['جديد','بانتظار توثيق المركز'].includes(r.status)).length,1)}${stat('building','مراكز قبلت طفلي',reqs.filter(r=>r.kind==='join'&&r.status==='مقبول').length)}${stat('heart','دعم مقبول',reqs.filter(r=>r.kind==='support'&&r.status==='مقبول').length,1)}</div>
 <div class="two"><div><div class="sh"><h2 style="font-size:22px">طلباتي</h2></div><div class="list">${reqs.length?reqs.map(r=>reqItem(r,['جديد','بانتظار توثيق المركز'].includes(r.status)?`<div class="acts"><button class="btn o s" data-rqcancel="${r.id}">إلغاء</button></div>`:r.status==='مقبول'?`<a class="btn okb s" href="#org-${r.target}">بيانات التواصل</a>`:'')).join(''):empty('لا توجد طلبات بعد','افتح صفحة طفلك واطلب الالتحاق بمركز.')}</div></div>
 <div class="box"><h3>أطفالي</h3><div class="list">${kids.length?kids.map(k=>`<div class="item"><span class="ico">${IC.user}</span><div class="main"><h4><a href="#child-${k.id}">${esc(k.name)}</a></h4><div class="meta"><span class="badge">${esc(k.need)}</span><span>${ageOf(k.birth_year)}</span></div></div></div>`).join(''):'<p style="color:var(--mut)">أضف طفلك لتبدأ.</p>'}</div><a class="btn o s" href="#new-child" style="width:100%;margin-top:12px">${IC.plus} إضافة طفل</a></div></div></div>`;
}
function newChild(){
 const y=new Date().getFullYear();
 app.innerHTML=`<div class="wrap"><section class="phead"><h1>إضافة طفل</h1><p>بيانات طفلك لا يراها أحد إلا المركز أو الجمعية التي ترسل لها طلباً بنفسك.</p></section>
 <form id="chF" class="box" style="margin-top:20px;max-width:760px">
 <div class="g2"><div><label class="l" for="cn">اسم الطفل</label><input id="cn" required minlength="2" maxlength="80"></div><div><label class="l" for="cy">سنة الميلاد</label><select id="cy">${Array.from({length:19},(_,i)=>y-i).map(v=>`<option>${v}</option>`).join('')}</select></div>
 <div><label class="l" for="cg">الجنس</label><select id="cg"><option>ذكر</option><option>أنثى</option></select></div><div><label class="l" for="cd">نوع الاحتياج</label><select id="cd">${opts(NEEDS)}</select></div>
 <div><label class="l" for="cc">المدينة</label><select id="cc">${opts(CITIES,S.fam.city)}</select></div></div>
 <label class="l" for="cx">ملاحظات عن حالة الطفل <small style="font-weight:400;color:var(--mut)">(اختياري)</small></label><textarea id="cx" maxlength="1500" placeholder="مثال: تشخيص سابق، جلسات سابقة، ما الذي يحتاجه الآن"></textarea>
 <div class="wnav"><a class="btn o" href="#home">إلغاء</a><button class="btn p">حفظ</button></div></form></div>`;
 $('#chF').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);
  const {data,error}=await sb.from('rafeeq_children').insert({name:$('#cn').value.trim(),birth_year:+$('#cy').value,gender:$('#cg').value,need:$('#cd').value,city:$('#cc').value,notes:$('#cx').value.trim()||null}).select('id').single();busy(b,0);
  if(error)return toast(msgOf(error));toast('أُضيف الطفل');location.hash='child-'+data.id};
}
async function childPage(id){
 const {data:k}=await sb.from('rafeeq_children').select('*').eq('id',id).maybeSingle();
 if(!k){app.innerHTML=`<div class="wrap band">${empty('الصفحة غير متاحة','')}</div>`;return}
 const own=S.fam&&k.family===S.user.id;
 const [{data:R},{data:P},famQ]=await Promise.all([sb.from('rafeeq_requests').select(RQSEL).eq('child_id',id).order('created_at',{ascending:false}),sb.from('rafeeq_progress').select('*,c:rafeeq_orgs(name)').eq('child_id',id).order('created_at',{ascending:false}),own?Promise.resolve({data:null}):sb.from('rafeeq_families').select('*').eq('id',k.family).maybeSingle()]);
 const reqs=R||[],prog=P||[],fam=famQ.data;
 const enrolledHere=S.role==='center'&&reqs.some(r=>r.kind==='join'&&r.target===S.user.id&&r.status==='مقبول');
 const myReq=reqs.find(r=>r.target===S.user.id&&r.status==='مقبول');
 app.innerHTML=`<div class="wrap" style="padding-top:26px"><a href="#${own?'home':'family-requests'}" class="back">→ رجوع</a>
 <div class="meta" style="margin:0"><span class="badge gd">${esc(k.need)}</span></div>
 <h1 style="margin:10px 0 8px">${esc(k.name)}</h1>
 <div class="dgrid"><div><div class="box"><div class="facts"><div class="fact"><small>العمر</small><b>${ageOf(k.birth_year)||'—'}</b></div><div class="fact"><small>الجنس</small><b>${esc(k.gender||'—')}</b></div><div class="fact"><small>المدينة</small><b>${esc(k.city)}</b></div><div class="fact"><small>أُضيف</small><b>${fmt(k.created_at)}</b></div></div>${k.notes?`<p style="margin:14px 0 0;white-space:pre-line">${esc(k.notes)}</p>`:''}</div>
  ${own?`<div class="sh"><h2 style="font-size:22px">الطلبات</h2></div><div class="list">${reqs.length?reqs.map(r=>reqItem(r)).join(''):empty('لا توجد طلبات بعد','')}</div>`:''}
  <div class="sh"><h2 style="font-size:22px">تقارير الجلسات والتقدم</h2></div>
  ${enrolledHere?`<form id="pgF" class="box"><div class="g2"><div><label class="l" for="ps" style="margin-top:0">عدد الجلسات في هذه الفترة</label><input id="ps" type="number" min="0" max="200"></div></div><label class="l" for="pn">التقرير</label><textarea id="pn" required minlength="2" maxlength="3000" placeholder="ما الذي تحقق، وما الخطة القادمة"></textarea><button class="btn p" style="margin-top:12px">إضافة التقرير</button></form>`:''}
  <div class="list">${prog.length?prog.map(p=>`<div class="item"><span class="ico">${IC.check}</span><div class="main"><h4>${esc(p.c&&p.c.name)}${p.sessions!=null?` · ${p.sessions} جلسة`:''}</h4><p style="white-space:pre-line">${esc(p.note)}</p><div class="meta"><span>${fmt(p.created_at)}</span></div></div></div>`).join(''):empty('لا توجد تقارير بعد',own?'يضيفها المركز بعد قبول طفلك.':'')}</div></div>
 <aside class="side">${own?`<div class="box"><h3>ماذا تريد لطفلك؟</h3><button class="btn p" style="width:100%" data-rqjoin="${id}">${IC.building} طلب التحاق بمركز</button><button class="btn g" style="width:100%;margin-top:10px" data-rqsup="${id}">${IC.heart} طلب دعم من جمعية</button><p class="note" style="margin-top:12px">طلب الدعم يحتاج أن يكون طفلك مقبولاً في مركز، ليوثّق المركز الحالة قبل وصولها للجمعية.</p></div>`:''}
  ${!own&&fam&&myReq?`<div class="box"><h3>تواصل الأسرة</h3><dl class="kv" style="margin:0"><dt>ولي الأمر</dt><dd>${esc(fam.name)}</dd>${fam.phone?`<dt>الجوال</dt><dd dir="ltr" style="text-align:right">${esc(fam.phone)}</dd>`:''}</dl></div>`:''}
  <p class="note">بيانات الطفل تظهر فقط للجهات التي أرسلت لها الأسرة طلباً.</p></aside></div></div>`;
 const pf=$('#pgF');if(pf)pf.onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);const s=$('#ps').value;const {error}=await sb.from('rafeeq_progress').insert({child_id:id,sessions:s===''?null:+s,note:$('#pn').value.trim()});busy(b,0);if(error)return toast(msgOf(error));toast('أُضيف التقرير وتراه الأسرة');childPage(id)};
}
async function joinModal(cid){
 const [{data:k},{data:C}]=await Promise.all([sb.from('rafeeq_children').select('city').eq('id',cid).single(),sb.from('rafeeq_orgs').select('id,name,city').eq('status','active').eq('kind','center').order('name')]);
 const cs=(C||[]).sort((a,b)=>(b.city===k.city)-(a.city===k.city));
 if(!cs.length)return toast('لا توجد مراكز معتمدة بعد');
 modal(`<h3>طلب التحاق بمركز</h3><form id="jF"><label class="l" for="jc">المركز</label><select id="jc">${cs.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.city)}</option>`).join('')}</select><p class="note"><a href="#centers" target="_blank" style="color:var(--blue)">تصفّح دليل المراكز وخدماتها</a></p>
 <label class="l" for="jm">رسالة للمركز <small style="font-weight:400;color:var(--mut)">(اختياري)</small></label><textarea id="jm" maxlength="1000" placeholder="مثال: نبحث عن جلسات نطق مسائية"></textarea>
 <label class="check"><input type="checkbox" required> أوافق على أن يطّلع هذا المركز على بيانات طفلي ورقم جوالي.</label>
 <div class="wnav"><button class="btn o" type="button" data-close>إلغاء</button><button class="btn p">إرسال</button></div></form>`);
 $('#jF').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);const {error}=await sb.from('rafeeq_requests').insert({child_id:cid,kind:'join',target:$('#jc').value,msg:$('#jm').value.trim()||null});busy(b,0);if(error)return toast(msgOf(error));closeModal();toast('أُرسل الطلب للمركز');route()};
}
async function supModal(cid){
 const [{data:J},{data:C}]=await Promise.all([sb.from('rafeeq_requests').select('target,t:rafeeq_orgs!rafeeq_requests_target_fkey(name)').eq('child_id',cid).eq('kind','join').eq('status','مقبول'),sb.from('rafeeq_orgs').select('id,name,city').eq('status','active').eq('kind','charity').order('name')]);
 if(!(J||[]).length)return toast('اطلب الالتحاق بمركز أولاً. بعد قبوله يمكنك طلب الدعم');
 if(!(C||[]).length)return toast('لا توجد جمعيات معتمدة بعد');
 modal(`<h3>طلب دعم من جمعية</h3><form id="sF"><label class="l" for="sc">الجمعية</label><select id="sc">${C.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.city)}</option>`).join('')}</select>
 <label class="l" for="sv">المركز الذي يوثّق الحالة</label><select id="sv">${J.map(j=>`<option value="${j.target}">${esc(j.t&&j.t.name)}</option>`).join('')}</select>
 <label class="l" for="sm">ما الدعم الذي تحتاجه؟</label><textarea id="sm" required minlength="5" maxlength="1000" placeholder="مثال: تكاليف جلسات النطق لمدة 3 أشهر"></textarea>
 <label class="check"><input type="checkbox" required> أوافق على أن يطّلع المركز والجمعية على بيانات طفلي ورقم جوالي.</label>
 <div class="wnav"><button class="btn o" type="button" data-close>إلغاء</button><button class="btn p">إرسال</button></div></form>`);
 $('#sF').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b,1);const {error}=await sb.from('rafeeq_requests').insert({child_id:cid,kind:'support',target:$('#sc').value,via_center:$('#sv').value,msg:$('#sm').value.trim()});busy(b,0);if(error)return toast(msgOf(error));closeModal();toast('أُرسل الطلب للمركز ليوثّقه، ثم يصل للجمعية');route()};
}
async function familyRequests(){
 const isC=S.org.kind==='center';
 const [{data:A},{data:V}]=await Promise.all([sb.from('rafeeq_requests').select(RQSEL).eq('target',S.user.id).order('created_at',{ascending:false}),isC?sb.from('rafeeq_requests').select(RQSEL).eq('via_center',S.user.id).order('created_at',{ascending:false}):Promise.resolve({data:[]})]);
 const inc=A||[],ver=V||[];
 app.innerHTML=`<div class="wrap"><section class="phead"><h1>طلبات الأسر</h1><p>${isC?'طلبات التحاق الأطفال بمركزكم، وطلبات توثيق حالات أطفالكم قبل وصولها للجمعيات.':'طلبات دعم من أسر، موثّقة من مراكز التأهيل.'}</p></section>
 ${isC?`<div class="sh"><h2 style="font-size:22px">بانتظار توثيقكم</h2></div><div class="list" style="margin-bottom:24px">${ver.filter(r=>r.status==='بانتظار توثيق المركز').map(r=>reqItem(r,`<div class="acts"><button class="btn okb s" data-verify="${r.id}|1">${IC.check} توثيق</button><button class="btn badb s" data-verify="${r.id}|0">لا أوثّق</button></div>`)).join('')||empty('لا توجد طلبات توثيق','')}</div>`:''}
 <div class="sh"><h2 style="font-size:22px">${isC?'طلبات الالتحاق':'طلبات الدعم'}</h2></div><div class="list">${inc.length?inc.map(r=>reqItem(r,r.status==='جديد'?`<div class="acts"><button class="btn okb s" data-rqset="${r.id}|مقبول">${IC.check} قبول</button><button class="btn badb s" data-rqset="${r.id}|معتذر عنه">اعتذار</button></div>`:'')).join(''):empty('لا توجد طلبات بعد','')}</div>
 ${isC&&ver.filter(r=>r.status!=='بانتظار توثيق المركز').length?`<div class="sh"><h2 style="font-size:22px">طلبات وثّقتموها سابقاً</h2></div><div class="list">${ver.filter(r=>r.status!=='بانتظار توثيق المركز').map(r=>reqItem(r)).join('')}</div>`:''}</div>`;
}
function registerFamily(){
 app.innerHTML=`<div class="wrap"><div class="auth"><div class="box"><h2 style="margin:0 0 6px">حساب أسرة في رفيق</h2><p style="color:var(--mut);margin:0">حسابك من منصات إتقان. أكمل بياناتك لتضيف طفلك.</p>
 <form id="rfF"><label class="l" for="fn">اسم ولي الأمر</label><input id="fn" required minlength="2" maxlength="80"><div class="g2"><div><label class="l" for="fc">المدينة</label><select id="fc">${opts(CITIES,'الرياض')}</select></div><div><label class="l" for="fp">الجوال</label><input id="fp" required dir="ltr" maxlength="20"></div></div>
 <button class="btn p" style="width:100%;margin-top:18px">إنشاء الحساب</button></form><p class="note"><a href="#home" data-go="home" style="color:var(--blue)">← أنا جهة (جمعية أو مركز)</a></p></div></div></div>`;
 $('#rfF').onsubmit=async e=>{e.preventDefault();const {error}=await sb.rpc('rafeeq_register_family',{p_name:$('#fn').value.trim(),p_city:$('#fc').value,p_phone:$('#fp').value.trim()});if(error)return toast(msgOf(error));await loadMe();route()};
}

/* ===== المشرف ===== */
let CNT=0;
const alay=(k,h)=>{app.innerHTML=`<div class="wrap alay"><aside class="aside"><div class="ttl">إدارة رفيق</div>${[['home','نظرة عامة','grid',0],['orgs','اعتماد الجهات','clock',CNT],['all-cases','كل الحالات','list',0],['centers','دليل المراكز','search',0]].map(([h,l,i,n])=>`<a href="#${h}" class="${k===h?'on':''}">${IC[i]}${l}${n?`<span class="cnt">${n}</span>`:''}</a>`).join('')}</aside><div>${h}</div></div>`};
async function adminHome(){
 const [o,k,f,fm,rq]=await Promise.all([sb.from('rafeeq_orgs').select('kind,status'),sb.from('rafeeq_cases').select('status'),sb.from('rafeeq_offers').select('id',{count:'exact',head:true}),sb.from('rafeeq_families').select('id',{count:'exact',head:true}),sb.from('rafeeq_requests').select('id',{count:'exact',head:true})]);
 const O=o.data||[],K=k.data||[];CNT=O.filter(x=>x.status==='pending').length;
 alay('home',`<div class="welcome" style="padding-top:0"><span class="av admin">${IC.shield.replace('<svg','<svg width="28" height="28"')}</span><div><h1>إدارة رفيق</h1><p>اعتماد الجهات ومتابعة الحالات.</p></div></div>
 <div class="stats">${stat('clock','جهات بانتظار الاعتماد',CNT,1)}${stat('building','مراكز معتمدة',O.filter(x=>x.kind==='center'&&x.status==='active').length)}${stat('heart','جمعيات معتمدة',O.filter(x=>x.kind==='charity'&&x.status==='active').length)}${stat('check','حالات تم ربطها',K.filter(x=>x.status==='matched').length,1)}</div>
 <p style="color:var(--mut)">الحالات: ${K.length} (مفتوحة ${K.filter(x=>x.status==='open').length}) · العروض: ${f.count||0} · الأسر: ${fm.count||0} · طلبات الأسر: ${rq.count||0}</p>${CNT?'<a class="btn p" href="#orgs">مراجعة الجهات</a>':''}`);
}
async function orgsPage(){
 const {data}=await sb.from('rafeeq_orgs').select('*').order('created_at',{ascending:false});const O=data||[];CNT=O.filter(x=>x.status==='pending').length;
 const ids=O.map(o=>o.id);const {data:C}=ids.length?await sb.from('rafeeq_contacts').select('*').in('org_id',ids):{data:[]};const cm={};(C||[]).forEach(c=>cm[c.org_id]=c);
 alay('orgs',`<section class="phead" style="padding-top:0"><h1>الجهات</h1><p>تحقق من الترخيص قبل الاعتماد.</p></section><div class="list" style="margin-top:16px">${O.length?O.map(o=>{const c=cm[o.id]||{};return `<div class="item"><span class="ico ${o.kind==='charity'?'gd':''}">${o.kind==='charity'?IC.heart:IC.building}</span><div class="main"><h4><a href="#org-${o.id}">${esc(o.name)}</a> <span class="badge">${KIND[o.kind]}</span></h4><p>${esc(o.city)} · الترخيص: ${esc(o.license_no||'لم يُدخل')} · ${esc(c.person||'')} <span dir="ltr">${esc(c.phone||'')}</span> <span dir="ltr">${esc(c.email||'')}</span></p><div class="meta"><span class="badge ${OST[o.status][1]}">${OST[o.status][0]}</span><span>${fmt(o.created_at)}</span></div></div><div class="acts">${o.status!=='active'?`<button class="btn okb s" data-oset="${o.id}|active">${IC.check} اعتماد</button>`:''}${o.status==='pending'?`<button class="btn badb s" data-orej="${o.id}">رفض</button>`:''}${o.status==='active'?`<button class="btn o s" data-oset="${o.id}|suspended">إيقاف</button>`:''}</div></div>`}).join(''):empty('لا توجد جهات بعد')}</div>`);
}
async function allCases(){
 const {data}=await sb.from('rafeeq_cases').select('*').order('created_at',{ascending:false}).limit(200);
 alay('all-cases',`<section class="phead" style="padding-top:0"><h1>كل الحالات</h1></section><div class="list" style="margin-top:16px">${(data||[]).length?data.map(k=>caseItem(k)).join(''):empty('لا توجد حالات بعد')}</div>`);
}

/* ===== التنقل ===== */
const NAV={
 guest:[['home','الرئيسية','home'],['centers','دليل المراكز','search'],['login','الدخول','login']],
 new:[['home','تسجيل الجهة','building'],['centers','دليل المراكز','search']],
 pending:[['home','حالة الاعتماد','clock'],['profile','ملف الجهة','user'],['centers','دليل المراكز','search']],
 charity:[['home','لوحتي','home'],['cases','حالاتي','list'],['family-requests','طلبات الأسر','heart'],['offers','العروض','mail'],['profile','الملف','user']],
 family:[['home','لوحتي','home'],['new-child','إضافة طفل','plus'],['centers','دليل المراكز','search']],
 center:[['home','لوحتي','home'],['family-requests','طلبات الأسر','user'],['open','الحالات المفتوحة','heart'],['my-offers','عروضي','hand'],['offers','الوارد','mail'],['profile','الملف','user']],
 admin:[['home','نظرة عامة','grid'],['orgs','الجهات','clock'],['all-cases','الحالات','list'],['centers','الدليل','search']]
};
const PAGES={guest:{home:landing},new:{home:registerOrg,'family-signup':registerFamily},family:{home:famHome,'new-child':newChild},pending:{home:pendingHome,profile},
 charity:{home:orgHome,cases:casesPage,'new-case':newCase,offers:offersPage,'family-requests':familyRequests,profile},
 center:{home:orgHome,cases:casesPage,'new-case':newCase,offers:offersPage,open:openCases,'my-offers':myOffers,'family-requests':familyRequests,profile},
 admin:{home:adminHome,orgs:orgsPage,'all-cases':allCases}};
const LABEL={family:'حساب أسرة',new:'حساب جديد',pending:'بانتظار الاعتماد',charity:'جمعية',center:'مركز تأهيل',admin:'إدارة رفيق'};
function chrome(h){
 const R=S.role,items=NAV[R];
 $('#links').innerHTML=R==='admin'?'':items.filter(x=>x[0]!=='login').map(([k,l])=>`<a href="#${k}" class="${h===k?'on':''}">${l}</a>`).join('');
 $('#bnav').innerHTML=items.map(([k,l,i])=>`<a href="#${k}" class="${h===k?'on':''}">${IC[i]}${l}</a>`).join('');
 $('#hright').innerHTML=R==='guest'?`<a class="btn w s" href="#login">دخول</a><a class="btn g s" href="#signup">سجّل</a>`:
  `<div class="uchip" id="uchip" tabindex="0"><span><b>${esc(myName())}</b><small>${LABEL[R]}</small></span><span class="av ${R==='admin'?'admin':R==='charity'?'owner':'investor'}">${esc(myName()[0]||'')}</span>
  <div class="umenu" id="umenu"><div style="padding:8px 12px 10px;border-bottom:1px solid var(--line);margin-bottom:6px;font-size:13px;color:var(--mut);direction:ltr;text-align:right">${esc(S.user.email)}</div>
  <button data-act="apps">${IC.apps} منصات إتقان</button><button data-act="out" style="color:var(--bad)">${IC.out} تسجيل الخروج</button></div></div>`;
}
async function route(){
 const h=location.hash.slice(1)||'home';chrome(h);closeModal();const R=S.role;
 try{
  if(h.startsWith('org-'))await orgPage(h.slice(4));
  else if(h.startsWith('child-')){if(R==='guest')authPage('login');else await childPage(+h.slice(6))}
  else if(h.startsWith('case-')){if(R==='guest')authPage('login');else await casePage(+h.slice(5))}
  else if(h==='centers')await centers();
  else if(['login','signup','forgot','reset'].includes(h))authPage(h);
  else if(PAGES[R][h])await PAGES[R][h]();
  else if(R==='guest'&&h!=='home')authPage('login');
  else await PAGES[R].home();
 }catch(e){console.error(e);app.innerHTML=`<div class="wrap band">${empty('تعذّر التحميل','تحقق من الاتصال ثم حدّث الصفحة.')}</div>`}
 window.scrollTo(0,0);
}
document.addEventListener('click',async e=>{
 const T=s=>e.target.closest(s);const um=$('#umenu');
 if(T('#uchip')&&!T('#umenu')){um.classList.toggle('on');return}
 if(um&&!T('#umenu'))um.classList.remove('on');
 if(T('[data-close]')||e.target.id==='modal'){closeModal();return}
 let x;
 if(x=T('[data-act]')){if(x.dataset.act==='out'){await sb.auth.signOut();await loadMe();location.hash='home';route()}else location.href='https://portal.itqanbs.sa/';return}
 if(x=T('[data-fok]')){const {error}=await sb.from('rafeeq_offers').update({status:'مقبول'}).eq('id',x.dataset.fok);if(error)return toast(msgOf(error));toast('قُبل العرض — ظهرت بيانات التواصل للطرفين');route();return}
 if(x=T('[data-fno]')){const {error}=await sb.from('rafeeq_offers').update({status:'معتذر عنه'}).eq('id',x.dataset.fno);if(error)return toast(msgOf(error));toast('سُجّل الاعتذار');route();return}
 if(x=T('[data-kclose]')){const {error}=await sb.from('rafeeq_cases').update({status:'closed'}).eq('id',x.dataset.kclose);if(error)return toast(msgOf(error));toast('أُغلقت الحالة');route();return}
 if(x=T('[data-oset]')){const [id,st]=x.dataset.oset.split('|');const {error}=await sb.from('rafeeq_orgs').update({status:st}).eq('id',id);if(error)return toast(msgOf(error));toast(st==='active'?'اعتُمدت الجهة':'أُوقفت الجهة');route();return}
 if(x=T('[data-orej]')){const id=x.dataset.orej;modal(`<h3>رفض الجهة</h3><form id="rjF"><label class="l" for="rj">السبب (يصل للجهة)</label><textarea id="rj" required maxlength="500"></textarea><div class="wnav"><button class="btn o" type="button" data-close>إلغاء</button><button class="btn badb">رفض</button></div></form>`);
  $('#rjF').onsubmit=async ev=>{ev.preventDefault();const {error}=await sb.from('rafeeq_orgs').update({status:'rejected',admin_note:$('#rj').value.trim()}).eq('id',id);if(error)return toast(msgOf(error));closeModal();toast('رُفضت الجهة');route()};return}
 if(x=T('[data-rqjoin]')){joinModal(+x.dataset.rqjoin);return}
 if(x=T('[data-rqsup]')){supModal(+x.dataset.rqsup);return}
 if(x=T('[data-rqcancel]')){const {error}=await sb.from('rafeeq_requests').update({status:'ملغى'}).eq('id',x.dataset.rqcancel);if(error)return toast(msgOf(error));toast('أُلغي الطلب');route();return}
 if(x=T('[data-rqset]')){const [id,st]=x.dataset.rqset.split('|');modal(`<h3>${st==='مقبول'?'قبول الطلب':'الاعتذار عن الطلب'}</h3><form id="rsF"><label class="l" for="rs">رسالة للأسرة <small style="font-weight:400;color:var(--mut)">(اختياري)</small></label><textarea id="rs" maxlength="800"></textarea><div class="wnav"><button class="btn o" type="button" data-close>إلغاء</button><button class="btn ${st==='مقبول'?'okb':'badb'}">${st==='مقبول'?'قبول':'اعتذار'}</button></div></form>`);
  $('#rsF').onsubmit=async ev=>{ev.preventDefault();const {error}=await sb.from('rafeeq_requests').update({status:st,reply:$('#rs').value.trim()||null}).eq('id',id);if(error)return toast(msgOf(error));closeModal();toast(st==='مقبول'?'قُبل الطلب وظهرت بيانات التواصل للأسرة':'سُجّل الاعتذار');route()};return}
 if(x=T('[data-verify]')){const [id,ok]=x.dataset.verify.split('|');modal(`<h3>${ok==='1'?'توثيق الحالة':'عدم التوثيق'}</h3><form id="vF"><label class="l" for="vn">${ok==='1'?'ملاحظة للجمعية عن حالة الطفل (اختياري)':'السبب (يصل للأسرة)'}</label><textarea id="vn" ${ok==='1'?'':'required'} maxlength="800"></textarea><div class="wnav"><button class="btn o" type="button" data-close>إلغاء</button><button class="btn ${ok==='1'?'okb':'badb'}">تأكيد</button></div></form>`);
  $('#vF').onsubmit=async ev=>{ev.preventDefault();const v=$('#vn').value.trim()||null;const {error}=await sb.from('rafeeq_requests').update(ok==='1'?{verified:true,verify_note:v}:{status:'لم يُوثّق',verify_note:v}).eq('id',id);if(error)return toast(msgOf(error));closeModal();toast(ok==='1'?'وُثّقت الحالة ووصل الطلب للجمعية':'سُجّل عدم التوثيق');route()};return}
 if(x=T('[data-go]')){location.hash=x.dataset.go;return}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-go]'))e.target.click();if(e.key==='Escape')closeModal()});
window.addEventListener('hashchange',route);
sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')location.hash='reset'});
async function fixRecovery(){if(OLDHASH&&OLDHASH.get('access_token')){try{await sb.auth.setSession({access_token:OLDHASH.get('access_token'),refresh_token:OLDHASH.get('refresh_token')})}catch(e){}}}
(async()=>{await fixRecovery();await loadMe();if(RECOVERY||OLDHASH)history.replaceState(null,'',location.pathname+(S.user?'#reset':'#forgot'));route()})();

// تنظيف حقول البريد من الرموز الخفية (تأتي عند النسخ من واتساب أو الجوال) والمسافات
(function(){var bad=/[\s­؜​-‏‪-‮⁠-⁩﻿]/g;
function clean(el){if(el&&el.type==='email'&&bad.test(el.value)){var v=el.value.replace(bad,'');el.value=v;}bad.lastIndex=0;}
document.addEventListener('input',function(e){clean(e.target)},true);
document.addEventListener('paste',function(e){var t=e.target;if(t&&t.type==='email')setTimeout(function(){clean(t)},0)},true);
document.addEventListener('submit',function(e){e.target.querySelectorAll&&e.target.querySelectorAll('input[type=email]').forEach(clean)},true);
})();
