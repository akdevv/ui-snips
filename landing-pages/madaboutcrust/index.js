const header = document.querySelector('header');
const toggle = document.querySelector('#toggle');
function setMenu(open) {
  if (!open && toggle.offsetWidth && document.activeElement.closest('nav')) toggle.focus();
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.addEventListener('click', () => {
  toggle.focus({preventScroll:true});
  setMenu(toggle.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav, #toggle')) setMenu(false);
});
matchMedia('(max-width:960px)').addEventListener('change', () => setMenu(false));
function updateHeader() {
  header.classList.toggle('scrolled', scrollY > 4);
}
addEventListener('scroll', updateHeader, {passive:true});
updateHeader();

// Menu data: transcribed from the printed menu (dine-in prices).
const PIZZA=[
 ["marinara","Marinara","San Marzano tomato, oregano, garlic & Parmesan",480,0,"Bestseller"],
 ["margherita","Queen's Margherita","San Marzano tomato, basil, Parmesan & mozzarella",570],
 ["wings-of-lemon","Wings of Lemon","Chilli oil, chilli flakes, lemon zest, mozzarella, cheddar & Parmesan",650,0,"Fan pick"],
 ["piccante","Piccante","Basil, green chilli, red paprika, garlic, Parmesan, cheddar & mozzarella",660,1],
 ["chillianco","Chillianco","Mozzarella, red & green bell pepper, onion, basil, red paprika & jalapeño",650,1],
 ["chipotle","Chipotle","Chipotle pepper, jalapeños, onion & Parmesan",690,1],
 ["farm-house","Farm House","Onion, cherry tomatoes, mushrooms, bell pepper, olives, jalapeños & Parmesan",720],
 ["feta-tropical","Feta Tropical","Sun-dried tomato, yellow & green bell pepper, onion, jalapeños, Parmesan & feta",720],
 ["fungi-al-nero","Fungi al Nero","Mushroom, rocket, mushroom sauce, truffle oil, Parmesan & feta",740],
 ["pesto","Pesto","Basil pesto, cherry tomatoes, garlic, Parmesan & mozzarella",740],
 ["bianco-verde","Bianco Verde","Cherry tomato, basil pesto, zucchini, mushrooms, Parmesan & ricotta",760],
 ["classic-burrata","Classic Burrata","Caramelised onion, cherry tomatoes, burrata & Parmesan",790,0,"Fan pick"],
 ["pesto-truffle-burrata","Pesto Truffle Burrata","Basil pesto, zucchini, avocado, truffle oil, Parmesan & burrata",850],
 ["shroom-chipotle","Shroom Chipotle Pie","Mushrooms, chipotle sauce, onion, cherry tomato, basil & Parmesan",690,1,"Fan pick"],
 ["quattro-formaggi","Quattro Formaggi","Blue cheese, fresh mozzarella, Parmesan & feta",720,0,"Bestseller"],
 ["chilli-peppers","Chilli Peppers","Green chilli, bell pepper, jalapeño, caramelised onion, basil, Parmesan & fresh mozzarella",650],
 ["san-romeo","San Romeo","Caramelised onion, cherry tomatoes, rocket, goat cheese & Parmesan",760],
 ["chilli-pesto","Chilli Pesto","Basil pesto, green chilli, onion, red paprika & cherry tomatoes",790],
 ["garden-napoli","Garden Napoli","Onion, olives, sun-dried tomatoes, jalapeños, rocket, bell pepper, Parmesan, mozzarella & goat cheese",740],
 ["pesto-burrata","Pesto Burrata","San Marzano sauce, basil pesto, burrata & rocket",790],
];
const MENU={
 "Pasta":{intro:"Choose penne, spaghetti, fettuccine or ravioli. Our ravioli, spaghetti and fettuccine are handmade. Served with a slice of garlic bread.",items:[["Arrabbiata",450],["Alfredo",450],["Pink Sauce",450],["Creamy Pesto",490],["Aglio Olio",490],["Chef Special","Shanky's red-sauce ravioli",490],["Smoked Peppers",520],["Butter Aglio",520],["Mushroom Sauce",520],["Pure Pesto",520]]},
 "Breads & sandwiches":{items:[["Garlic Flatbread","with sun-dried dip",460],["Focaccia Flatbread","with truffle dip",520],["Stuffed Garlic Bread",520],["Caramelised Onion & Jalapeño Garlic Bread",590],["Mushroom Panuozzo","Mushrooms, onion, bell peppers, lettuce, broccoli, zucchini, garlic & cheddar",580],["Lemon Pesto Burrata Sandwich","Lemon, basil pesto, lettuce, burrata & Parmesan",620]]},
 "Fries & salads":{items:[["Classic Salted Fries","with sun-dried dip",260],["Peri Peri Fries","with truffle dip",280],["Burnt Garlic Fries",280],["Truffle Parmesan Fries","with fries dip",350],["Caesar Salad",280],["Lemon Fattoush Salad",290],["Fried Burrata",420]]},
 "Desserts & drinks":{items:[["New York Cheesecake",230],["Nutella Cheesecake",260],["Biscoff Cheesecake",260],["Blueberry Cheesecake",260],["Virgin Mojito",130],["Watermelon Mojito",150],["Pineapple Orange Mojito",190],["Soft drinks","Coke, Thums Up, Diet Coke, Sprite",60]]},
 "Add-ons":{items:[["Onions / Bell pepper / Burnt garlic",40],["Mushrooms / Olives / Jalapeño",50],["Caramelised onion / Cherry tomato / Sun-dried tomato / Ricotta",50],["Zucchini / Arugula / Paprika",60],["Fresh mozzarella",70],["Feta",80],["Cheddar / Parmesan / Broccoli",90],["Truffle oil",110],["Burrata",180],["Fries dip",60],["Sun-dried dip",120],["Truffle dip",150]]},
};
const FAVS=["marinara","quattro-formaggi","shroom-chipotle","wings-of-lemon","classic-burrata","chillianco"];
const ZOMATO="https://www.zomato.com/jaipur/mad-about-crust-malviya-nagar/order";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const chili=c=>c?' <span class="chili" title="Spicy Indian taste"><svg aria-label="Spicy" role="img" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 7Q17 7 19 11Q15 21 2 21Q10 16 11 10ZM16 5Q16 1 22 2V4Q19 4 18 6L21 9Z"/></svg></span>':"";
const byId=Object.fromEntries(PIZZA.map(p=>[p[0],p]));

document.getElementById("favs").innerHTML=FAVS.map(id=>{const[,n,d,p,c,tag]=byId[id],t=tag||(c?"Spicy":"");return `
 <article class="fav">
  <div class="pie">
   <img src="img/pz-${id}.webp" alt="${esc(n)} pizza, seen from above" loading="lazy" width="400" height="400"><span class="price">${p}/-</span></div>
  <div class="tag-slot">${t?`<span class="tag">${esc(t)}</span>`:""}</div>
  <h3>${c?`<span class="spicy-name">${esc(n)}<span class="chili" role="img" aria-label="Spicy" title="Spicy">🌶️</span></span>`:esc(n)}</h3><p>${esc(d)}</p>
  <footer><a class="fav-link order" aria-label="Order on Zomato — ${esc(n)}" href="${ZOMATO}" target="_blank" rel="noopener">Order on Zomato <svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 15Q16 9 28 12M19 4L29 12L20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/></svg></a></footer></article>`}).join("");

const sections={"Pizza":null,...MENU};
const tabs=document.getElementById("tabs"),panels=document.getElementById("panels");
const itemLine=(name,price,spicy)=>`<div class="item-line"><h4>${esc(name)}${chili(spicy)}</h4><span class="dots"></span><span class="price">${price}/-</span></div>`;
Object.keys(sections).forEach((name,i)=>{
  const id="p"+i;
  tabs.insertAdjacentHTML("beforeend",`<button role="tab" tabindex="${i?-1:0}" id="t${i}" aria-controls="${id}" aria-selected="${i===0}">${name}</button>`);
  let html;
  if(name==="Pizza") html=`<div class="pz-list">`+PIZZA.map(([id,n,d,p,c])=>`
    <div class="pz"><img src="img/pz-${id}.webp" alt="" loading="lazy" width="86" height="86">${itemLine(n,p,c)}<p>${esc(d)}</p></div>`).join("")+"</div>";
  else{const s=sections[name];html=(s.intro?`<p class="panel-intro">${esc(s.intro)}</p>`:"")+`<div class="simple">`+s.items.map(it=>{const[n,a,b]=it,desc=b===undefined?"":a,price=b===undefined?a:b;
    return `<div class="row">${itemLine(n,price)}${desc?`<p>${esc(desc)}</p>`:""}</div>`}).join("")+"</div>";}
  panels.insertAdjacentHTML("beforeend",`<div class="menu-panel" tabindex="0" role="tabpanel" id="${id}" aria-labelledby="t${i}" ${i?"hidden":""}>${html}</div>`);
});
tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  const left=b.getBoundingClientRect().left-tabs.getBoundingClientRect().left;
  tabs.scrollBy({left:left+(b.offsetWidth-tabs.clientWidth)/2,behavior:motion.matches?"smooth":"instant"});
  tabs.querySelectorAll("button").forEach(x=>{x.tabIndex=x===b?0:-1;x.setAttribute("aria-selected",x===b)});
  panels.querySelectorAll(".menu-panel").forEach(p=>p.hidden=p.id!==b.getAttribute("aria-controls"));
});
tabs.addEventListener("keydown",e=>{
  const items=[...tabs.children], n=items.length, i=items.indexOf(e.target);
  const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
  if(next===undefined)return;
  e.preventDefault();
  items[next].focus({preventScroll:true});
  items[next].click();
});

