const $ = s => document.querySelector(s);
const money = n => new Intl.NumberFormat('fa-IR').format(Number(n||0)) + ' تومان';
let products=[], categories=[], activeCategory='all';
const demoCats=[{id:'hot',name:'قهوه گرم'},{id:'cold',name:'قهوه سرد'},{id:'drinks',name:'نوشیدنی‌ها'},{id:'dessert',name:'دسر و کیک'}];
const demoProducts=[
{id:'d1',name:'اسپرسو',description:'قهوه‌ای غلیظ با عطر و طعم ماندگار',price:0,category_id:'hot',available:true,visible:true},
{id:'d2',name:'لاته',description:'ترکیب اسپرسو و شیر با بافتی لطیف',price:0,category_id:'hot',available:true,visible:true},
{id:'d3',name:'آیس لاته',description:'اسپرسو، شیر سرد و یخ',price:0,category_id:'cold',available:true,visible:true},
{id:'d4',name:'چیزکیک',description:'یک انتخاب شیرین برای کنار قهوه',price:0,category_id:'dessert',available:true,visible:true}
];
function ready(){return !!window.cafe851Client}
async function loadMenu(){
 if(ready()){
  const c=window.cafe851Client;
  const [cr,pr,sr]=await Promise.all([c.from('categories').select('*').eq('visible',true).order('sort_order'),c.from('products').select('*').eq('visible',true).order('sort_order'),c.from('cafe_settings').select('*').eq('id',1).maybeSingle()]);
  if(!cr.error) categories=cr.data||[]; if(!pr.error) products=pr.data||[];
  if(sr.data){$('#cafeName').textContent=sr.data.cafe_name||'کافه ۸۵۱';$('#footerName').textContent=sr.data.cafe_name||'کافه ۸۵۱';$('#introText').textContent=sr.data.intro||'';if(sr.data.instagram_url){$('#instagramLink').href=sr.data.instagram_url;$('#instagramLink').classList.remove('hidden')}if(sr.data.logo_url){$('.brand-mark').innerHTML=`<img alt="لوگو" src="${esc(sr.data.logo_url)}" style="width:100%;height:100%;object-fit:contain;border-radius:50%">`}}
  if(cr.error||pr.error){products=demoProducts;categories=demoCats;notice('اتصال به پایگاه داده برقرار نشد؛ منوی نمونه نمایش داده می‌شود.')}
 } else {products=demoProducts;categories=demoCats;notice('برای فعال‌شدن منوی آنلاین، تنظیمات Supabase را تکمیل کنید.')}
 render();
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function notice(t){const n=document.createElement('div');n.className='notice';n.textContent=t;document.body.append(n);setTimeout(()=>n.remove(),5000)}
function render(){
 const nav=$('#categoryNav');nav.innerHTML=`<button class="${activeCategory==='all'?'active':''}" data-cat="all">همه</button>`+categories.map(c=>`<button data-cat="${esc(c.id)}" class="${activeCategory===c.id?'active':''}">${esc(c.name)}</button>`).join('');
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{activeCategory=b.dataset.cat;render()});
 const q=$('#searchInput').value.trim().toLowerCase();
 const list=products.filter(p=>(activeCategory==='all'||p.category_id===activeCategory)&&(`${p.name} ${p.description||''}`).toLowerCase().includes(q));
 $('#itemCount').textContent=`${new Intl.NumberFormat('fa-IR').format(list.length)} محصول`;
 $('#menuGrid').innerHTML=list.map(p=>`<article class="product-card"><div class="product-image">${p.image_url?`<img loading="lazy" src="${esc(p.image_url)}" alt="${esc(p.name)}">`:'<span class="image-placeholder">۸۵۱</span>'}</div><div class="product-info"><div class="product-top"><h3>${esc(p.name)}</h3><span class="price">${Number(p.price)>0?money(p.price):'قیمت به‌زودی'}</span></div><p>${esc(p.description||'')}</p>${p.available===false?'<div class="sold-out">ناموجود</div>':''}</div></article>`).join('');
 $('#emptyState').classList.toggle('hidden',list.length>0);$('#menuGrid').classList.toggle('hidden',list.length===0);
}
$('#searchInput').addEventListener('input',render);
loadMenu();