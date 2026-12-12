import './style.css';
const KEY = 'social-desk-v1';
const initial = {
  accounts: [
    { id: 1, name: 'الحساب الرئيسي', label: 'شخصي', status: 'مضاف يدوياً', pages: 2, note: 'الحساب الأساسي لإدارة الصفحات' },
    { id: 2, name: 'حساب الأخبار', label: 'إعلامي', status: 'مضاف يدوياً', pages: 1, note: 'مخصص للمتابعة والنشر' },
    { id: 3, name: 'حساب المجتمع', label: 'مجتمعي', status: 'مضاف يدوياً', pages: 1, note: '' }
  ],
  pages: [
    { id: 1, name: 'صفحة أخبار المدينة', owner: 'الحساب الرئيسي', category: 'أخبار', url: 'https://facebook.com/' },
    { id: 2, name: 'صفحة المبادرات', owner: 'الحساب الرئيسي', category: 'مجتمع', url: 'https://facebook.com/' },
    { id: 3, name: 'نبض يبرود', owner: 'حساب الأخبار', category: 'إعلام', url: 'https://facebook.com/' },
    { id: 4, name: 'مساحة أهل البلد', owner: 'حساب المجتمع', category: 'مجتمع', url: 'https://facebook.com/' }
  ],
  posts: [
    { id: 1, title: 'منشور حملة التعريف', url: 'https://facebook.com/', group: 'حملة تعريفية', date: '2026-12-10', status: 'قيد المتابعة', note: 'متابعة الرابط والتفاعل الطبيعي' },
    { id: 2, title: 'إعلان المبادرة الجديدة', url: 'https://facebook.com/', group: 'مبادرات', date: '2026-12-08', status: 'تمت المراجعة', note: '' }
  ],
  activity: [
    { id: 1, text: 'تم إنشاء مساحة العمل', time: 'اليوم', type: 'system' },
    { id: 2, text: 'تمت إضافة 4 صفحات عامة', time: 'اليوم', type: 'page' },
    { id: 3, text: 'تم حفظ رابطَي منشور', time: 'مؤخراً', type: 'post' }
  ]
};
let state = load();
let current = 'dashboard';
let modalType = null;
let searchTerm = '';
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(initial); } catch { return structuredClone(initial); } }
function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name) => ({dashboard:'▦',accounts:'◉',pages:'▣',posts:'▤',activity:'◷',settings:'⚙'}[name] || '•');
const nav = [ ['dashboard','نظرة عامة'],['accounts','الحسابات'],['pages','الصفحات العامة'],['posts','المنشورات'],['activity','سجل النشاط'] ];
function shell(){
  $('#app').innerHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="brand"><div class="brand-mark">S</div><div><b>Social Desk</b><small>مساحة الإدارة الخاصة</small></div></div>
      <div class="workspace"><span class="online-dot"></span><div><b>مساحة عملي</b><small>حساب شخصي</small></div><span class="chev">⌄</span></div>
      <div class="nav-label">القائمة الرئيسية</div>
      <nav>${nav.map(([id,label])=>`<button class="nav-item ${current===id?'active':''}" data-page="${id}"><span class="nav-icon">${icon(id)}</span><span>${label}</span>${id==='accounts'?`<em>${state.accounts.length}</em>`:''}</button>`).join('')}</nav>
      <div class="sidebar-bottom"><button class="nav-item ${current==='settings'?'active':''}" data-page="settings"><span class="nav-icon">⚙</span><span>الإعدادات</span></button><div class="profile"><div class="avatar">م</div><div><b>مدير المساحة</b><small>وصول خاص</small></div><span class="dots">•••</span></div></div>
    </aside>
    <main class="main"><header class="topbar"><button class="mobile-menu" id="mobileMenu">☰</button><div class="crumb">مساحة العمل <span>/</span> <b>${pageTitle()}</b></div><div class="top-actions"><span class="today">${new Intl.DateTimeFormat('ar',{weekday:'long',day:'numeric',month:'long'}).format(new Date())}</span><button class="icon-btn" title="الإشعارات">♧<i></i></button><div class="avatar small-avatar">م</div></div></header><section class="content">${renderPage()}</section><footer>Social Desk <span>•</span> نسخة أولية خاصة — بياناتك محفوظة على هذا المتصفح</footer></main>
    <div id="modal-root"></div>`;
  bindShell();
}
function pageTitle(){ return ({dashboard:'نظرة عامة',accounts:'الحسابات',pages:'الصفحات العامة',posts:'المنشورات',activity:'سجل النشاط',settings:'الإعدادات'})[current]; }
function heading(title, desc, action=''){return `<div class="page-heading"><div><div class="eyebrow">مساحة الإدارة</div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`;}
function stat(label,value,sub,ico,cls=''){return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon ${cls}">${ico}</span></div><strong>${value}</strong><small>${sub}</small></article>`;}
function renderPage(){
 if(current==='dashboard') return dashboard();
 if(current==='accounts') return accountsPage();
 if(current==='pages') return pagesPage();
 if(current==='posts') return postsPage();
 if(current==='activity') return activityPage();
 return settingsPage();
}
function dashboard(){return `${heading('أهلاً بك 👋','هذه نظرة سريعة على الحسابات والصفحات والمنشورات التي تديرها.','<button class="btn primary" data-modal="post">＋ إضافة منشور</button>')}
 <div class="stats-grid">${stat('الحسابات المسجلة',state.accounts.length,'حسابات أضفتها للمساحة','◉','violet')}${stat('الصفحات العامة',state.pages.length,'صفحات مرتبطة بحساباتك','▣','blue')}${stat('المنشورات المحفوظة',state.posts.length,'روابط ضمن سجل المتابعة','▤','orange')}${stat('عناصر تحتاج متابعة',state.posts.filter(p=>p.status==='قيد المتابعة').length,'منشورات بحالة قيد المتابعة','◷','green')}</div>
 <div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>آخر المنشورات</h2><p>روابط أضفتها مؤخراً للمتابعة</p></div><button class="text-btn" data-page="posts">عرض الكل ←</button></div>${state.posts.length?`<div class="table-wrap"><table><thead><tr><th>المنشور</th><th>المجموعة</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>${state.posts.slice(0,5).map(postRow).join('')}</tbody></table></div>`:empty('لا توجد منشورات بعد','أضف رابط منشور ليظهر هنا.')}</section>
 <section class="panel quick-panel"><div class="panel-head"><div><h2>إضافة سريعة</h2><p>اختصارات لإدارة مساحة العمل</p></div><span class="spark">✦</span></div><button class="quick-action" data-modal="account"><span class="quick-icon purple">◉</span><span><b>إضافة حساب</b><small>سجّل حساباً ضمن قائمتك</small></span><i>←</i></button><button class="quick-action" data-modal="page"><span class="quick-icon blue">▣</span><span><b>إضافة صفحة عامة</b><small>اربط صفحة بأحد حساباتك</small></span><i>←</i></button><button class="quick-action" data-modal="post"><span class="quick-icon orange">▤</span><span><b>حفظ منشور</b><small>أضف رابطاً إلى سجل المتابعة</small></span><i>←</i></button></section></div>
 <div class="notice"><span class="notice-icon">i</span><div><b>معلومة حول ربط فيسبوك</b><p>هذه النسخة تنظّم بيانات الحسابات والصفحات والروابط محلياً. لا تطلب كلمات مرور فيسبوك ولا تنفّذ تفاعلات آلية. الربط الرسمي يحتاج تطبيق Meta وصلاحيات ومراجعة مناسبة.</p></div></div>`;}