// Open-now, in Jaipur time (IST)
const jaipurNow=()=>new Date(Date.now()+330*60000);
function updateHours(){
  const now=jaipurNow(),m=now.getUTCHours()*60+now.getUTCMinutes();
  const open=m>=900&&m<1365;
  const status=document.getElementById("footStatus");
  const label=open?"Open now":"Closed now";
  status.classList.toggle("is-open",open);
  if(status.textContent!==label) status.querySelector("span").textContent=label;
  const pill=document.getElementById("visitStatus");
  pill.classList.toggle("is-open",open);
  pill.querySelector("span").textContent=open?"Open now · until 10:45 PM":m<900?"Opens today at 3 PM":"Closed · opens 3 PM tomorrow";
}
updateHours();
setInterval(updateHours,60000);

// Booking: today..+30 days, 30-min slots 3:00 PM–10:00 PM, sent via WhatsApp
(function(){
  const f=document.getElementById("bookForm");
  const {date,time,guests,name,phone}=f.elements;
  const get=id=>f.querySelector("#"+id);
  const dateButton=get("dateButton"),timeButton=get("timeButton");
  const calendar=get("calendar"),slots=get("slots"),tomorrow=get("tomorrow");
  const [prev,title,next]=calendar.querySelector(".month").children;
  const grid=calendar.querySelector("tbody");
  const day=86400000;
  const iso=ms=>new Date(ms).toISOString().slice(0,10);
  const format=(ms,options)=>new Date(ms).toLocaleDateString("en-IN",{...options,timeZone:"UTC"});
  let first,last,cursor,openPanel,active;

  function refresh(now,submitting=false){
    first=Date.parse(iso(now));
    last=first+30*day;
    if(!date.value||date.value<iso(first)||date.value>iso(last))date.value=submitting?"":iso(first);
    get("dateValue").textContent=date.value?format(date.value,{weekday:"short",day:"numeric",month:"short"}):"Choose date";
    get("dateError").textContent=date.value?"":"Please pick a new date.";

    const earliest=date.value===iso(first)?(+now%day)/60000+90:0;
    const options=[];
    for(let m=900;m<=1320;m+=30){
      if(m<earliest)continue;
      options.push(Math.floor(m/60)-12+(m%60?":30":":00")+" PM");
    }
    if(!options.includes(time.value))time.value=submitting?"":options[0]||"";
    get("timeValue").textContent=time.value||"Choose time";
    get("slotError").textContent=!options.length?"No more slots today":!time.value?"Please choose an available time.":"";
    tomorrow.hidden=!!options.length;
    timeButton.disabled=!options.length;
    slots.removeAttribute("aria-activedescendant");
    slots.replaceChildren(...options.map((label,i)=>{
      const item=document.createElement("div");
      item.id="slot-"+i;
      item.role="option";
      item.textContent=label;
      item.setAttribute("aria-selected",label===time.value);
      return item;
    }));
  }
  const now=jaipurNow();
  refresh(now);
  if(!time.value){
    date.value=iso(first+day);
    refresh(now);
  }
  tomorrow.onclick=()=>{
    const now=jaipurNow();
    date.value=iso(+now+day);
    refresh(now);
    timeButton.focus();
  };

  function draw(ms){
    cursor=Math.max(first,Math.min(ms,last));
    const d=new Date(cursor),year=d.getUTCFullYear(),month=d.getUTCMonth();
    const start=Date.UTC(year,month,1),end=Date.UTC(year,month+1,1);
    prev.disabled=start<=first;
    next.disabled=end>last;
    const heading=format(cursor,{month:"long",year:"numeric"});
    if(title.textContent!==heading)title.textContent=heading;
    grid.replaceChildren();
    let row;
    for(let t=start-new Date(start).getUTCDay()*day;t<end||new Date(t).getUTCDay();t+=day){
      const current=new Date(t);
      if(!current.getUTCDay())row=grid.insertRow();
      const cell=row.insertCell();
      if(t<start||t>=end)continue;
      const button=document.createElement("button");
      cell.setAttribute("aria-selected",iso(t)===date.value);
      button.type="button";
      button.textContent=current.getUTCDate();
      button.value=iso(t);
      button.disabled=t<first||t>last;
      button.tabIndex=t===cursor?0:-1;
      button.setAttribute("aria-label",format(t,{dateStyle:"full"}));
      if(t===first)button.setAttribute("aria-current","date");
      cell.append(button);
    }
    grid.querySelector('[tabindex="0"]').focus();
  }
  function changeMonth(delta){
    const d=new Date(cursor),y=d.getUTCFullYear(),m=d.getUTCMonth()+delta;
    draw(Math.min(Date.UTC(y,m,d.getUTCDate()),Date.UTC(y,m+1,0)-day));
  }
  prev.onclick=()=>changeMonth(-1);
  next.onclick=()=>changeMonth(1);
  grid.onclick=e=>{
    if(!e.target.matches("button:enabled"))return;
    date.value=e.target.value;
    refresh(jaipurNow());
    close();
  };
  calendar.onkeydown=e=>{
    if(e.key==="Tab"){
      const buttons=[...calendar.querySelectorAll('button:enabled:not([tabindex="-1"])')];
      const i=buttons.indexOf(e.target)+(e.shiftKey?-1:1);
      e.preventDefault();
      buttons[(i+buttons.length)%buttons.length].focus();
      return;
    }
    if(!grid.contains(e.target))return;
    const weekday=new Date(cursor).getUTCDay();
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday}[e.key];
    if(Number.isInteger(delta))draw(cursor+delta*day);
    else if(e.key==="PageUp"||e.key==="PageDown")changeMonth((e.key==="PageUp"?-1:1)*(e.shiftKey?12:1));
    else return;
    e.preventDefault();
  };

  function highlight(index){
    slots.children[active]?.classList.remove("active");
    active=Math.max(0,Math.min(index,slots.childElementCount-1));
    const item=slots.children[active];
    item.classList.add("active");
    slots.setAttribute("aria-activedescendant",item.id);
    item.scrollIntoView({block:"nearest"});
  }
  slots.onclick=e=>{
    if(!e.target.matches('[role="option"]'))return;
    time.value=e.target.textContent;
    refresh(jaipurNow(),true);
    close();
  };
  slots.onkeydown=e=>{
    let index={ArrowUp:active-1,ArrowDown:active+1,Home:0,End:slots.childElementCount-1}[e.key];
    if(/^\d$/.test(e.key))index=[...slots.children].findIndex(item=>item.textContent.startsWith(e.key==="0"?"10":e.key));
    else if(e.key==="Enter"||e.key===" ")slots.children[active].click();
    else if(e.key==="Tab"){close();return}
    else if(!Number.isInteger(index))return;
    if(index>=0)highlight(index);
    e.preventDefault();
  };

  function close(restore=true){
    if(!openPanel)return;
    const trigger=openPanel.previousElementSibling;
    trigger.setAttribute("aria-expanded","false");
    openPanel.classList.remove("open");
    openPanel.inert=true;
    openPanel=null;
    if(restore)(trigger.disabled?tomorrow:trigger).focus();
  }
  function toggle(panel){
    if(openPanel===panel)return close();
    close(false);
    refresh(jaipurNow(),true);
    if(panel===slots&&timeButton.disabled)return tomorrow.focus();
    openPanel=panel;
    panel.previousElementSibling.setAttribute("aria-expanded","true");
    panel.inert=false;
    panel.classList.add("open");
    panel.scrollIntoView({block:"nearest"});
    if(panel===calendar)draw(Date.parse(date.value)||first);
    else{
      slots.focus();
      highlight([...slots.children].findIndex(item=>item.textContent===time.value));
    }
  }
  for(const panel of [calendar,slots]){
    const trigger=panel.previousElementSibling;
    trigger.onclick=()=>toggle(panel);
    trigger.onkeydown=e=>{
      if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;
      e.preventDefault();
      toggle(panel);
    };
    panel.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.preventDefault();close()}
    });
  }
  document.addEventListener("pointerdown",e=>{
    if(openPanel&&!openPanel.parentElement.contains(e.target))close(false);
  });

  const [minus,count,plus]=f.querySelector(".stepper").children;
  function step(delta){
    const n=Number(guests.value)+delta;
    guests.value=count.textContent=n;
    minus.disabled=n===1;
    plus.disabled=n===8;
  }
  minus.onclick=()=>step(-1);
  plus.onclick=()=>step(1);

  function validate(input){
    const valid=input===name?!!input.value.trim():/^\+?[0-9](?: *[0-9]){9,13}$/.test(input.value);
    input.setAttribute("aria-invalid",!valid);
    input.nextElementSibling.textContent=valid?"":input===name?"Enter your name.":"Enter 10 to 14 digits, optionally starting with +.";
    return valid;
  }
  for(const input of [name,phone])input.oninput=()=>{
    if(input.getAttribute("aria-invalid")==="true")validate(input);
  };
  f.addEventListener("submit",e=>{
    e.preventDefault();
    close(false);
    refresh(jaipurNow(),true);
    const invalid=[name,phone].filter(input=>!validate(input));
    if(!date.value||!time.value){
      (date.value?timeButton:dateButton).focus();
      return;
    }
    if(invalid.length){invalid[0].focus();return}
    const v=Object.fromEntries(new FormData(f));
    const formattedDate=new Date(v.date+"T00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});
    const msg=`Hi Mad About Crust! I'd like to book a table (website 10% off).\n\nName: ${v.name}\nDate: ${formattedDate}\nTime: ${v.time}\nGuests: ${v.guests}\nPhone: ${v.phone}`+(v.note?`\nNote: ${v.note}`:"");
    window.open("https://wa.me/917737894332?text="+encodeURIComponent(msg),"_blank","noopener");
  });
})();

