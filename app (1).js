// =====================================================================
//  SKYTEL STORE — منطق الموقع (مربوط بـ Supabase)
//  ما في داعي تعدّل هون: الأسماء والأسعار والصور بتتعدل من لوحة التحكم.
// =====================================================================
const CFG = window.SKYTEL || {};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd = v => '$' + (+v || 0).toFixed(2);
const when = t => new Date(t).toLocaleString('ar-SY', {dateStyle:'medium', timeStyle:'short'});

// ---------- icons ----------
const I={
 pad:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 00-4 3.6l-.6 6A3 3 0 005 18c1 0 1.8-.5 2.3-1.3L8.5 15h7l1.2 1.7c.5.8 1.3 1.3 2.3 1.3a3 3 0 002.9-3.4l-.6-6A4 4 0 0017.3 5z"/>',
 live:'<rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 10l6-3v10l-6-3"/><circle cx="6" cy="10" r="1"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M9 8h4.5a2 2 0 010 4H9h5a2 2 0 010 4H9M9 8v8M11 6v2M11 16v2"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
 all:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 check:'<path d="M5 12l5 5 9-10"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 chat:'<path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.6A8 8 0 1121 12z"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', up:'<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
 refresh:'<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>'
};
const ico=(k,sw=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

const CATS=[{id:'all',n:'الكل',i:'all'},{id:'game',n:'شحن ألعاب',i:'pad'},{id:'live',n:'برامج لايفات',i:'live'},{id:'crypto',n:'عملات رقمية',i:'coin'},{id:'number',n:'أرقام مؤقتة',i:'phone'},{id:'card',n:'بطاقات بنكية',i:'card'}];
const PAL=[['#7A1830','#3E0815'],['#C9A04B','#7C5A1C'],['#2A1418','#0E0507'],['#9B2C46','#4A0E1C'],['#B98A3A','#5C1022'],['#3B2026','#1A0A0E']];
const METHODS={
 sham:{n:'شام كاش',s:'تحويل فوري',lg:'SHAM',c:['#1F6E5A','#0F3A2F'],cur:'SYP',ph:'رقم العملية أو الإشعار'},
 syriatel:{n:'سيريتل كاش',s:'من موبايلك',lg:'SYR',c:['#B3123B','#5E0820'],cur:'SYP',ph:'رقم عملية التحويل'},
 mtn:{n:'MTN كاش',s:'من موبايلك',lg:'MTN',c:['#E0B53A','#8C6A10'],cur:'SYP',ph:'رقم عملية التحويل'},
 usdt:{n:'USDT TRC20',s:'شبكة TRC20 فقط',lg:'USDT',c:['#2C8C79','#134239'],cur:'USD',ph:'TxID (هاش التحويل)'}
};

// ---------- state ----------
let sb=null, user=null, profile=null, PRODUCTS=[], curCat='all', q='', cur=null, selPkg=0, wm='sham', otab='orders', atab='topups';

function toast(m,ok=true){const el=$('#toast');el.innerHTML=ico(ok?'check':'x',2.6)+`<span>${esc(m)}</span>`;el.style.color=ok?'#2A0C12':'#7A1830';el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),3000)}
const errMsg=e=>{const m=(e&&(e.message||e.error_description))||'صار خطأ، جرّب مرة تانية';
  if(/Invalid login/i.test(m))return 'الإيميل أو كلمة السر غلط';
  if(/already registered/i.test(m))return 'هالإيميل مسجّل قبل، سجّل دخول';
  if(/duplicate key|topups_tx_unique/i.test(m))return 'رقم العملية هاد مستعمل قبل';
  if(/Password should be/i.test(m))return 'كلمة السر لازم تكون 6 أحرف أو أكتر';
  if(/Email not confirmed/i.test(m))return 'أكّد إيميلك من الرسالة اللي وصلتك أولاً';
  if(/Failed to fetch/i.test(m))return 'مشكلة بالاتصال، تأكد من الإنترنت';
  return m;};
function setBtn(b,busy,label){if(!b)return;b.disabled=busy;if(busy){b.dataset.l=b.innerHTML;b.innerHTML='<span class="spin"></span>'+(label||'لحظة…')}else if(b.dataset.l)b.innerHTML=b.dataset.l}

function tileHTML(p,i=0){
  if(p.img)return `<div class="tile" style="background:#1D0B0F url('${esc(p.img)}') center/cover no-repeat"></div>`;
  const c=PAL[(i>=0?i:0)%PAL.length];
  return `<div class="tile" style="background:linear-gradient(145deg,${c[0]},${c[1]})"><span class="ini">${esc(p.ini||p.name.slice(0,3))}</span><span class="ic">${ico(CATS.find(x=>x.id===p.cat)?.i||'pad')}</span></div>`;
}
const minPrice=p=>(p.packages||[]).reduce((m,x)=>Math.min(m,+x.p),Infinity);
function stPill(st){return {done:'<span class="pill ok">تم</span>',approved:'<span class="pill ok">انضاف للرصيد</span>',pending:'<span class="pill warn">قيد التنفيذ</span>',rejected:'<span class="pill bad">مرفوض</span>',refunded:'<span class="pill bad">مسترجع</span>'}[st]||esc(st)}

// ---------- data ----------
async function loadProducts(){
  const {data,error}=await sb.from('products').select('*').order('sort').order('name');
  if(error){toast(errMsg(error),false);return}
  PRODUCTS=data||[];
}
async function loadProfile(){
  if(!user){profile=null;return}
  const {data}=await sb.from('profiles').select('*').eq('id',user.id).single();
  profile=data;
}
function refreshTop(){
  $('#balTop').textContent=profile?usd(profile.balance):'دخول';
  $('#balTop').closest('a').setAttribute('href',profile?'#wallet':'#account');
  document.querySelectorAll('[data-r="admin"]').forEach(a=>a.hidden=!(profile&&profile.is_admin));
}