function postRow(p){return `<tr><td><div class="item-cell"><span class="row-icon post-icon">▤</span><div><b>${esc(p.title)}</b><small>${esc(p.url)}</small></div></div></td><td>${esc(p.group||'—')}</td><td><span class="status ${p.status==='تمت المراجعة'?'done':'pending'}">${esc(p.status)}</span></td><td>${esc(p.date||'—')}</td></tr>`;}
function toolbar(placeholder,button,label){return `<div class="toolbar"><div class="search"><span>⌕</span><input id="searchInput" placeholder="${placeholder}" value="${esc(searchTerm)}"></div>${button?`<button class="btn primary" data-modal="${button}">＋ ${label}</button>`:''}</div>`;}
function accountsPage(){let rows=state.accounts.filter(a=>(a.name+a.label+a.note).toLowerCase().includes(searchTerm.toLowerCase()));return `${heading('الحسابات','نظّم حساباتك الشخصية في مكان واحد، دون تخزين كلمات المرور أو بيانات الدخول.', '<button class="btn primary" data-modal="account">＋ إضافة حساب</button>')}${toolbar('ابحث عن حساب...','account','إضافة حساب')}<div class="cards-grid">${rows.map(a=>`<article class="entity-card"><div class="entity-top"><div class="entity-avatar">◉</div><span class="status neutral">${esc(a.status)}</span></div><h3>${esc(a.name)}</h3><p>${esc(a.label||'بدون تصنيف')} · ${a.pages||0} صفحة مرتبطة</p><div class="entity-note">${esc(a.note||'لا توجد ملاحظات لهذا الحساب.')}</div><div class="entity-footer"><button class="text-btn" data-edit="account" data-id="${a.id}">تعديل التفاصيل</button><button class="danger-link" data-delete="account" data-id="${a.id}">حذف</button></div></article>`).join('')||empty('لا توجد نتائج','جرّب تغيير عبارة البحث.')}</div>`;}
function pagesPage(){let rows=state.pages.filter(p=>(p.name+p.owner+p.category).toLowerCase().includes(searchTerm.toLowerCase()));return `${heading('الصفحات العامة','قائمة بالصفحات التي تديرها والحساب المسؤول عن كل صفحة.','<button class="btn primary" data-modal="page">＋ إضافة صفحة</button>')}${toolbar('ابحث عن صفحة...','page','إضافة صفحة')}<div class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>الصفحة</th><th>الحساب المسؤول</th><th>التصنيف</th><th>الرابط</th><th></th></tr></thead><tbody>${rows.map(p=>`<tr><td><div class="item-cell"><span class="row-icon page-icon">▣</span><b>${esc(p.name)}</b></div></td><td>${esc(p.owner)}</td><td><span class="tag">${esc(p.category||'عام')}</span></td><td><a class="url-link" href="${esc(p.url)}" target="_blank" rel="noreferrer">فتح الرابط ↗</a></td><td><button class="more-btn" data-edit="page" data-id="${p.id}">•••</button> <button class="danger-link" data-delete="page" data-id="${p.id}">حذف</button></td></tr>`).join('')||`<tr><td colspan="5">${empty('لا توجد صفحات','أضف أول صفحة عامة.')}</td></tr>`}</tbody></table></div></div>`;}
function postsPage(){let rows=state.posts.filter(p=>(p.title+p.group+p.url+p.status).toLowerCase().includes(searchTerm.toLowerCase()));return `${heading('المنشورات','احفظ روابط المنشورات وصنّفها وتابع حالتها ضمن حملاتك.','<button class="btn primary" data-modal="post">＋ إضافة منشور</button>')}${toolbar('ابحث عن منشور أو حملة...','post','إضافة منشور')}<div class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>المنشور</th><th>المجموعة</th><th>الحالة</th><th>تاريخ الإضافة</th><th>إجراءات</th></tr></thead><tbody>${rows.map(p=>`<tr><td><div class="item-cell"><span class="row-icon post-icon">▤</span><div><b>${esc(p.title)}</b><small>${esc(p.url)}</small></div></div></td><td>${esc(p.group||'—')}</td><td><select class="status-select" data-status="${p.id}"><option ${p.status==='قيد المتابعة'?'selected':''}>قيد المتابعة</option><option ${p.status==='تمت المراجعة'?'selected':''}>تمت المراجعة</option><option ${p.status==='مؤرشف'?'selected':''}>مؤرشف</option></select></td><td>${esc(p.date||'—')}</td><td><button class="text-btn" data-edit="post" data-id="${p.id}">تعديل</button> <button class="danger-link" data-delete="post" data-id="${p.id}">حذف</button></td></tr>`).join('')||`<tr><td colspan="5">${empty('لا توجد منشورات','احفظ رابط أول منشور للمتابعة.')}</td></tr>`}</tbody></table></div></div>`;}
function activityPage(){return `${heading('سجل النشاط','آخر التغييرات التي أجريتها ضمن مساحة العمل.','<button class="btn secondary" id="exportBtn">↓ تصدير البيانات</button>')}<div class="panel activity-panel"><div class="timeline">${state.activity.slice().reverse().map(a=>`<div class="timeline-row"><span class="timeline-dot">${a.type==='page'?'▣':a.type==='post'?'▤':'✦'}</span><div><b>${esc(a.text)}</b><small>${esc(a.time)}</small></div></div>`).join('')}</div></div>`;}
function settingsPage(){return `${heading('الإعدادات','تحكم ببيانات مساحة العمل وطريقة حفظها.')}<div class="settings-grid"><div class="panel setting-card"><span class="setting-symbol">▤</span><h2>النسخ الاحتياطي</h2><p>صدّر الحسابات والصفحات والمنشورات إلى ملف JSON للاحتفاظ بنسخة لديك.</p><button class="btn primary" id="exportBtn">↓ تصدير نسخة احتياطية</button></div><div class="panel setting-card"><span class="setting-symbol">⌂</span><h2>مكان حفظ البيانات</h2><p>تحفظ هذه النسخة البيانات محلياً داخل المتصفح الحالي. لن تظهر تلقائياً على جهاز آخر.</p><span class="status neutral">تخزين محلي</span></div><div class="panel setting-card"><span class="setting-symbol">♢</span><h2>الخصوصية والأمان</h2><p>لا تدخل كلمات مرور فيسبوك أو رموز التحقق هنا. لا تشارك جهازك أو ملف النسخة الاحتياطية مع الآخرين.</p><span class="status done">لا تُخزّن كلمات المرور</span></div><div class="panel setting-card"><span class="setting-symbol">↺</span><h2>إعادة ضبط البيانات</h2><p>إعادة البيانات التجريبية وحذف العناصر التي أضفتها من هذا المتصفح.</p><button class="btn danger" id="resetBtn">إعادة ضبط التطبيق</button></div></div>`;}
function empty(title,desc){return `<div class="empty"><span>⌕</span><b>${title}</b><small>${desc}</small></div>`;}
function bindShell(){
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>{current=b.dataset.page;searchTerm='';shell();}));
 document.querySelectorAll('[data-modal]').forEach(b=>b.addEventListener('click',()=>openModal(b.dataset.modal)));
 $('#mobileMenu')?.addEventListener('click',()=>$('#sidebar').classList.toggle('show'));
 $('#searchInput')?.addEventListener('input',e=>{searchTerm=e.target.value;let pos=e.target.selectionStart;shell();let n=$('#searchInput');n?.focus();n?.setSelectionRange(pos,pos);});
 document.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>removeItem(b.dataset.delete,Number(b.dataset.id))));
 document.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>openModal(b.dataset.edit,Number(b.dataset.id))));
 document.querySelectorAll('[data-status]').forEach(s=>s.addEventListener('change',()=>{let p=state.posts.find(x=>x.id===Number(s.dataset.status));if(p){p.status=s.value;log(`تم تحديث حالة المنشور: ${p.title}`,'post');save();shell();}}));
 $('#exportBtn')?.addEventListener('click',exportData);
 $('#resetBtn')?.addEventListener('click',()=>{if(confirm('هل تريد إعادة ضبط البيانات التجريبية؟ سيتم حذف بيانات هذا المتصفح.')){state=structuredClone(initial);save();current='dashboard';shell();}});
}
function openModal(type,id=null){modalType=type;const item=id?state[type==='account'?'accounts':type==='page'?'pages':'posts'].find(x=>x.id===id):{};const edit=!!id;let title=type==='account'?'حساب':type==='page'?'صفحة عامة':'منشور';let fields='';
 if(type==='account') fields=`${field('name','اسم تعريفي للحساب',item.name,'مثال: الحساب الرئيسي')}${field('label','التصنيف',item.label,'شخصي / إعلامي / مجتمعي')}${field('pages','عدد الصفحات المرتبطة',item.pages??0,'0','number')}${field('note','ملاحظات',item.note,'ملاحظات اختيارية','text',true)}`;
 if(type==='page') fields=`${field('name','اسم الصفحة',item.name,'اسم الصفحة العامة')}${selectField('owner','الحساب المسؤول',state.accounts.map(a=>a.name),item.owner,true,state.accounts.length?'اختر الحساب المسؤول':'لا توجد حسابات — أضف حساباً أولاً')}${field('category','التصنيف',item.category,'أخبار / مجتمع / إعلام')}${field('url','رابط الصفحة',item.url,'https://facebook.com/...')}`;
 if(type==='post') fields=`${field('title','عنوان المنشور',item.title,'عنوان مختصر للمنشور')}${field('url','رابط المنشور',item.url,'https://facebook.com/...')}${field('group','المجموعة أو الحملة',item.group,'مثال: حملة تعريفية')}${selectField('status','الحالة',['قيد المتابعة','تمت المراجعة','مؤرشف'],item.status||'قيد المتابعة')}${field('note','ملاحظات',item.note,'ملاحظات إضافية','text',true)}`;
 $('#modal-root').innerHTML=`<div class="modal-backdrop" id="backdrop"><div class="modal"><div class="modal-head"><div><span class="eyebrow">إدارة البيانات</span><h2>${edit?'تعديل':'إضافة'} ${title}</h2></div><button class="close-btn" id="closeModal">×</button></div><form id="entityForm">${fields}<div class="form-hint">تنبيه: لا تضف كلمة مرور فيسبوك أو رمز التحقق أو أي بيانات دخول حساسة.</div><div class="modal-actions"><button type="button" class="btn secondary" id="cancelModal">إلغاء</button><button type="submit" class="btn primary">${edit?'حفظ التعديلات':'إضافة '+title}</button></div></form></div></div>`;
 $('#closeModal').onclick=closeModal;$('#cancelModal').onclick=closeModal;$('#backdrop').addEventListener('click',e=>{if(e.target.id==='backdrop')closeModal();});
 $('#entityForm').addEventListener('submit',e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target).entries());if(type==='account')data.pages=Number(data.pages)||0;if(edit){if(type==='account'&&item.name!==data.name){const oldName=item.name;state.pages.forEach(page=>{if(page.owner===oldName)page.owner=data.name;});}Object.assign(item,data);}else{data.id=Date.now();state[type==='account'?'accounts':type==='page'?'pages':'posts'].push(data);log(`تمت إضافة ${type==='account'?'حساب':type==='page'?'صفحة عامة':'منشور'}: ${data.name||data.title}`,type); }if(type==='post'&&!edit&&!data.date)data.date=new Date().toISOString().slice(0,10);if(type==='account'&&!edit)data.status='مضاف يدوياً';save();closeModal();shell();});
}
function field(name,label,value='',placeholder='',kind='text',area=false){return `<label class="field"><span>${label}</span>${area?`<textarea name="${name}" placeholder="${placeholder}">${esc(value||'')}</textarea>`:`<input name="${name}" type="${kind}" value="${esc(value??'')}" placeholder="${placeholder}" ${name==='name'||name==='url'?'required':''}>`}</label>`;}
function selectField(name,label,options,value,required=false,placeholder='اختر من القائمة'){return `<label class="field"><span>${label}</span><select name="${name}" ${required?'required':''}><option value="" disabled ${value?'':'selected'}>${placeholder}</option>${options.map(o=>`<option value="${esc(o)}" ${o===value?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;}
function closeModal(){ $('#modal-root').innerHTML='';modalType=null; }
function log(text,type){state.activity.push({id:Date.now(),text,time:'الآن',type});}
function removeItem(type,id){let key=type==='account'?'accounts':type==='page'?'pages':'posts';let obj=state[key].find(x=>x.id===id);if(!obj)return;if(type==='account'){const linkedPages=state.pages.filter(page=>page.owner===obj.name);if(linkedPages.length){alert(`لا يمكن حذف هذا الحساب لأنه مرتبط بـ ${linkedPages.length} صفحة. غيّر الحساب المسؤول عن هذه الصفحات أولاً.`);return;}}if(!confirm('هل أنت متأكد من حذف هذا العنصر؟'))return;state[key]=state[key].filter(x=>x.id!==id);log(`تم حذف ${type==='account'?'الحساب':type==='page'?'الصفحة':'المنشور'}: ${obj?.name||obj?.title||''}`,type);save();shell();}
function exportData(){let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`social-desk-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);}
shell();
