/* Ready-made drawings for common subjects, so a plain "cat" or "cow" never comes out broken.
   Anything more specific ("a cat riding a bike") is still drawn by the AI. */
(()=>{
const L="#3b2a24"; /* outline */
const O=` stroke="${L}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"`;
const E=(cx,cy,rx,ry,f,x="")=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const P=(d,f,x=O)=>`<path d="${d}" fill="${f}" ${x}/>`;
const line=(d,w=8,c=L)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const scene=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f4"/><stop offset="1" stop-color="#e4f5ff"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#s)"/>${E(170,170,70,70,"#ffd84d")}<path d="M0 790Q260 720 520 775T1024 760V1024H0Z" fill="#62b84f"/>${E(512,900,270,34,"#3f8f36")}${body}</svg>`;
const eyes=(y,dx=85,r=34)=>[-1,1].map(s=>E(512+s*dx,y,r,r*1.2,"#2a1c18")+E(512+s*dx+10,y-14,11,11,"#fff")).join("");
const sit=(c,belly)=>E(512,705,185,190,c,O)+E(512,740,105,130,belly)+[-1,1].map(s=>E(512+s*120,842,72,58,c,O)+E(512+s*48,872,46,34,belly,O)).join("");

const cat=c=>scene(
 line("M670 830C860 850 880 660 800 590",70)+line("M670 830C860 850 880 660 800 590",54,c[0])+
 sit(c[0],c[1])+
 [-1,1].map(s=>P(`M${512+s*205} 390L${512+s*190} 150L${512+s*60} 265Z`,c[0])+P(`M${512+s*178} 320L${512+s*168} 200L${512+s*100} 265Z`,"#f5a7b0","")).join("")+
 E(512,420,225,190,c[0],O)+
 [-40,0,40].map(x=>line(`M${512+x} 240V${x?285:305}`,16,c[2])).join("")+
 E(512,500,105,72,c[1])+eyes(400)+P("M488 462H536L512 490Z","#e86f86")+line("M512 490Q505 525 470 515M512 490Q519 525 554 515")+
 [-1,1].map(s=>line(`M${512+s*110} 475L${512+s*285} 445M${512+s*112} 505H${512+s*290}M${512+s*108} 532L${512+s*275} 570`,5)).join(""));

const dog=c=>scene(
 line("M665 800Q800 780 820 650",54)+line("M665 800Q800 780 820 650",38,c[0])+
 sit(c[0],c[1])+E(512,420,200,190,c[0],O)+
 [-1,1].map(s=>P(`M${512+s*150} 270C${512+s*290} 250 ${512+s*300} 470 ${512+s*235} 530C${512+s*165} 560 ${512+s*170} 400 ${512+s*150} 270Z`,c[2])).join("")+
 E(512,505,120,92,c[1],O)+eyes(385,78,30)+E(512,465,45,32,"#2a1c18")+P("M482 540Q512 620 542 540Z","#f07f8e")+line("M512 495V535M450 522Q480 560 512 535Q544 560 574 522"));

const rabbit=c=>scene(
 E(705,800,62,62,"#fff",O)+sit(c[0],c[1])+
 [-1,1].map(s=>E(512+s*85,215,58,165,c[0],`${O} transform="rotate(${s*10} ${512+s*85} 215)"`)+E(512+s*85,215,27,118,"#f5a7b0",`transform="rotate(${s*10} ${512+s*85} 215)"`)).join("")+
 E(512,460,195,170,c[0],O)+E(512,535,95,62,c[1])+eyes(440,80,30)+E(512,505,26,18,"#e86f86")+line("M512 520Q505 555 475 545M512 520Q519 555 549 545")+
 `<path d="M497 553h30v34h-30z" fill="#fff" stroke="${L}" stroke-width="5"/>`+[-1,1].map(s=>line(`M${512+s*100} 520L${512+s*245} 500M${512+s*100} 545L${512+s*240} 570`,5)).join(""));

const cow=()=>scene(
 line("M680 720Q820 720 815 850",14)+E(815,862,24,36,L)+
 E(512,680,205,185,"#fff",O)+P("M345 640q50-60 110-10q10 80-60 90q-70 10-50-80Z","#2f2a2a","")+P("M600 730q70-40 95 20q-20 80-80 70q-50-30-15-90Z","#2f2a2a","")+
 [-1,1].map(s=>`<rect x="${512+s*105-38}" y="760" width="76" height="130" rx="28" fill="#fff"${O}/>`+P(`M${512+s*105-38} 852h76v12q0 26-28 26h-20q-28 0-28-26Z`,"#4a3a34")).join("")+
 E(512,805,72,46,"#f5a7b0",O)+[-35,0,35].map(x=>E(512+x,848,11,18,"#f5a7b0",O)).join("")+
 [-1,1].map(s=>P(`M${512+s*95} 250Q${512+s*105} 150 ${512+s*185} 135Q${512+s*165} 215 ${512+s*155} 275Z`,"#f1dfb0")+P(`M${512+s*155} 325Q${512+s*300} 265 ${512+s*315} 345Q${512+s*270} 420 ${512+s*160} 395Z`,"#fff")+E(512+s*235,350,42,24,"#f5a7b0")).join("")+
 E(512,410,185,190,"#fff",O)+P("M350 340q35-105 125-112q35 90-20 160q-55 45-105-48Z","#2f2a2a","")+eyes(385,82,28)+
 E(512,535,155,100,"#f5a7b0",O)+[-1,1].map(s=>E(512+s*58,515,20,28,"#a9495c")).join("")+line("M465 585Q512 610 559 585"));

const pig=()=>scene(
 line("M690 740c90 10 110-70 60-80s-60 60 20 70",18,"#e98ca0")+
 sit("#f7a9ba","#fbc4cf")+
 [-1,1].map(s=>P(`M${512+s*190} 340L${512+s*215} 180L${512+s*75} 250Z`,"#f7a9ba")).join("")+
 E(512,420,215,190,"#f7a9ba",O)+eyes(375,90,28)+E(512,485,105,75,"#e98ca0",O)+[-1,1].map(s=>E(512+s*40,485,17,30,"#8f3f55")).join("")+line("M455 575Q512 615 569 575"));

const stem=(x=512,top=400)=>line(`M${x} 890Q${x-20} 700 ${x} ${top}`,30,"#2f7d32")+P(`M${x-8} 760C${x-90} 660 ${x-190} 690 ${x-210} 720C${x-150} 800 ${x-60} 800 ${x-8} 760Z`,"#46a049")+P(`M${x-6} 690C${x+70} 590 ${x+180} 610 ${x+200} 635C${x+140} 730 ${x+60} 730 ${x-6} 690Z`,"#46a049");
const ring=(n,cy,rx,ry,dist,f,off=0)=>[...Array(n)].map((_,i)=>E(512,cy-dist,rx,ry,f,`stroke="${L}" stroke-width="5" transform="rotate(${i*360/n+off} 512 ${cy})"`)).join("");

const sunflower=()=>scene(stem()+ring(16,380,42,105,170,"#f6a623",11)+ring(16,380,42,105,160,"#ffd21f")+E(512,380,125,125,"#6b3f1d",O)+
 [...Array(70)].map((_,i)=>{const a=i*2.39996,r=13*Math.sqrt(i);return E((512+r*Math.cos(a)).toFixed(1),(380+r*Math.sin(a)).toFixed(1),7,7,"#3d220f")}).join(""));
const daisy=()=>scene(stem()+ring(20,380,28,110,150,"#fff")+E(512,380,90,90,"#ffc61a",O));
const tulip=c=>scene(stem(512,500)+
 P("M350 300Q345 530 512 545Q679 530 674 300L600 370L512 200L424 370Z",c[0])+P("M512 200C420 290 400 450 512 545C624 450 604 290 512 200Z",c[1]));
const rose=c=>scene(stem(512,500)+P("M430 505L512 560L594 505L660 575L560 555L512 610L464 555L364 575Z","#2f7d32")+
 ring(5,370,115,110,85,c[0])+ring(5,370,88,80,52,c[1],36)+E(512,370,88,84,c[0],O)+
 line("M462 372c0-55 92-68 102-10c8 50-66 72-84 30c-12-34 32-52 48-24",10));

const COAT={orange:["#f59b3a","#ffe3bd","#c96a14"],grey:["#9aa0a8","#eceff2","#6b717a"],black:["#4a454b","#b9b2bb","#2b272c"],white:["#f7f4ef","#ffffff","#d8d0c4"],brown:["#a96c3f","#f0d3b0","#754523"],yellow:["#e9b765","#fff0d0","#b98532"]};
const BLOOM={red:["#d81b3c","#ef4060"],pink:["#ec6f9e","#f79bbd"],yellow:["#f4b400","#ffd443"],purple:["#7e42b8","#a66bda"],white:["#ece7df","#ffffff"],orange:["#ef7a1a","#ffa04a"]};
/* name, words that mean it, draw function, palette, default colour */
const SUBJ=[
 ["cat","cat|cats|kitten|kitty|گربه|قطة",cat,COAT,"orange"],
 ["dog","dog|dogs|puppy|سگ|کلب",dog,COAT,"yellow"],
 ["cow","cow|cows|calf|گاو|بقرة",cow],
 ["rabbit","rabbit|bunny|خرگوش|أرنب",rabbit,COAT,"grey"],
 ["pig","pig|piglet|خوک",pig],
 ["sunflower","sunflower|sunflowers|آفتابگردان",sunflower],
 ["daisy","daisy|daisies|بابونه",daisy],
 ["tulip","tulip|tulips|لاله",tulip,BLOOM,"red"],
 ["rose","rose|roses|گل رز|وردة",rose,BLOOM,"red"]];
/* words that do not change what the ready drawing shows */
const PLAIN=new Set("a an the one of cute little small big happy friendly fluffy beautiful pretty nice lovely adorable cartoon style drawing picture image illustration colorful colourful sitting standing blooming on in the grass green field garden meadow blue sky sunny day with and background bright flower animal tabby یک یه ناز زیبا".split(" "));
window.XMM_ART=prompt=>{
 let t=" "+String(prompt||"").toLowerCase().replace(/[^\p{L}\p{N}\u200c]+/gu," ").trim()+" ";
 const hits=SUBJ.filter(s=>new RegExp(" (?:"+s[1]+") ","u").test(t));
 if(hits.length!==1)return"";
 const [,words,draw,pal,def]=hits[0];
 t=t.replace(new RegExp(" (?:"+words+") ","u")," ");
 let colour=def;
 for(const w of t.trim().split(" ").filter(Boolean)){
  const k=w==="gray"?"grey":w;
  if(pal&&pal[k]){colour=k;continue}
  if(!PLAIN.has(w))return""}
 return draw(pal&&pal[colour])};
})();