// ---------- sheet ----------
function openSheet(html){$('#sheet').innerHTML='<div class="grab"></div>'+html;$('#sheet').classList.add('on');$('#scrim').classList.add('on');document.body.style.overflow='hidden'}
function closeSheet(){$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');document.body.style.overflow=''}

// =================== VIEWS ===================
function vHome(){
  const active=PRODUCTS.filter(p=>p.active);
  const counts={};active.forEach(p=>counts[p.cat]=(counts[p.cat]||0)+1);
  const marq=active.slice(0,16).map(p=>p.name);
  return `
  <section class="wrap hero">
    <div>
      <span class="eyebrow"><i></i>شحن سريع على مدار الساعة</span>
      <h1>اشحن <span class="g">بثواني</span><br>من رصيدك</h1>
      <p>ألعاب، برامج لايفات، عملات رقمية، أرقام واتساب وتيليغرام، وبطاقات بتشتغل بسوريا. اشحن محفظتك مرة، واطلب كل شي منها بضغطة.</p>
      <div class="ctas">
        <a class="btn btn-gold" href="${profile?'#wallet':'#account'}">${ico('up',2.4)}${profile?'اشحن رصيدك':'افتح حساب ببلاش'}</a>
        <a class="btn btn-ghost" href="#store">تصفّح الخدمات</a>
      </div>
      <div class="trust"><div>${ico('bolt')}تنفيذ سريع</div><div>${ico('shield')}دفع محلي آمن</div><div>${ico('chat')}دعم واتساب</div></div>
    </div>
    <div class="card3d" aria-hidden="true"><div class="orb">
      <div><div class="lbl">${profile?'رصيد محفظتك':'محفظة SKYTEL'}</div><div class="big">${usd(profile?profile.balance:0)}</div></div>
      <div class="rows">
        <div class="row"><div class="tile mini" style="background:linear-gradient(145deg,#1F6E5A,#0F3A2F)"><span class="ini">SHAM</span></div><div class="t"><b>شام كاش · سيريتل · MTN</b><span>اشحن محفظتك محلياً</span></div></div>
        <div class="row"><div class="tile mini" style="background:linear-gradient(145deg,#2C8C79,#134239)"><span class="ini">USDT</span></div><div class="t"><b>USDT TRC20</b><span>للتحويلات بالدولار</span></div></div>
        <div class="row"><div class="tile mini" style="background:linear-gradient(145deg,#7A1830,#3E0815)"><span class="ini">${active.length}</span></div><div class="t"><b>خدمة جاهزة</b><span>وبتزيد باستمرار</span></div></div>
      </div></div></div>
  </section>
  ${marq.length?`<div class="marq" aria-hidden="true"><div class="tr">${[...marq,...marq].map(n=>`<span>${esc(n)}</span>`).join('')}</div></div>`:''}
  <section class="wrap sec" id="store">
    <div class="sec-h">
      <div><h2>كل الخدمات</h2><p><span class="num">${active.length}</span> خدمة متاحة</p></div>
      <label class="search">${ico('search')}<input id="q" type="search" placeholder="دوّر على لعبة أو تطبيق…" value="${esc(q)}" aria-label="بحث"></label>
    </div>
    <div class="cats" role="tablist">${CATS.map(c=>`<button class="cat ${c.id===curCat?'on':''}" data-cat="${c.id}">${ico(c.i)}${c.n}<span class="c num">${c.id==='all'?active.length:(counts[c.id]||0)}</span></button>`).join('')}</div>
    <div class="grid" id="grid"></div>
  </section>
  <section class="wrap sec">
    <div class="sec-h"><div><h2>كيف بتشتغل؟</h2></div></div>
    <div class="how">
      <div class="st"><span class="n">STEP 1</span><h3>اشحن محفظتك</h3><p>شام كاش، سيريتل كاش، MTN كاش، أو USDT على شبكة TRC20.</p></div>
      <div class="st"><span class="n">STEP 2</span><h3>اختار خدمتك</h3><p>اختار الباقة، واكتب الـ ID أو البيانات المطلوبة، واكبس اطلب.</p></div>
      <div class="st"><span class="n">STEP 3</span><h3>استلم طلبك</h3><p>بيتنفذ طلبك وبتشوف حالته وأي كود أو بيانات بصفحة طلباتي.</p></div>
    </div>
  </section>`;
}
function renderGrid(){
  const g=$('#grid');if(!g)return;
  const list=PRODUCTS.filter(p=>p.active&&(curCat==='all'||p.cat===curCat)&&(!q||(p.name+' '+p.ini+' '+p.sub).toLowerCase().includes(q.toLowerCase())));
  g.innerHTML=list.length?list.map(p=>`<button class="prod" data-p="${esc(p.id)}">${p.hot?'<span class="badge">الأكثر طلباً</span>':''}${tileHTML(p,PRODUCTS.indexOf(p))}<div class="meta"><b>${esc(p.name)}</b><span>${esc(p.sub)}</span><div class="from">يبدأ من<strong class="num">${isFinite(minPrice(p))?usd(minPrice(p)):'—'}</strong></div></div></button>`).join('')
   :`<div class="empty" style="grid-column:1/-1">${PRODUCTS.length?'ما لقينا خدمة بهالاسم. جرّب اسم تاني أو اسأل الدعم.':'ما في خدمات لهلّق.'}</div>`;
}

// ---------- product sheet ----------
function openProduct(id){cur=PRODUCTS.find(p=>p.id===id);selPkg=0;drawProduct()}
function drawProduct(){
  const p=cur,pk=p.packages||[];
  const needField=p.field&&p.field.trim()&&!/اختياري/.test(p.field);
  openSheet(`<div class="sh-h">${tileHTML(p,PRODUCTS.indexOf(p))}<div><h3>${esc(p.name)}</h3><p>${esc(p.sub)}</p></div><button class="x" data-close aria-label="إغلاق">${ico('x')}</button></div>
   <span class="lab">اختار الباقة</span>
   <div class="pk">${pk.map((x,i)=>`<label><input type="radio" name="pk" value="${i}" ${i===selPkg?'checked':''}><span class="o"><b>${esc(x.l)}</b><span class="num">${usd(x.p)}</span></span></label>`).join('')}</div>
   ${p.field&&p.field.trim()?`<label class="lab" for="f1">${esc(p.field)}</label><input class="fld" id="f1" autocomplete="off" placeholder="${esc(p.field)}" style="direction:ltr;text-align:right">${needField?'<div class="hint">تأكد من البيانات، الشحن بيروح عليها مباشرة.</div>':''}`:''}
   <div class="sum"><div><small>المجموع</small><small>${profile?`رصيدك: <span class="num">${usd(profile.balance)}</span>`:'لازم تسجّل دخول لتطلب'}</small></div><strong class="num" id="tot">${usd(pk[selPkg]?.p)}</strong></div>
   <div id="perr"></div>
   ${profile?`<button class="btn btn-gold btn-block" id="buy" style="--h:54px;font-size:16px">${ico('bolt',2.4)}اطلب الآن</button>`
     :`<a class="btn btn-gold btn-block" href="#account" style="--h:54px;font-size:16px">${ico('user',2.2)}سجّل دخول لتطلب</a>`}`);
}
async function buy(){
  const p=cur,pk=p.packages[selPkg],f1=$('#f1'),err=$('#perr');err.innerHTML='';
  const needField=p.field&&p.field.trim()&&!/اختياري/.test(p.field);
  if(needField&&(!f1||f1.value.trim().length<3)){f1.classList.add('bad');err.innerHTML=`<div class="err" style="margin-bottom:10px">اكتب ${esc(p.field)} صح لنكمّل.</div>`;f1.focus();return}
  if(+pk.p>+profile.balance){err.innerHTML=`<div class="err" style="margin-bottom:10px">رصيدك ما بيكفي. ناقصك <span class="num">${usd(pk.p-profile.balance)}</span>.</div><a class="btn btn-wine btn-block" href="#wallet" style="margin-bottom:10px">${ico('up')}اشحن المحفظة</a>`;return}
  const b=$('#buy');setBtn(b,true,'جاري إرسال الطلب…');
  const {data,error}=await sb.rpc('place_order',{p_product:p.id,p_pkg:selPkg,p_target:f1?f1.value.trim():''});
  if(error){setBtn(b,false);err.innerHTML=`<div class="err" style="margin-bottom:10px">${esc(errMsg(error))}</div>`;return}
  await loadProfile();refreshTop();
  const o=Array.isArray(data)?data[0]:data;
  openSheet(`<div class="done"><div class="ring wait">${ico('clock',2.6)}</div><h3>وصل طلبك!</h3>
    <p>${esc(o.product_name)} · ${esc(o.package_label)}${o.target?` → <span class="num">${esc(o.target)}</span>`:''}</p>
    <div class="kv"><div><span>رقم الطلب</span><b class="num">#${o.id}</b></div><div><span>المبلغ</span><b class="num">${usd(o.price)}</b></div><div><span>رصيدك الحالي</span><b class="num">${usd(profile.balance)}</b></div></div>
    <p style="font-size:13.5px">عم يتنفذ هلّق. بتشوف الحالة وأي كود أو بيانات بصفحة طلباتي.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><a class="btn btn-ghost" href="#orders">طلباتي</a><button class="btn btn-gold" data-close>تسوّق كمان</button></div></div>`);
}

// ---------- account ----------
let amode='login';
function vAccount(){
  if(profile)return `<section class="wrap sec" style="max-width:560px"><div class="sec-h"><div><h2>حسابي</h2><p>${esc(profile.email)}</p></div></div>
    <div class="panel" style="display:grid;gap:12px">
      <div class="kv" style="margin:0"><div><span>الاسم</span><b>${esc(profile.full_name||'—')}</b></div><div><span>الموبايل</span><b class="num">${esc(profile.phone||'—')}</b></div><div><span>الرصيد</span><b class="num">${usd(profile.balance)}</b></div></div>
      <form id="pwf" novalidate style="display:flex;gap:8px;flex-wrap:wrap"><input class="fld" id="np" type="password" autocomplete="new-password" placeholder="كلمة سر جديدة" style="flex:1;min-width:180px"><button class="btn btn-wine" id="npb">تغيير كلمة السر</button></form>
      <button class="btn btn-ghost" id="logout">تسجيل خروج</button></div></section>`;
  const reg=amode==='register';
  return `<section class="wrap sec" style="max-width:480px">
    <div class="sec-h"><div><h2>${reg?'حساب جديد':'تسجيل الدخول'}</h2><p>${reg?'افتح حسابك ببلاش وابدأ اشحن.':'أهلاً فيك من جديد.'}</p></div></div>
    <form class="panel" id="authf" novalidate>
      <div class="seg" style="margin-bottom:6px"><button type="button" data-am="login" class="${!reg?'on':''}">دخول</button><button type="button" data-am="register" class="${reg?'on':''}">حساب جديد</button></div>
      ${reg?`<label class="lab" for="a_n">الاسم</label><input class="fld" id="a_n" autocomplete="name" required>
      <label class="lab" for="a_p">رقم الموبايل (واتساب)</label><input class="fld" id="a_p" inputmode="tel" autocomplete="tel" style="direction:ltr;text-align:right" placeholder="09xxxxxxxx">`:''}
      <label class="lab" for="a_e">الإيميل</label><input class="fld" id="a_e" type="email" autocomplete="email" style="direction:ltr;text-align:right" required>
      <label class="lab" for="a_w">كلمة السر</label><input class="fld" id="a_w" type="password" autocomplete="${reg?'new-password':'current-password'}" minlength="6" required>
      <div id="aerr"></div>
      <button class="btn btn-gold btn-block" id="asub" style="margin-top:16px;--h:52px">${reg?'افتح الحساب':'دخول'}</button>
      ${!reg?'<button type="button" class="btn btn-ghost btn-block btn-sm" id="forgot" style="margin-top:10px">نسيت كلمة السر؟</button>':''}
    </form></section>`;
}
async function submitAuth(e){
  e.preventDefault();const b=$('#asub'),er=$('#aerr');er.innerHTML='';
  const email=$('#a_e').value.trim(),pw=$('#a_w').value;
  if(!/^\S+@\S+\.\S+$/.test(email)){er.innerHTML='<div class="err">اكتب إيميل صحيح.</div>';return}
  if(pw.length<6){er.innerHTML='<div class="err">كلمة السر لازم تكون 6 أحرف أو أكتر.</div>';return}
  setBtn(b,true);
  let res;
  if(amode==='register')res=await sb.auth.signUp({email,password:pw,options:{data:{full_name:$('#a_n').value.trim(),phone:$('#a_p').value.trim()},emailRedirectTo:location.origin+location.pathname}});
  else res=await sb.auth.signInWithPassword({email,password:pw});
  setBtn(b,false);
  if(res.error){er.innerHTML=`<div class="err">${esc(errMsg(res.error))}</div>`;return}
  if(amode==='register'&&!res.data.session){er.innerHTML='<div class="hint" style="color:var(--ok)">تم! بعتنالك رسالة تأكيد عالإيميل، افتحها وبعدين سجّل دخول.</div>';return}
  toast('أهلاً فيك');location.hash='#home';
}

// ---------- wallet ----------
async function vWallet(){
  if(!profile)return vAccount();
  const {data:tops}=await sb.from('topups').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(8);
  const m=METHODS[wm],recv=(CFG.PAY||{})[wm];
  return `<section class="wrap sec"><div class="sec-h"><div><h2>المحفظة</h2><p>اشحن رصيدك مرة، واطلب منه كل الخدمات.</p></div></div>
  <div class="wgrid">
    <div style="display:grid;gap:14px;min-width:0">
      <div class="walletcard"><small>رصيدك المتاح</small><div class="amt">${usd(profile.balance)}</div><div class="syp">${CFG.RATE?`≈ <span class="num">${Math.round(profile.balance*CFG.RATE).toLocaleString('en')}</span> ل.س`:'الرصيد بالدولار'}</div></div>
      <div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:16px">طلبات الشحن</h3><button class="btn btn-ghost btn-sm" data-reload>${ico('refresh')}تحديث</button></div>
        <div class="list">${(tops||[]).length?tops.map(t=>`<div class="item"><div class="tile mini" style="background:linear-gradient(145deg,${METHODS[t.method].c[0]},${METHODS[t.method].c[1]})"><span class="ini">${METHODS[t.method].lg}</span></div><div class="t"><b class="num" style="text-align:right">${t.currency==='SYP'?(+t.amount_raw).toLocaleString('en')+' ل.س':usd(t.amount_raw)}${t.amount_usd?' → '+usd(t.amount_usd):''}</b><span>${METHODS[t.method].n} · ${when(t.created_at)}</span>${t.admin_note?`<span style="color:var(--bad)">${esc(t.admin_note)}</span>`:''}</div><div class="r">${stPill(t.status)}</div></div>`).join(''):'<div class="empty">ما في طلبات شحن لهلّق.</div>'}</div>
      </div>
    </div>
    <form class="panel" id="wform" novalidate>
      <h3 style="margin:0 0 12px;font-size:16px">اختار طريقة الدفع</h3>
      <div class="methods">${Object.entries(METHODS).map(([k,v])=>`<button type="button" class="mth ${k===wm?'on':''}" data-m="${k}"><span class="lg" style="background:linear-gradient(145deg,${v.c[0]},${v.c[1]})">${v.lg}</span><span><b>${v.n}</b><span>${v.s}</span></span></button>`).join('')}</div>
      <ol class="steps"><li><div>حوّل المبلغ على ${wm==='usdt'?'عنوان USDT (شبكة TRC20 فقط)':'رقم '+m.n} التالي:</div></li></ol>
      <div class="copyrow"><input class="fld" readonly value="${esc(recv||'تواصل مع الدعم لتاخد رقم التحويل')}" aria-label="رقم الاستلام">${recv?`<button type="button" class="btn btn-ghost" data-copy="${esc(recv)}" style="--h:50px">${ico('copy')}نسخ</button>`:''}</div>
      <ol class="steps" style="counter-reset:s 1"><li><div>اكتب المبلغ اللي حوّلته${m.cur==='SYP'?' بالليرة':' بالـ USDT'}:</div></li></ol>
      <input class="fld num" id="wa" type="number" min="1" step="any" placeholder="${m.cur==='SYP'?'مثلاً 500000':'مثلاً 25'}" style="text-align:right">
      <div class="hint" id="wconv">${m.cur==='USD'?'بينضاف للرصيد بالدولار.':(CFG.RATE?'':'بيتحوّل لدولار حسب سعر الصرف وقت الموافقة.')}</div>
      <ol class="steps" style="counter-reset:s 2"><li><div>اكتب رقم العملية${wm==='usdt'?' (TxID)':''} وارفع صورة الإشعار:</div></li></ol>
      <input class="fld" id="wt" autocomplete="off" placeholder="${m.ph}" style="direction:ltr;text-align:right">
      <label class="drop" style="margin-top:10px">${ico('up')}<span id="wfn">ارفع صورة الإشعار${wm==='usdt'?' (اختياري)':''}</span><input type="file" id="wf" accept="image/*"></label>
      <div id="werr"></div>
      <button class="btn btn-gold btn-block" id="wsend" style="--h:54px;font-size:16px;margin-top:16px">${ico('check',2.6)}أرسل طلب الشحن</button>
      <div class="hint" style="text-align:center;margin-top:10px">بيتأكد التحويل وبينضاف الرصيد خلال دقائق.</div>
    </form>
  </div></section>`;
}
async function sendTopup(e){
  e.preventDefault();const m=METHODS[wm],a=+$('#wa').value,tx=$('#wt').value.trim(),file=$('#wf').files[0],er=$('#werr');er.innerHTML='';
  if(!a||a<=0){$('#wa').classList.add('bad');er.innerHTML='<div class="err">اكتب المبلغ اللي حوّلته.</div>';return}
  if(tx.length<4){$('#wt').classList.add('bad');er.innerHTML='<div class="err">اكتب رقم العملية لنقدر نتحقق منها.</div>';return}
  if(wm!=='usdt'&&!file){er.innerHTML='<div class="err">ارفع صورة إشعار التحويل.</div>';return}
  if(file&&file.size>5*1024*1024){er.innerHTML='<div class="err">الصورة أكبر من 5 ميغا، صغّرها وجرّب.</div>';return}
  const b=$('#wsend');setBtn(b,true,'جاري الإرسال…');
  let path=null;
  if(file){path=`${user.id}/${Date.now()}.${(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')}`;
    const up=await sb.storage.from('receipts').upload(path,file,{contentType:file.type});
    if(up.error){setBtn(b,false);er.innerHTML=`<div class="err">ما قدرنا نرفع الصورة: ${esc(errMsg(up.error))}</div>`;return}}
  const {error}=await sb.from('topups').insert({user_id:user.id,method:wm,amount_raw:a,currency:m.cur,tx_ref:tx,receipt_path:path});
  setBtn(b,false);
  if(error){er.innerHTML=`<div class="err">${esc(errMsg(error))}</div>`;return}
  toast('وصل طلبك، رح ينضاف الرصيد بعد التأكيد');route();
}

// ---------- orders ----------
async function vOrders(){
  if(!profile)return vAccount();
  let list='';
  if(otab==='orders'){
    const {data}=await sb.from('orders').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100);
    list=(data||[]).length?data.map(o=>{const p=PRODUCTS.find(x=>x.id===o.product_id)||{name:o.product_name,ini:'SK',cat:'game'};
      return `<div class="item">${tileHTML(p,PRODUCTS.indexOf(p)).replace('class="tile"','class="tile mini"')}<div class="t"><b>${esc(o.product_name)} · ${esc(o.package_label)}</b>${o.target?`<span class="num" style="text-align:right">→ ${esc(o.target)}</span>`:''}${o.delivery?`<span class="deliv">${esc(o.delivery)}</span>`:''}<span>#${o.id} · ${when(o.created_at)}</span></div><div class="r"><span class="num">${usd(o.price)}</span>${stPill(o.status)}</div></div>`}).join('')
      :'<div class="empty">ما عندك طلبات لهلّق. <a href="#store" style="color:var(--gold2)">ابدأ من المتجر</a></div>';
  } else {
    const {data}=await sb.from('ledger').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100);
    list=(data||[]).length?data.map(t=>`<div class="item"><div class="tile mini" style="background:${t.kind==='in'?'linear-gradient(145deg,#2E6B4F,#123526)':'linear-gradient(145deg,#7A1830,#3E0815)'}"><span class="ini">${t.kind==='in'?'+':'−'}</span></div><div class="t"><b>${esc(t.note)}</b><span>${when(t.created_at)}</span></div><div class="r"><span class="num" style="color:${t.kind==='in'?'var(--ok)':'var(--beige)'}">${t.kind==='in'?'+':'−'}${usd(t.amount)}</span></div></div>`).join(''):'<div class="empty">ما في حركات على رصيدك لهلّق.</div>';
  }
  return `<section class="wrap sec"><div class="sec-h"><div><h2>طلباتي</h2><p>حالة كل طلب، والأكواد والبيانات بتبين هون.</p></div><button class="btn btn-ghost btn-sm" data-reload>${ico('refresh')}تحديث</button></div>
   <div class="tabs"><button class="btn btn-sm ${otab==='orders'?'btn-wine':'btn-ghost'}" data-ot="orders">الطلبات</button><button class="btn btn-sm ${otab==='tx'?'btn-wine':'btn-ghost'}" data-ot="tx">حركة الرصيد</button></div>
   <div class="list">${list}</div></section>`;
}