// Keep details open until collapse finishes so the answer remains measurable.
document.querySelectorAll("#faq details").forEach(row=>{
  const summary=row.querySelector("summary"), answer=row.querySelector("p");
  const timing={duration:260,easing:"cubic-bezier(.22,.68,.24,1)"};
  let resize,fade;
  summary.addEventListener("click",event=>{
    if(!row.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    const opening=!row.open || row.classList.contains("closing");
    const height=getComputedStyle(row).height;
    const hidden={opacity:0,transform:"translateY(-5px)"};
    const shown={opacity:1,transform:"translateY(0)"};
    const style=getComputedStyle(answer);
    const start=row.open ? {opacity:style.opacity,transform:style.transform} : hidden;
    resize?.cancel();
    fade?.cancel();
    row.open=true;
    row.classList.toggle("closing",!opening);
    const end=opening ? getComputedStyle(row).height : summary.getBoundingClientRect().height+"px";
    resize=row.animate([{height},{height:end}],timing);
    fade=answer.animate([start,opening?shown:hidden],timing);
    resize.onfinish=()=>{
      row.open=opening;
      row.classList.remove("closing");
    };
  });
});

document.getElementById("yr").textContent=new Date().getFullYear();
document.querySelector('.foot-base a[href="#top"]').addEventListener("click",event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return;
  event.preventDefault();
  document.querySelector("header .brand").focus({preventScroll:true});
  window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
});

