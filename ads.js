const $=id=>document.getElementById(id), modal=document.querySelector('dialog');
const formats=['4x5','1x1','9x16'], d3='D3 + K2';
const cartoons=[
['tea-triple_h1c1','Herbal Tea','Three zeros','I stacked three cups down the left edge. Each one reads as a zero at the start of its own line.',"The three cups answer three questions at a glance. The last one sets up the surprise that this tea comes loose, without tea bags."],
['ash-root_h1c1','Ashwagandha','An old root','I drew a cutaway of the soil to put the root and the finished bottle side by side.',"Showing the whole plant beside the bottle connects a familiar daily routine with the root inside each capsule."],
['ph-zero_h1c1','pH Body Balance','Mineral wheel','I built a zero out of seven mineral symbols and their colored segments. The word below completes the headline.',"The seven minerals form the zero in “zero maltodextrin.” That lets shoppers see what the formula includes while reading what it leaves out."],
['d3-duet_h1c1',d3,'Two vitamins','I split a single softgel across two colors, giving each vitamin its own half of the poster.',"The split softgel answers a practical question for someone juggling supplements. Both vitamins fit into one daily step."],
['tea-lineup_h1c1','Herbal Tea','Meet the seven','I arranged the seven herbs around the pouch and gave each a black nameplate so the names stand out against the yellow.',"Putting a name beside each plant gives shoppers a way to recognize familiar herbs and spot unfamiliar ones before buying."],
['tea-hundred_h1c1','Herbal Tea','One bag. About 100 cups.','I drew a ten-by-ten grid of cups to show how far one bag goes. A single green cup picks out one serving.',"A bag is hard to picture in servings. A hundred cups make the quantity visible, and the green cup brings the price back to about 40¢ for one drink."],
['ash-pinch_h1c1','Ashwagandha','A pinch of pepper','I used the areas of two circles to compare the amounts of root and pepper. A single peppercorn fills the smaller circle.',"The difference in scale explains the word “pinch.” A shopper can see which ingredient makes up most of the serving before reading either number."],
['ph-minus_h1c1','pH Body Balance','Mineral math','I turned the ingredient list into an equation, with a bright orange minus sign and the bottle as the answer.',"The subtraction sign makes the ingredient choice the headline. The bottle gives shoppers a product to look for if they want to skip maltodextrin."],
['tea-100_h1c1','Herbal Tea','About 100 cups','I used a glass of iced tea and a cup of hot tea as the two zeros in 100. The pouch and full price sit below.',"Hot and iced tea share the same headline so shoppers can picture two ways to use the same bag."],
['tea-100_h2c2','Herbal Tea','Cost per cup','I kept the two cups, switched to mint and orange, and broke the price down to about 40¢ per cup.',"About 40¢ a cup gives shoppers a familiar unit for comparing the bag with the drinks they already buy."],
['ph-five_h1c1','pH Body Balance','Five dollars off','I set the savings in navy and the new price on yellow. The tilted bottle connects the two blue panels.',"The $5 catches the eye first. The sale price and shipping threshold then help shoppers work out what one bottle will cost."],
['tea-strata_h1c1','Herbal Tea','Seven herbs. Nothing else.','I drew the blend in layers, giving each herb its own texture and a line to its name.',"“Nothing else” invites a closer look. Each layer names one herb so shoppers can check the entire blend for themselves."],
['tea-nosugar_h1c1','Herbal Tea','No sugar added','I used the rim of the iced tea glass as a zero and framed it with leaves against mint green.',"The ice cues a drink people often expect to be sweet. That expectation gives “no sugar added” its punch."],
['tea-nosugar_h2c2','Herbal Tea','Zero calories on ice','I kept the glass in place and switched the headline to calories, with cream lettering on burnt orange.',"This version leads with calories for shoppers comparing cold drinks. The second line answers the follow-up question about added sugar."],
['tea-zero_h1c1','Herbal Tea','Zero calories in a cup','I traded the ice for a hot cup. The handle makes the zero recognizable as a mug from above.',"The cup doubles as a zero. The line below confirms the visual joke and introduces the seven-herb blend."],
['ph-zero_h1c2','pH Body Balance','Mineral wheel in ice blue','I kept the mineral wheel intact and changed the background to pale blue so I could use dark type below it.',"The lighter background puts the dark headline first. The ring rewards a second look by spelling out the seven minerals behind the zero."],
['tea-7and0_h1c1','Herbal Tea','Seven herbs, zero calories','I tucked leaves around the seven and used the round cup below it as the second numeral.',"Seven herbs and zero calories give shoppers two numbers to remember, one about the blend and one about the drink."],
['tea-offer_h1c1','Herbal Tea','First bag offer','I put the discount up top and cut notches into the yellow ticket to make the coupon code easy to spot.',"The offer gives a first-time buyer a reason to try one bag. The coupon puts the code and the discounted price together."],
['d3-risegel_h1c1',d3,'Rise and softgel','I turned the “o” into a softgel and made it the center of a sunrise. The landscape separates the headline from the product details.',"The morning greeting gives the softgel a place in a daily routine. Replacing a letter with the capsule ties the joke to the product."],
['ph-elements_h1c1','pH Body Balance','Seven minerals','I borrowed the layout of the periodic table so each mineral and its amount could be read together. The bottle takes the last two spaces.',"The grid lets label readers check individual amounts without losing sight of the whole formula."],
['d3-price_h1c1',d3,'Price first','I made the price the biggest type on the page. The angled bottle breaks the line between the yellow sky and the orange base.',"Leading with the price lets shoppers decide whether the bottle fits their budget. The count shows what that price covers."],
['d3-risegel_h2c2',d3,'Good morning','I kept the softgel letter from “Rise and softgel” and tried a shorter greeting against a quieter green landscape.',"A simple greeting makes the ad feel like a morning reminder. The last line connects that moment to taking one softgel."],
['d3-suns_h1c1',d3,'Sixty little suns','I arranged the softgels like rays around the bottle to turn the pack count into a picture.',"The repeated softgels make the bottle count tangible. The sun shape gives the viewer a way to remember the vitamin D connection."],
['d3-offer_h1c1',d3,'Sunshine sale','I moved the price into a separate seal and placed the shipping threshold just below it, leaving the headline free to introduce the sale.',"The sunshine theme connects the sale to vitamin D. The price and shipping details give shoppers the information to decide on a single bottle."]
].map(([id,product,name,note,intent,sizes=formats])=>({id,product,name,note,intent,sizes}));
const photos=[
 {
  "id": "tea-100",
  "name": "100 cups on the table",
  "note": "Two glass mugs take the place of the zeros in 100. The pouch sits just below them on the same wooden table.",
  "intent": "The viewer reads the serving count through the very object being counted. It makes the size of a bag easier to picture.",
  "product": "Herbal Tea"
 },
 {
  "id": "d3-suns",
  "name": "Sixty little suns",
  "note": "Sixty amber softgels radiate from the bottle against a peach background.",
  "intent": "The sun gives vitamin D a familiar visual cue. Each ray also helps explain how much comes in the bottle.",
  "product": "D3 + K2"
 },
 {
  "id": "ash-root",
  "name": "Root in the afternoon light",
  "note": "Window shadows frame the bottle and a piece of root on a lavender shelf.",
  "intent": "Placing the raw root next to the bottle connects the ingredient to a daily routine.",
  "product": "Ashwagandha"
 },
 {
  "id": "ph-minerals",
  "name": "Inside the mineral blend",
  "note": "Seven labeled mineral samples surround the bottle in a display cabinet.",
  "intent": "Shoppers can scan the ingredients individually and see how they come together in one product.",
  "product": "pH Body Balance"
 },
 {
  "id": "tea-strata",
  "name": "Seven herbs on the windowsill",
  "note": "The pouch sits among pots of fresh herbs in soft window light.",
  "intent": "The plants give the short ingredient list a familiar kitchen setting. The headline invites shoppers to check what goes into the blend.",
  "product": "Herbal Tea"
 },
 {
  "id": "d3-price",
  "name": "Sixty suns by the sea",
  "note": "The price sits in the open sky above a bottle on a sunlit beach.",
  "intent": "The shopper sees the price first, then the number of softgels that price buys.",
  "product": "D3 + K2"
 },
 {
  "id": "tea-hundred",
  "name": "40¢ at the diner",
  "note": "A cup and pouch share a red diner counter beneath the per-cup price.",
  "intent": "The diner invites a comparison with buying a drink out. A cost per cup makes that comparison easy.",
  "product": "Herbal Tea"
 },
 {
  "id": "d3-duet",
  "name": "One softgel, two halves",
  "note": "A two-tone softgel bridges the yellow and green panels. Each half carries its own dose.",
  "intent": "The split lets people check both vitamin amounts while the single shape explains how they take them together.",
  "product": "D3 + K2"
 },
 {
  "id": "tea-offer",
  "name": "First bag at the market",
  "note": "The pouch faces the viewer across a produce stand. The discount and code sit together above it.",
  "intent": "The scene puts the product in a shopping context and gives first-time buyers a reason to try a bag.",
  "product": "Herbal Tea"
 },
 {
  "id": "ash-root-b",
  "name": "Root against city lights",
  "note": "Out-of-focus lights glow behind the bottle on a dark ledge.",
  "intent": "The city lights give the word “modern” a setting and bring the contrast with an ancient root into focus.",
  "product": "Ashwagandha"
 },
 {
  "id": "tea-triple",
  "name": "Three cups, three zeros",
  "note": "Three overhead cups line up with three short phrases on the tabletop.",
  "intent": "The first two cups establish the pattern. The third reveals that this is loose tea, so there are no tea bags either.",
  "product": "Herbal Tea"
 },
 {
  "id": "ph-five",
  "name": "Five off by the pool",
  "note": "The bottle stands against blue pool water below a large $5 headline.",
  "intent": "The discount draws attention first. The next line puts the new price and shipping terms together for a quick decision.",
  "product": "pH Body Balance"
 },
 {
  "id": "tea-100-b",
  "name": "100 cups in the mountains",
  "note": "A single pouch stands on a rough wooden rail with a forest stretching behind it.",
  "intent": "The wide view gives the serving count a sense of scale while keeping the one bag in sight.",
  "product": "Herbal Tea"
 },
 {
  "id": "d3-morning",
  "name": "Morning window",
  "note": "A band of warm light and a window shadow frame the bottle.",
  "intent": "The greeting ties a daily softgel to a specific time people can remember.",
  "product": "D3 + K2"
 },
 {
  "id": "tea-lineup",
  "name": "Meet the blend",
  "note": "Small bowls of loose herbs run down the green panel beside the pouch.",
  "intent": "The ingredient names and tasting notes help someone imagine the flavor before opening a bag.",
  "product": "Herbal Tea"
 },
 {
  "id": "tea-7and0",
  "name": "Seven and zero",
  "note": "An overhead cup forms a zero below the seven-herb headline.",
  "intent": "The two numbers pair what goes into the drink with its calorie count.",
  "product": "Herbal Tea"
 },
 {
  "id": "tea-zero",
  "name": "A cup shaped like zero",
  "note": "One cup fills the space above the word “calories” on a warm wooden surface.",
  "intent": "The viewer supplies the missing number. The supporting line confirms the reading and introduces the blend.",
  "product": "Herbal Tea"
 }
].map(a=>({...a,sizes:formats}));
const art=[...cartoons,...photos];
const path=(a,r)=>photos.includes(a)?'photo/'+a.id+'_'+r+'.jpg':'ads/2612_'+a.id+'_'+r+'.webp', label=r=>r.replace('x',':');
const btn=(name,fn,pressed)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;b.setAttribute('aria-pressed',pressed);return b};
let collection, list=art,count=12,current,size,other,origin,prior=false;
$('tally').innerHTML=art.length+' designs<br>'+art.reduce((n,a)=>n+a.sizes.length,0)+' files';
for(const r of formats)$('ratio').add(new Option(label(r),r));
const featured=['tea-triple_h1c1','tea-strata_h1c1','tea-hundred_h1c1','d3-duet','tea-triple','d3-suns'].map(id=>art.find(a=>a.id===id));
function filter(){
 const full=collection!=='highlights',group=collection==='photorealism'?photos:cartoons,r=$('ratio').value;
 list=(full?group:featured).filter(a=>!r||a.sizes.includes(r));
 for(const tab of $('filters').querySelectorAll('a'))tab.setAttribute('aria-current',tab.id===collection?'page':'false');
 $('intro').textContent=full? $(collection).textContent+' / All '+group.length+' designs. Open an ad to read the thinking behind it or compare two layouts.':'Six nutriEffect ads in two styles. Open a design to explore its message or compare it with another ad.';

 count=12; $('gallery').replaceChildren();appendCards(0);
}
function appendCards(start){
 for(const a of list.slice(start,count)){
  if(collection==='highlights' && (a===list[0] || a===featured[3])){
   const photo=photos.includes(a), head=document.createElement('div');
   head.className='series';
   head.innerHTML=photo?'<h2>Photorealism</h2><a href="#photorealism">Explore all '+photos.length+' &rarr;</a>':'<h2>Graphic Editorial</h2><a href="#graphic-editorial">Explore all '+cartoons.length+' &rarr;</a>';
   $('gallery').append(head);
  }
  const r=$('ratio').value||(collection==='highlights'?'1x1':a.sizes[0]),b=document.createElement('button'),img=new Image();
  b.className='poster';img.loading=list.indexOf(a)<3?'eager':'lazy';img.src=path(a,r);img.alt=a.product+' — '+a.name;img.style.aspectRatio=r.replace('x','/');
  b.innerHTML='<span>'+a.name+' <small>'+a.sizes.length+' sizes ↗</small></span>';b.prepend(img);
  if(collection==='highlights'){const caption=document.createElement('em');caption.textContent=a.intent;b.append(caption)}
  b.onclick=()=>{origin=b;current=a;size=r;other=null;prior=true;history.pushState(null,'','#'+a.id+'/'+size);show()};
  $('gallery').append(b);
 }
 $('more').hidden=count>=list.length;
 if(!list.length)$('gallery').textContent='No designs in this size. Choose All sizes.';
}
$('more').onclick=()=>{count+=12;appendCards(count-12)};
$('ratio').onchange=filter;
function show(){
 if(!modal.open)modal.showModal();
 $('feedback').textContent='';$('title').textContent=current.name;$('note').textContent=current.note;$('intent').textContent=current.intent;
 $('product').textContent='nutriEffect / '+current.product+(photos.includes(current)?' / Photorealism':' / Graphic Editorial');
 $('pair').replaceChildren(new Option('No comparison',''));
 for(const a of art)if(a!==current)$('pair').add(new Option((photos.includes(a)?'Photorealism':'Graphic Editorial')+' / '+a.name,a.id));
 $('pair').value=other?.id||'';
 const common=current.sizes.filter(r=>!other||other.sizes.includes(r));
 if(!common.includes(size))size=common[0];
 $('sizes').replaceChildren(...common.map(r=>btn(label(r),()=>{size=r;show();$('sizes').querySelector('[aria-pressed=true]').focus()},r===size)));
 $('frames').replaceChildren(...[current,other].filter(Boolean).map(a=>{
  const link=document.createElement('a'),img=new Image();img.src=path(a,size);img.alt=a.name+' — '+a.product+' '+label(size);link.href=img.src;link.target='_blank';link.rel='noopener';link.append(img,a.name+' ↗');return link;
 }));
 $('prev').disabled=$('nextAd').disabled=list.length<=1;
 history.replaceState(null,'','#'+current.id+'/'+size+(other?'/'+other.id:''));
}
function move(dir){if(list.length<2)return;current=list[(list.indexOf(current)+dir+list.length)%list.length];if(current===other)other=null;show()}
$('prev').onclick=()=>move(-1);$('nextAd').onclick=()=>move(1);
$('pair').onchange=()=>{other=art.find(a=>a.id===$('pair').value);show()};
$('copyLink').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('feedback').textContent='Link copied'}catch{$('feedback').textContent=location.href}};
function dismiss(){if(prior){prior=false;history.back()}else{history.replaceState(null,'',location.pathname+location.search+('#'+collection));modal.close()}}
$('closeAd').onclick=dismiss;modal.oncancel=e=>{e.preventDefault();dismiss()};
modal.onclose=()=>origin?.focus({preventScroll:true});
modal.onkeydown=e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
function route(){
 const [id,r,p]=location.hash.slice(1).replace(/^cartoon$/, 'graphic-editorial').split('/'),a=art.find(x=>x.id===id);
 const target=a?(collection&&list.includes(a)?collection:photos.includes(a)?'photorealism':'graphic-editorial'):(['photorealism','graphic-editorial'].includes(id)?id:'highlights');
 if(collection!==target){collection=target;filter();if(!a)window.scrollTo(0,0)}
 if(!a){if(modal.open)modal.close();prior=false;return}
 if(!list.includes(a)){$('ratio').value='';filter()}
 current=a;size=r;other=art.find(x=>x.id===p&&x!==a);show()
}
document.querySelector('footer a:last-child').onclick=e=>{e.preventDefault();window.scrollTo(0,0)};window.addEventListener('hashchange',route);route();