// ---------- admin ----------
let editId=null;
async function vAdmin(){
  if(!profile||!profile.is_admin)return `<section class="wrap sec"><div class="empty">هي الصفحة للإدارة بس.</div></section>`;
  const [pt,po]=await Promise.all([
    sb.from('topups').select('*,profiles(email,full_name,phone)').eq('status','pending').order('created_at'),
    sb.from('orders').select('*,profiles(email,full_name,phone)').eq('status','pending').order('created_at')]);
  const tops=pt.data||[],ords=po.data||[];
  const tabs=[['topups',`شحن الرصيد (${tops.length})`],['orders',`الطلبات (${ords.length})`],['products','الخدمات والأسعار'],['users','رصيد زبون']];
  let body='';
  if(atab==='topups')body=tops.length?`<div class="list">${tops.map(t=>{const sug=t.currency==='USD'?t.amount_raw:(CFG.RATE?(t.amount_raw/CFG.RATE).toFixed(2):'');
    return `<div class="item adm"><div class="tile mini" style="background:linear-gradient(145deg,${METHODS[t.method].c[0]},${METHODS[t.method].c[1]})"><span class="ini">${METHODS[t.method].lg}</span></div>
     <div class="t"><b class="num" style="text-align:right">${t.currency==='SYP'?(+t.amount_raw).toLocaleString('en')+' ل.س':usd(t.amount_raw)}</b><span class="num" style="text-align:right">عملية: ${esc(t.tx_ref)}</span><span>${esc(t.profiles?.full_name||'')} · ${esc(t.profiles?.email||'')} · <span class="num">${esc(t.profiles?.phone||'')}</span></span><span>${when(t.created_at)}${t.receipt_path?` · <button class="lnk" data-rc="${esc(t.receipt_path)}">شوف الإشعار</button>`:''}</span></div>
     <div class="acts"><input class="fld num" data-usd="${t.id}" type="number" step="0.01" placeholder="$" value="${sug}" aria-label="المبلغ بالدولار"><button class="btn btn-gold btn-sm" data-ap="${t.id}">إضافة</button><button class="btn btn-ghost btn-sm" data-rj="${t.id}">رفض</button></div></div>`}).join('')}</div>`:'<div class="empty">ما في طلبات شحن بانتظارك.</div>';
  if(atab==='orders')body=ords.length?`<div class="list">${ords.map(o=>`<div class="item adm"><div class="t"><b>#${o.id} · ${esc(o.product_name)} · ${esc(o.package_label)} · <span class="num">${usd(o.price)}</span></b>${o.target?`<span class="num tgt" style="text-align:right">${esc(o.target)} <button class="lnk" data-copy="${esc(o.target)}">نسخ</button></span>`:''}<span>${esc(o.profiles?.full_name||'')} · ${esc(o.profiles?.email||'')} · <span class="num">${esc(o.profiles?.phone||'')}</span> · ${when(o.created_at)}</span></div>
     <div class="acts" style="flex-wrap:wrap"><input class="fld" data-dl="${o.id}" placeholder="للزبون: الكود / الرقم / ملاحظة (اختياري)"><button class="btn btn-gold btn-sm" data-cp="${o.id}">تم التنفيذ</button><button class="btn btn-ghost btn-sm" data-rf="${o.id}">إرجاع المبلغ</button></div></div>`).join('')}</div>`:'<div class="empty">ما في طلبات بانتظار التنفيذ.</div>';
  if(atab==='products'){
    if(editId!==null){const p=editId==='new'?{id:'',cat:'game',name:'',ini:'',img:'',sub:'',field:'ID اللاعب',packages:[{l:'',p:''}],active:true,hot:false,sort:100}:PRODUCTS.find(x=>x.id===editId);
      body=`<form id="pform" novalidate><div class="agrid">
        <div><label class="lab" for="e_name">الاسم الظاهر</label><input class="fld" id="e_name" value="${esc(p.name)}" required></div>
        <div><label class="lab" for="e_id">المعرف (إنجليزي بدون مسافات)</label><input class="fld" id="e_id" value="${esc(p.id)}" ${editId!=='new'?'readonly':''} style="direction:ltr;text-align:right" placeholder="steam"></div>
        <div><label class="lab" for="e_cat">القسم</label><select class="fld" id="e_cat">${CATS.filter(c=>c.id!=='all').map(c=>`<option value="${c.id}" ${c.id===p.cat?'selected':''}>${c.n}</option>`).join('')}</select></div>
        <div><label class="lab" for="e_ini">اختصار (إذا ما في صورة)</label><input class="fld" id="e_ini" value="${esc(p.ini)}" style="direction:ltr;text-align:right"></div>
        <div><label class="lab" for="e_sub">سطر الوصف</label><input class="fld" id="e_sub" value="${esc(p.sub)}"></div>
        <div><label class="lab" for="e_field">الحقل المطلوب من الزبون</label><input class="fld" id="e_field" value="${esc(p.field)}" placeholder="اتركه فاضي إذا ما بدك شي"></div>
        <div><label class="lab" for="e_sort">الترتيب (الأصغر أول)</label><input class="fld num" id="e_sort" type="number" value="${p.sort}" style="text-align:right"></div>
        <div style="display:flex;gap:18px;align-items:end;padding-bottom:12px"><label><input type="checkbox" id="e_active" ${p.active?'checked':''}> ظاهرة بالمتجر</label><label><input type="checkbox" id="e_hot" ${p.hot?'checked':''}> الأكثر طلباً</label></div>
      </div>
      <span class="lab">الصورة</span>
      <div class="imgrow"><div class="prev">${tileHTML(p)}</div><div style="flex:1;min-width:0;display:grid;gap:8px">
        <label class="drop">${ico('img')}<span id="e_fn">ارفع صورة من جهازك (مربعة أو أفقية)</span><input type="file" id="e_file" accept="image/*"></label>
        <input class="fld" id="e_img" value="${esc(p.img||'')}" placeholder="أو الصق رابط صورة" style="direction:ltr;text-align:left;font-size:13px"></div></div>
      <span class="lab">الباقات والأسعار (بالدولار)</span>
      <div id="pkrows">${(p.packages||[]).map(x=>pkRow(x)).join('')}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="addpk" style="margin-top:8px">${ico('plus')}باقة جديدة</button>
      <div id="eerr"></div>
      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button class="btn btn-gold" id="psave">${ico('check',2.6)}حفظ</button><button type="button" class="btn btn-ghost" data-pe="">رجوع</button></div></form>`;
    } else body=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap"><span class="hint" style="margin:0">اكبس على أي خدمة لتعدّل اسمها، صورتها، أو أسعارها.</span><button class="btn btn-gold btn-sm" data-pe="new">${ico('plus',2.4)}خدمة جديدة</button></div>
      <div class="list">${PRODUCTS.map((p,i)=>`<button class="item" data-pe="${esc(p.id)}" style="border:0;cursor:pointer;text-align:right;width:100%">${tileHTML(p,i).replace('class="tile"','class="tile mini"')}<div class="t"><b>${esc(p.name)}</b><span>${CATS.find(c=>c.id===p.cat)?.n} · ${(p.packages||[]).length} باقات · من ${usd(minPrice(p))}</span></div><div class="r">${p.active?'<span class="pill ok">ظاهرة</span>':'<span class="pill bad">مخفية</span>'}</div></button>`).join('')}</div>`;
  }
  if(atab==='users')body=`<form id="uform" novalidate><div class="agrid">
     <div><label class="lab" for="u_e">إيميل الزبون</label><input class="fld" id="u_e" type="email" style="direction:ltr;text-align:right"></div>
     <div><label class="lab" for="u_a">المبلغ بالدولار (اكتب بالسالب للخصم)</label><input class="fld num" id="u_a" type="number" step="0.01" style="text-align:right"></div></div>
     <label class="lab" for="u_n">السبب (بيبين للزبون)</label><input class="fld" id="u_n" placeholder="مثلاً: تعويض أو هدية">
     <button class="btn btn-gold" id="usave" style="margin-top:14px">تطبيق</button></form>`;
  return `<section class="wrap sec"><div class="sec-h"><div><h2>لوحة التحكم</h2><p>كل شي بيتعدل من هون، وبيبين للزباين فوراً.</p></div><button class="btn btn-ghost btn-sm" data-reload>${ico('refresh')}تحديث</button></div>
   <div class="agrid stats"><div class="stat"><small>شحن بانتظارك</small><b>${tops.length}</b></div><div class="stat"><small>طلبات بانتظار التنفيذ</small><b>${ords.length}</b></div><div class="stat"><small>الخدمات</small><b>${PRODUCTS.length}</b></div></div>
   <div class="tabs">${tabs.map(([k,l])=>`<button class="btn btn-sm ${atab===k?'btn-wine':'btn-ghost'}" data-at="${k}">${l}</button>`).join('')}</div>
   <div class="panel">${body}</div></section>`;
}
const pkRow=x=>`<div class="pkrow"><input class="fld" data-k="l" value="${esc(x.l)}" placeholder="اسم الباقة، مثلاً 60 UC"><input class="fld num" data-k="p" type="number" step="0.01" value="${esc(x.p)}" placeholder="السعر $" style="text-align:right"><button type="button" class="x" data-delpk aria-label="حذف الباقة">${ico('trash')}</button></div>`;

// يصغّر الصورة لعرض أقصى 800px ويحوّلها JPEG (بيحل مشكلة صور الموبايل الكبيرة)
function shrink(file,max=800){return new Promise(res=>{const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b),'image/jpeg',.85)};
  img.onerror=()=>{URL.revokeObjectURL(u);res(null)};img.src=u})}
async function saveProduct(e){
  e.preventDefault();const er=$('#eerr');er.innerHTML='';const b=$('#psave');
  const id=$('#e_id').value.trim().toLowerCase();
  const packages=[...document.querySelectorAll('.pkrow')].map(r=>({l:r.querySelector('[data-k=l]').value.trim(),p:+r.querySelector('[data-k=p]').value})).filter(x=>x.l&&x.p>0);
  if(!$('#e_name').value.trim())return er.innerHTML='<div class="err">اكتب اسم الخدمة.</div>';
  if(!/^[a-z0-9-]{2,30}$/.test(id))return er.innerHTML='<div class="err">المعرف لازم يكون أحرف إنجليزية صغيرة أو أرقام بدون مسافات.</div>';
  if(!packages.length)return er.innerHTML='<div class="err">حط باقة وحدة على الأقل مع سعرها.</div>';
  setBtn(b,true,'جاري الحفظ…');
  let img=$('#e_img').value.trim()||null;const f=$('#e_file').files[0];
  if(f){const blob=await shrink(f);
    if(!blob){setBtn(b,false);const m='ما قدرنا نقرأ الصورة، جرّب صورة تانية (JPG أو PNG).';toast(m,false);return er.innerHTML=`<div class="err">${m}</div>`}
    const path=`${id}-${Date.now()}.jpg`;
    const up=await sb.storage.from('products').upload(path,blob,{contentType:'image/jpeg',upsert:true});
    if(up.error){setBtn(b,false);const m='فشل رفع الصورة: '+errMsg(up.error);toast(m,false);return er.innerHTML=`<div class="err">${esc(m)}</div>`}
    img=sb.storage.from('products').getPublicUrl(path).data.publicUrl;}
  const row={id,cat:$('#e_cat').value,name:$('#e_name').value.trim(),ini:$('#e_ini').value.trim(),sub:$('#e_sub').value.trim(),field:$('#e_field').value.trim(),img,packages,sort:+$('#e_sort').value||100,active:$('#e_active').checked,hot:$('#e_hot').checked};
  const {error}=editId==='new'?await sb.from('products').insert(row):await sb.from('products').update(row).eq('id',id);
  setBtn(b,false);
  if(error){const m=/duplicate/.test(error.message)?'في خدمة بنفس المعرف، غيّره.':errMsg(error);toast(m,false);return er.innerHTML=`<div class="err">${esc(m)}</div>`}
  toast('انحفظت الخدمة');editId=null;await loadProducts();route();
}

// =================== ROUTER ===================
async function route(){
  closeSheet();
  const h=(location.hash||'#home').slice(1);
  const r=['wallet','orders','admin','account'].includes(h)?h:'home';
  document.querySelectorAll('[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===r));
  if(r!=='home')$('#app').innerHTML='<div class="wrap sec"><div class="empty"><span class="spin" style="display:inline-block;width:22px;height:22px;border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:sp .7s linear infinite"></span></div></div>';
  const html=r==='wallet'?await vWallet():r==='orders'?await vOrders():r==='admin'?await vAdmin():r==='account'?vAccount():vHome();
  $('#app').innerHTML=html;
  if(r==='home'){renderGrid();if(h==='store')setTimeout(()=>$('#store')?.scrollIntoView({behavior:'smooth'}),30)}
  refreshTop();
}
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='store'&&$('#store')){$('#store').scrollIntoView({behavior:'smooth'});return}route();if(h!=='store')scrollTo(0,0)});

// =================== EVENTS ===================
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a');if(!t)return;
  if(t.dataset.close!==undefined)closeSheet();
  if(t.dataset.cat){curCat=t.dataset.cat;document.querySelectorAll('.cat').forEach(c=>c.classList.toggle('on',c.dataset.cat===curCat));renderGrid()}
  if(t.dataset.p)openProduct(t.dataset.p);
  if(t.id==='buy')buy();
  if(t.dataset.m){wm=t.dataset.m;route()}
  if(t.dataset.ot){otab=t.dataset.ot;route()}
  if(t.dataset.at){atab=t.dataset.at;editId=null;route()}
  if(t.dataset.am){amode=t.dataset.am;route()}
  if(t.dataset.reload!==undefined){await loadProfile();await loadProducts();route()}
  if(t.id==='logout'){await sb.auth.signOut();toast('سجّلت خروج');location.hash='#home'}
  if(t.id==='forgot'){const em=$('#a_e').value.trim();if(!em){$('#aerr').innerHTML='<div class="err">اكتب إيميلك فوق أولاً.</div>';return}
    const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});$('#aerr').innerHTML=error?`<div class="err">${esc(errMsg(error))}</div>`:'<div class="hint" style="color:var(--ok)">بعتنالك رابط لتغيير كلمة السر.</div>'}
  if(t.dataset.copy){const v=t.dataset.copy;try{await navigator.clipboard.writeText(v);toast('انسخ: '+v)}catch(_){toast('انسخه يدوياً: '+v)}}
  // admin
  if(t.dataset.ap){const v=+document.querySelector(`[data-usd="${t.dataset.ap}"]`).value;if(!(v>0))return toast('اكتب المبلغ بالدولار أولاً',false);
    setBtn(t,true,'');const {error}=await sb.rpc('approve_topup',{p_id:+t.dataset.ap,p_usd:v});if(error){setBtn(t,false);return toast(errMsg(error),false)}toast('انضاف الرصيد للزبون');route()}
  if(t.dataset.rj){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='متأكد؟';return}
    const {error}=await sb.rpc('reject_topup',{p_id:+t.dataset.rj,p_note:'ما لقينا التحويل، تواصل مع الدعم'});if(error)return toast(errMsg(error),false);toast('انرفض الطلب',false);route()}
  if(t.dataset.cp){setBtn(t,true,'');const d=document.querySelector(`[data-dl="${t.dataset.cp}"]`).value.trim();const {error}=await sb.rpc('complete_order',{p_id:+t.dataset.cp,p_delivery:d||null});if(error){setBtn(t,false);return toast(errMsg(error),false)}toast('انعلّم الطلب كمنفّذ');route()}
  if(t.dataset.rf){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='متأكد؟';return}
    const d=document.querySelector(`[data-dl="${t.dataset.rf}"]`).value.trim();const {error}=await sb.rpc('refund_order',{p_id:+t.dataset.rf,p_note:d||null});if(error)return toast(errMsg(error),false);toast('رجع المبلغ لرصيد الزبون');route()}
  if(t.dataset.rc){const {data,error}=await sb.storage.from('receipts').createSignedUrl(t.dataset.rc,600);if(error)return toast(errMsg(error),false);
    openSheet(`<div class="sh-h"><div><h3>صورة الإشعار</h3></div><button class="x" data-close aria-label="إغلاق">${ico('x')}</button></div><img src="${esc(data.signedUrl)}" alt="صورة إشعار التحويل" style="width:100%;border-radius:14px">`)}
  if(t.dataset.pe!==undefined){editId=t.dataset.pe||null;route()}
  if(t.id==='addpk')$('#pkrows').insertAdjacentHTML('beforeend',pkRow({l:'',p:''}));
  if(t.dataset.delpk!==undefined)t.closest('.pkrow').remove();
});
document.addEventListener('submit',e=>{
  if(e.target.id==='authf')submitAuth(e);
  if(e.target.id==='pwf'){e.preventDefault();(async()=>{const v=$('#np').value;if(v.length<6)return toast('كلمة السر لازم تكون 6 أحرف أو أكتر',false);const b=$('#npb');setBtn(b,true);const {error}=await sb.auth.updateUser({password:v});setBtn(b,false);if(error)return toast(errMsg(error),false);toast('اتغيّرت كلمة السر');$('#np').value=''})()}
  if(e.target.id==='wform')sendTopup(e);
  if(e.target.id==='pform')saveProduct(e);
  if(e.target.id==='uform'){e.preventDefault();(async()=>{const b=$('#usave');setBtn(b,true);const {error}=await sb.rpc('admin_adjust',{p_email:$('#u_e').value.trim(),p_amount:+$('#u_a').value,p_note:$('#u_n').value.trim()||null});setBtn(b,false);if(error)return toast(errMsg(error),false);toast('اتعدّل رصيد الزبون');e.target.reset()})()}
});
$('#scrim').addEventListener('click',closeSheet);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
document.addEventListener('input',e=>{
  if(e.target.id==='q'){q=e.target.value;renderGrid()}
  if(e.target.classList.contains('fld'))e.target.classList.remove('bad');
  if(e.target.id==='wa'&&METHODS[wm].cur==='SYP'&&CFG.RATE){$('#wconv').innerHTML=`بينضاف لرصيدك تقريباً <b class="num" style="color:var(--gold2)">${usd((+e.target.value||0)/CFG.RATE)}</b>`}
});
function onFile(e){
  if(e.target.id==='wf'&&e.target.files[0])$('#wfn').textContent=e.target.files[0].name;
  if(e.target.id==='e_file'&&e.target.files[0]){const f=e.target.files[0];$('#e_fn').textContent='✓ '+f.name+' ('+Math.round(f.size/1024)+' KB)';
    const r=new FileReader();r.onload=()=>{$('.imgrow .prev').innerHTML=`<div class="tile" style="background:#1D0B0F url('${r.result}') center/cover no-repeat"></div>`};r.onerror=()=>toast('ما قدرنا نقرأ الصورة، جرّب صورة تانية',false);r.readAsDataURL(f)}
}
document.addEventListener('change',e=>{
  if(e.target.name==='pk'){selPkg=+e.target.value;$('#tot').textContent=usd(cur.packages[selPkg].p)}
  onFile(e);
});
document.addEventListener('input',e=>{if(e.target.type==='file')onFile(e)});

// =================== START ===================
(async function start(){
  document.querySelectorAll('[data-support]').forEach(el=>el.textContent=CFG.SUPPORT||'');
  document.querySelectorAll('[data-support-copy]').forEach(el=>el.dataset.copy=(CFG.SUPPORT||'').replace(/\s/g,''));
  if(!CFG.SUPABASE_URL||!CFG.SUPABASE_ANON_KEY||!window.supabase){
    $('#app').innerHTML=`<section class="wrap sec" style="max-width:640px"><div class="panel"><h2 style="font-family:var(--display);font-weight:400;margin:0 0 8px">الموقع لسا ما انربط بالسيرفر</h2><p style="color:var(--muted)">افتح ملف <b>config.js</b> وحط فيه <b>SUPABASE_URL</b> و <b>SUPABASE_ANON_KEY</b> من Supabase → Project Settings → API، وبعدين ارفع الملف من جديد.</p></div></section>`;return}
  sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
  const {data:{session}}=await sb.auth.getSession();user=session?.user||null;
  await Promise.all([loadProducts(),loadProfile()]);
  sb.auth.onAuthStateChange(async(ev,s)=>{const nu=s?.user||null;if((nu&&nu.id)!==(user&&user.id)){user=nu;await loadProfile();route()}
    if(ev==='PASSWORD_RECOVERY'){location.hash='#account';toast('اكتب كلمة سر جديدة من صفحة حسابي')}});
  route();
  setInterval(async()=>{if(user&&!document.hidden){const old=profile?.balance;await loadProfile();if(profile&&old!==profile.balance){refreshTop();toast('اتحدّث رصيدك: '+usd(profile.balance))}}},30000);
})();