// Fit the visible letter edges, including when a fallback font is used.
function fitFooterWord(){
  const word=document.querySelector(".foot-word");
  const style=getComputedStyle(word);
  const ctx=document.createElement("canvas").getContext("2d");
  ctx.font=style.fontWeight+" 120px "+style.fontFamily;
  const m=ctx.measureText(word.querySelector("text").textContent);
  word.setAttribute("viewBox",[-m.actualBoundingBoxLeft,-m.actualBoundingBoxAscent,
    m.actualBoundingBoxLeft+m.actualBoundingBoxRight,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent].join(" "));
}
fitFooterWord();
document.fonts.ready.then(fitFooterWord);

const motion=matchMedia("(prefers-reduced-motion:no-preference)");
const vid=document.querySelector(".craft-photo video");
let ovenVisible=false;
function syncOven(){
  if(!motion.matches) vid.load();
  else if(ovenVisible) vid.play().catch(()=>{});
  else vid.pause();
}
new IntersectionObserver(([entry])=>{
  ovenVisible=entry.isIntersecting;
  if(motion.matches) syncOven();
}).observe(vid);
motion.addEventListener("change",syncOven);
// One observer for entrances. Only add animation styles once a target arrives.
(function reveal(){
  if(!motion.matches || !window.IntersectionObserver)return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      // Tall targets (especially the menu) may never reach a 20% ratio.
      const target=entry.target;
      if(entry.intersectionRatio<.2 && target!==art &&
         entry.boundingClientRect.height*.2<entry.rootBounds?.height)continue;
      observer.unobserve(target);
      target.dataset.reveal=target.dataset.entry;
      if(target===art)splitWord();
    }
  },{threshold:.2,rootMargin:"0px 0px -10% 0px"});

  const art=document.querySelector(".foot-art");
  function watch(selector,effect="up",step=0,delay=0){
    document.querySelectorAll(selector).forEach((el,i)=>{
      if(el.dataset.entry)return;
      el.dataset.entry=effect;
      el.style.setProperty("--d",delay+i*step+"ms");
      observer.observe(el);
    });
  }
  // Keep the original SVG text for font measurements and the final resting state.
  function splitWord(){
    const word=art.querySelector("text");
    const letters=document.createElementNS(word.namespaceURI,"g");
    let n=0;
    for(const [i,char] of [...word.textContent].entries()){
      if(char===" ")continue;
      const glyph=word.cloneNode(false);
      glyph.textContent=char;
      glyph.setAttribute("x",word.getStartPositionOfChar(i).x);
      glyph.classList.add("glyph");
      glyph.style.setProperty("--d",n++*32+"ms");
      letters.append(glyph);
    }
    setTimeout(()=>{word.style.visibility="";letters.remove()},1000);
    word.after(letters);
    word.style.visibility="hidden";
  }

  watch(".sec-head h2");
  watch(".sec-head h2 + p,.sec-head .score,.craft-copy,#story .lead","fade",0,540);
  watch(".fav","up",70);
  watch("#menu");
  // Inactive panels reserve their grid space, so defer registration until selected.
  const rows=()=>watch(".menu-panel:not([hidden]) :is(.pz,.row):nth-child(-n+10)","fade",60);
  rows();
  tabs.addEventListener("click",rows);
  watch(".craft-arch","scale");
  document.querySelectorAll(".craft-facts :is(path,ellipse)").forEach(el=>el.setAttribute("pathLength","1"));
  watch(".craft-facts li","up",75);
  watch(".story-pics,.map","land");
  watch(".timeline","fade");
  watch(".receipts figure","land",70);
  watch(".gallery > *","scale",75);
  watch("#bookForm");
  watch("#bookForm .when > div,#bookForm .contact > label,#bookForm > label","fade",70,100);
  watch(".offer b","stamp",0,240);
  watch(".faq-side","fade");
  watch("#faq details","fade",70);
  watch(".visit-info dl > div","up",75);
  watch(".foot-art","letters");
  document.documentElement.classList.add("js");
  motion.addEventListener("change",()=>{
    observer.disconnect();
    tabs.removeEventListener("click",rows);
    document.documentElement.classList.remove("js");
  },{once:true});
})();

