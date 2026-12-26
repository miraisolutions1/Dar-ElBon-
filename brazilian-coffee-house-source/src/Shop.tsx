import {useState,useRef,useEffect} from 'react'
import {categories,type State,type Product,type Action} from './model'

const paths = {
  bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  menu:'M3 7h18M3 16h18',close:'M5 5l14 14M19 5 5 19',
  cup:'M3 9h14v4a7 7 0 0 1-14 0V9ZM17 10h2a3 3 0 1 1 0 6h-2M7 3v2m6-2v2',
  plus:'M12 5v14M5 12h14', down:'M5 9l7 7 7-7',
  check:'M4 12l5 5L20 6'
}
function Icon({name}:{name:keyof typeof paths}){
  return <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
const featured=['121','7','109','11','135','148','149','136']
const labels=['القهوة التركية','القهوة العربية','قهوة الفلتر','الإسبريسو']
const normalize=(s:string)=>s.replace(/[أإآ]/g,'ا').replace(/[ى]/g,'ي').replace(/اسبرسو/g,'اسبريسو').replace(/ة/g,'ه').replace(/[ً-ْـ]/g,'').trim()
type Item={id:string;quantity:number}
type Props={state:State;save?:(action:Action)=>Promise<boolean>;openAdmin?:()=>void;busy?:boolean}
function read(key:string){
  try{return localStorage.getItem(key)||''}catch{return ''}
}
function restore(key:string,products:Product[]):Item[]{
  try{
    const list=JSON.parse(read(key))
    return Array.isArray(list)?list.filter((i,index)=>i&&products.some(p=>p.id===i.id)&&Number.isInteger(i.quantity)&&i.quantity>0&&i.quantity<=20&&list.findIndex(j=>j?.id===i.id)===index):[]
  }catch{return []}
}
function price(value:number|null){
  return value===null?'':value.toFixed(3)+' د.أ'
}
function facts(p:Product){
  return [p.weight && p.weight+' غرام',p.roast && 'تحميص '+p.roast,price(p.price)].filter(Boolean).join('  ·  ')
}
export default function Shop({state,save,busy,openAdmin}:Props){
  const {settings:s}=state
  const products=state.products.filter(p=>p.active)
  const branches=state.branches.filter(b=>b.active)
  const tel='tel:'+s.phone.replace(/\s/g,'').replace(/^0/,'+962')
  const key=save?'jordan-sandbox-cart':'bch-jordan-selections-v1'
  const [category,cat]=useState('الكل')
  const [q,query]=useState('')
  const [expanded,expand]=useState(false)
  const [menu,toggle]=useState(false)
  const [list,set]=useState<Item[]>(()=>restore(key,products))
  const [branch,choose]=useState(()=>branches.find(b=>b.name===read(key+'-branch'))?.name||'')
  const [note,setNote]=useState('')
  const [detail,select]=useState<Product|null>(null)
  const [receipt,complete]=useState(false)
  const [toast,say]=useState('')
  const [city,region]=useState(branches[0]?.city)
  const cart=useRef<HTMLDialogElement>(null),modal=useRef<HTMLDialogElement>(null)
  const [storage,stored]=useState(true)
  useEffect(()=>{
    try{localStorage.setItem(key,JSON.stringify(list));localStorage.setItem(key+'-branch',branch)}
    catch{stored(false)}
  },[list,branch,key])
  useEffect(()=>{const id=setTimeout(()=>say(''),2300);return ()=>clearTimeout(id)},[toast])
  useEffect(()=>{
    const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')toggle(false)}
    document.addEventListener('keydown',esc)
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
    return ()=>document.removeEventListener('keydown',esc)
  },[])
  function change(p:Product,delta:number){
    const quantity=(list.find(i=>i.id===p.id)?.quantity||0)+delta
    if(delta>0&&quantity>Math.min(p.stock??20,20)){say('وصلت للحدّ المتاح');return}
    set([...list.filter(i=>i.id!==p.id),...(quantity>0?[{id:p.id,quantity}]:[])].sort((a,b)=>products.findIndex(p=>p.id===a.id)-products.findIndex(p=>p.id===b.id)))
    if(delta>0&&!cart.current?.open)say('أضفنا '+p.name+' لاختياراتك')
  }
  function filter(c:string){cat(c);query('');expand(c!=='الكل')}
  const matches=products.filter(p=>(category==='الكل'||p.category===category)&&normalize(q).split(/\s+/).every(t=>normalize(p.name+' '+p.category+' '+(p.roast||'')).includes(t)))
  const ordered=category==='الكل'&&!q.trim()?[...matches].sort((a,b)=>(featured.indexOf(a.id)+1||100)-(featured.indexOf(b.id)+1||100)):matches
  const visible=expanded||q.trim()?ordered:ordered.slice(0,8)
  const rows=list.flatMap(i=>{const p=products.find(p=>p.id===i.id);return p?[{p,n:i.quantity}]:[]})
  const count=rows.reduce((sum,i)=>sum+i.n,0)
  const chosen=branches.find(b=>b.name===branch)
  async function submit(){
    if(save&&chosen&&rows.length&&await save({type:'order',branchId:chosen.id,note,items:rows.map(({p,n})=>({id:p.id,quantity:n}))})){
      set([]);setNote('');complete(true)
    }
  }
  function details(p:Product){select(p);modal.current?.showModal()}
  const packs=['7','121'].filter(id=>products.some(p=>p.id===id&&p.image.endsWith('product-'+id+'.webp')))
  return <div className="bch" id="home">
    {save&&<div className="sandbox">متجر تجريبي خاص <button onClick={openAdmin}>لوحة الإدارة</button></div>}
    <header>
      <a href="#home" className="brand" onClick={()=>toggle(false)}><img src="./images/logo.png" alt=""/><span>بيت البن البرازيلي<small dir="ltr">BRAZILIAN COFFEE HOUSE</small></span></a>
      <nav className={menu?'opened':''} id="nav">
        {['الرئيسية','المتجر','التشكيلات','حكايتنا','فروعنا'].map((title,i)=><a key={title} href={'#'+['home','shop','collections','story','branches'][i]} onClick={()=>toggle(false)}>{title}</a>)}
      </nav>
      <div className="utilities"><a href="#shop" aria-label="البحث عن قهوة" onClick={()=>{toggle(false);document.getElementById('search')?.focus({preventScroll:true})}}><Icon name="search"/></a>
      <button className="bag" onClick={()=>{toggle(false);complete(false);cart.current?.showModal()}}><Icon name="bag"/><span>{save?'سلّتي':'اختياراتي'}</span><b>{count}</b></button>
      <button className="hamburger" aria-controls="nav" aria-label="القائمة" aria-expanded={menu} onClick={()=>toggle(!menu)}><Icon name={menu?'close':'menu'}/></button></div>
    </header>
    <main onClick={()=>toggle(false)}>
      <section className="hero">
        <div className="set" aria-hidden="true">
          <img className="stage" src="./images/roastery.webp" alt="" fetchPriority="high"/>
          {packs.map(id=><div key={id} className={'tin t'+id}><img src={'./images/product-'+id+'.webp'} alt="" fetchPriority="high"/></div>)}
        </div>
        <div className="pitch">
          <div className="origin"><i/> في الأردن منذ ١٩٩٥</div>
          <h1>{s.headline}<strong>{s.tagline}</strong></h1>
          <p>{s.description}</p>
          <div className="links"><a className="gold" href="#shop"><Icon name="cup"/>اختَر قهوتك</a><a href="#branches"><Icon name="pin"/>فروعنا</a></div>
        </div>
      </section>
      <section className="shop block" id="shop">
        <div className="spread"><h2>شو قهوتك المفضّلة؟</h2>
          <label><Icon name="search"/><input type="search" id="search" aria-label="ابحث عن قهوة" placeholder="ابحث عن قهوتك" value={q} onChange={e=>query(e.target.value)}/></label>
        </div>
        <div className="filters">{['الكل',...categories].map(c=><button key={c} aria-pressed={category===c} onClick={()=>filter(c)}>{c}</button>)}
          <span aria-live="polite">عرض {visible.length} من {matches.length}</span>
        </div>
        <div className="shelf">{visible.map(p=><article key={p.id}>
          <button className="pack" onClick={()=>details(p)} aria-label={'تفاصيل '+p.name}><img src={p.image} loading="lazy" alt={p.name}/></button>
          <h3>{p.name}</h3><p>{facts(p)||p.category}</p>
          <div className="actions"><button disabled={p.stock===0} className="green" onClick={()=>change(p,1)}>{p.stock===0?'نفد المخزون':<><Icon name="plus"/>أضف</>}</button><button onClick={()=>details(p)}>التفاصيل</button></div>
        </article>)}</div>
        {!matches.length&&<p>ما لقينا قهوة بهالاختيارات. <button className="under" onClick={()=>filter('الكل')}>امسح البحث والفلاتر</button></p>}
        {matches.length>8&&!q.trim()&&<button className="more" onClick={()=>{if(expanded)document.getElementById('shop')?.scrollIntoView();expand(!expanded)}}>{expanded?'عرض أقل':'تصفّح كل المنتجات'}<Icon name="down"/></button>}
      </section>
      <section className="collections block" id="collections">
        <h2>كل طريقة، إلها قهوتها.</h2>
        <div className="shelf">{categories.map((c,i)=><a key={c} href="#shop" onClick={()=>filter(c)}>
          <img src={'./images/category-'+i+'.webp'} alt="" loading="lazy"/><span>{labels[i]}</span>
        </a>)}</div>
      </section>
      <section className="story" id="story">
        <img src="./images/hero.webp" alt="فنجان قهوة وحبوب بن" loading="lazy"/>
        <div><small>EST. 1955</small><h2>من الكويت للأردن</h2><p>{s.story}</p>
        <a href="https://www.braziliancoffeehouse.com/AboutUs" className="under" target="_blank" rel="noreferrer">اقرأ الحكاية كاملة</a></div>
      </section>
      <section className="info block" id="branches">
        <div><h2>مرّ على أقرب فرع</h2>
          <div className="filters">{[...new Set(branches.map(b=>b.city))].map(c=><button key={c} aria-pressed={city===c} onClick={()=>region(c)}>{c}</button>)}</div>
          <ul>{branches.filter(b=>b.city===city).map(b=><li key={b.id}><Icon name="pin"/>{b.name}</li>)}</ul>
          <a className="under" href="https://www.braziliancoffeehouse.com/Locations" target="_blank" rel="noreferrer">الفروع وأوقات الدوام على الموقع الرسمي</a>
        </div>
        <div><h2>أسئلة بتخطر ببالك</h2>
          {[
            ['شو درجات التحميص؟','فاتح ووسط وغامق. بتلاقي درجة التحميص بتفاصيل القهوة لما تكون مذكورة على العبوة.'],
            ['كيف بلاقي القهوة مع هيل؟','اكتب «مع هيل» أو «بدون هيل» في البحث عشان تشوف الخيارات المذكورة بالاسم.'],
            ['كيف أحافظ على القهوة بعد الفتح؟','سكّر العبوة بإحكام وخلّيها بمكان جاف وبارد، بعيد عن الشمس والروائح القوية.'],
            ['كيف بتأكّد من السعر والتوفّر؟','احكي مع بيت البن على الرقم الموجود أسفل الصفحة للتأكد من السعر والتوفّر بالفرع.'],
            ['هل بنرسل اختياراتي للفرع؟',save?'الطلبات هون للتجربة وبس. بتظهر في لوحة الإدارة الخاصة وما بتوصل للفروع.':'اختياراتك بتضلّ على جهازك، وما بتوصل لأي فرع.']
          ].map(([title,text])=><details key={title}><summary>{title}<Icon name="plus"/></summary><p>{text}</p></details>)}
        </div>
      </section>
    </main>
    <footer><div className="spread"><a className="brand" href="#home"><img src="./images/logo.png" alt=""/>بيت البن البرازيلي</a>
      <a href={tel} dir="ltr">{s.phone}</a><a href={'mailto:'+s.email}>{s.email}</a>
      <a href="https://www.braziliancoffeehouse.com/">الموقع الرسمي</a></div>
      <div className="spread"><span>تصوّر مستقل من Mirai Solutions لتطوير متجر بيت البن البرازيلي.</span><a href="https://miraisolutions.net/" dir="ltr">Developed by Mirai Solutions</a></div>
    </footer>
    <dialog ref={modal} aria-labelledby="product" onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
      <button className="close" aria-label="إغلاق التفاصيل" onClick={()=>modal.current?.close()}><Icon name="close"/></button>
      {detail&&<div className="item">
        <img src={detail.image} alt={detail.name}/>
        <div><p>{detail.category}</p><h2 id="product">{detail.name}</h2>
        <p>{facts(detail)}</p>
        {detail.source&&<a className="under" target="_blank" rel="noreferrer" href={detail.source}>المنتج على الموقع الرسمي</a>}
        <button className="green" disabled={detail.stock===0} onClick={()=>{modal.current?.close();change(detail,1)}}>{detail.stock===0?'نفد المخزون':save?'أضف للسلّة':'أضف لاختياراتي'}</button></div>
      </div>}
    </dialog>
    <dialog className="cart" ref={cart} aria-labelledby="listTitle">
      <div className="spread"><h2 id="listTitle">{save?'سلّة التجربة':'اختياراتي'}</h2>
        <button aria-label="إغلاق القائمة" onClick={()=>cart.current?.close()}><Icon name="close"/></button></div>
      <p className="notice">{save?'طلب تجريبي داخل منصّتك الخاصة. ما بنرسل أي طلب للفروع.':storage?'هاي قائمة اختيارات محفوظة على جهازك، مش طلب مُرسل.':'الحفظ على جهازك مش متاح. هاي قائمة مؤقتة، مش طلب مُرسل.'}</p>
      {receipt?<div><h3>تم تسجيل الطلب التجريبي</h3><button className="green" onClick={openAdmin}>متابعة الطلب بالإدارة</button></div>:<>
      {!count?<><p>لسّا ما اخترت قهوتك.</p><a href="#shop" className="green" onClick={()=>cart.current?.close()}>تصفّح القهوة</a></>:<>
      {rows.map(({p,n})=><div className="line" key={p.id}><img src={p.image} alt=""/><div><strong>{p.name}</strong>
        <div><button aria-label={'قلل كمية '+p.name} onClick={()=>change(p,-1)}>−</button>{n}<button aria-label={'زِد كمية '+p.name} disabled={n>=Math.min(20,p.stock??20)} onClick={()=>change(p,1)}>+</button>
          <button aria-label={'احذف '+p.name} onClick={()=>change(p,-n)}>حذف</button></div>
        {p.stock!==null&&n>p.stock&&<p>الكمية المتاحة {p.stock}</p>}
      </div></div>)}
      <label>{save?'فرع الاستلام التجريبي':'فرع للاستفسار (اختياري)'}
        <select value={branch} onChange={e=>choose(e.target.value)}><option value="">اختَر الفرع</option>{branches.map(b=><option key={b.id}>{b.name}</option>)}</select></label>
      {save?<><label>ملاحظات التجربة<textarea maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/></label>
        {rows.every(({p})=>p.price!==null)&&<p>المجموع التجريبي {price(rows.reduce((sum,{p,n})=>sum+n*p.price!,0))}</p>}
        <button className="green" disabled={busy||!chosen||rows.some(({p,n})=>p.stock!==null&&n>p.stock)} onClick={submit}>تسجيل طلب تجريبي</button></>:<a href={tel} className="green">اتصل للاستفسار</a>}
      <button className="clear" onClick={()=>set([])}>مسح القائمة</button></>}
      </>}
    </dialog>
    {count>0&&<button className="quick" aria-label="فتح القائمة المحفوظة" onClick={()=>{complete(false);cart.current?.showModal()}}><Icon name="bag"/>{count}</button>}
    {toast&&<div className="feedback" role="status"><Icon name="check"/>{toast}</div>}
  </div>
}