const dock=document.querySelector(".dock");
new IntersectionObserver(([entry])=>dock.hidden=entry.boundingClientRect.bottom>0)
  .observe(document.querySelector("main"));

// Floating page scrollbar: shows on scroll, draggable. Touch devices keep their native indicator.
(function pageScrollbar(){
  if(matchMedia("(hover:none)").matches)return;
  const page=document.documentElement;
  const thumb=document.createElement("div");
  thumb.id="pageThumb";
  thumb.setAttribute("aria-hidden","true");
  document.body.append(thumb);
  let hideTimer,drag=null;

  function place(){
    const view=innerHeight,full=page.scrollHeight;
    thumb.style.display=full<=view?"none":"";
    if(full<=view)return;
    const height=Math.max(36,view*view/full);
    thumb.style.height=height+"px";
    thumb.style.transform=`translateY(${4+(view-height-8)*scrollY/(full-view)}px)`;
  }
  function show(){
    thumb.classList.add("show");
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>thumb.classList.remove("show"),1100);
  }
  function endDrag(){
    drag=null;
    thumb.classList.remove("drag");
  }

  addEventListener("scroll",()=>{place();show()},{passive:true});
  addEventListener("resize",place);
  new ResizeObserver(place).observe(document.body);
  thumb.addEventListener("pointerdown",event=>{
    event.preventDefault();
    drag={y:event.clientY,scroll:scrollY};
    thumb.classList.add("drag");
    thumb.setPointerCapture(event.pointerId);
  });
  thumb.addEventListener("pointermove",event=>{
    if(!drag)return;
    const view=innerHeight,scale=(page.scrollHeight-view)/(view-thumb.offsetHeight-8);
    scrollTo({top:drag.scroll+(event.clientY-drag.y)*scale,behavior:"instant"});
  });
  thumb.addEventListener("pointerup",endDrag);
  place();
})();
