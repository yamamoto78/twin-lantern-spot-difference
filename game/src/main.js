// Twin Lanterns — Spot the Difference
// Original procedural storybook scenes. No libraries, no network, no assets.
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const statusEl=document.getElementById('status');
const W=1280,H=800,PW=600,PH=528,PANEL_Y=158,LEFT_X=24,RIGHT_X=656;
const params=new URLSearchParams(location.search);
const shot=params.get('shot')||'';
let DPR=1,viewScale=1,viewX=0,viewY=0;
function resize(){DPR=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;viewScale=Math.min(innerWidth/W,innerHeight/H);viewX=(innerWidth-W*viewScale)/2;viewY=(innerHeight-H*viewScale)/2;}
addEventListener('resize',resize);resize();

// ---------- deterministic helpers ----------
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const TAU=Math.PI*2;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function circ(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}}
function ell(c,x,y,rx,ry,fill,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);if(fill){c.fillStyle=fill;c.fill();}}
function poly(c,pts,fill){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill();}}
function line(c,x1,y1,x2,y2,col,w=3){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();}
function grad(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;}
function shadow(c,x,y,rx,ry,a=.22){ell(c,x,y,rx,ry,`rgba(45,25,15,${a})`);}
function stipple(c,seed,x,y,w,h,n,col,rMax=2.2){const R=rng(seed);c.fillStyle=col;for(let i=0;i<n;i++){c.beginPath();c.arc(x+R()*w,y+R()*h,.6+R()*rMax,0,TAU);c.fill();}}
function cloud(c,x,y,s,col='rgba(255,250,240,.92)'){c.fillStyle=col;[[0,0,42],[38,4,32],[-38,6,30],[12,-14,30]].forEach(p=>{c.beginPath();c.arc(x+p[0]*s,y+p[1]*s,p[2]*s,0,TAU);c.fill();});rr(c,x-62*s,y-2*s,124*s,26*s,13*s);c.fill();}
function bird(c,x,y,s,col='#334155'){c.beginPath();c.arc(x-10*s,y,10*s,Math.PI*1.15,Math.PI*1.95);c.arc(x+10*s,y,10*s,Math.PI*1.05,Math.PI*1.85);c.strokeStyle=col;c.lineWidth=2.6*s;c.lineCap='round';c.stroke();}
function tree(c,x,y,s,leaf='#2f7d4f',trunk='#6b4226'){c.fillStyle=trunk;rr(c,x-7*s,y-70*s,14*s,78*s,6*s);c.fill();line(c,x,y-55*s,x-28*s,y-88*s,trunk,7*s);line(c,x,y-62*s,x+30*s,y-94*s,trunk,7*s);const cols=[leaf,'#3d9963','#256b42'];[[-34,-92,38],[0,-122,48],[36,-92,38],[-12,-82,34],[18,-80,32]].forEach((p,i)=>circ(c,x+p[0]*s,y+p[1]*s,p[2]*s,cols[i%3]));stipple(c,x*7+y,x-58*s,y-155*s,116*s,95*s,36,'rgba(255,255,210,.18)',1.8*s);}
function pine(c,x,y,s,col='#1f5c46'){c.fillStyle='#5b3a24';c.fillRect(x-5*s,y-28*s,10*s,32*s);for(let i=0;i<4;i++){const w=(58-i*11)*s,yy=y-(24+i*30)*s;poly(c,[[x-w/2,yy],[x+w/2,yy],[x,yy-52*s]],i%2?col:'#2a7054');}}
function flower(c,x,y,s,petal='#ff7b9c',center='#ffd166'){for(let i=0;i<6;i++){const a=i/6*TAU;ell(c,x+Math.cos(a)*8*s,y+Math.sin(a)*8*s,7*s,5*s,petal,a);}circ(c,x,y,5*s,center);}
function lantern(c,x,y,s,glow='#ffd166',body='#e4572e'){const g=c.createRadialGradient(x,y,2,x,y,44*s);g.addColorStop(0,'rgba(255,209,102,.55)');g.addColorStop(1,'rgba(255,209,102,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,44*s,0,TAU);c.fill();ell(c,x,y,17*s,21*s,body);ell(c,x,y,10*s,18*s,glow);c.strokeStyle='rgba(90,40,20,.55)';c.lineWidth=1.4*s;[-8,0,8].forEach(dx=>{c.beginPath();c.ellipse(x+dx*s,y,Math.abs(dx)*.55*s+2,19*s,0,0,TAU);c.stroke();});c.fillStyle='#7c2d12';c.fillRect(x-9*s,y-24*s,18*s,5*s);c.fillRect(x-9*s,y+19*s,18*s,5*s);line(c,x,y+24*s,x,y+36*s,'#d97706',2*s);}
function windowBox(c,x,y,w,h,lit,frame='#fff7e6'){c.fillStyle=frame;rr(c,x-4,y-4,w+8,h+8,5);c.fill();c.fillStyle=lit?'#ffd166':'#8ecae6';rr(c,x,y,w,h,3);c.fill();if(lit){const g=c.createRadialGradient(x+w/2,y+h/2,2,x+w/2,y+h/2,w);g.addColorStop(0,'rgba(255,220,130,.8)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.fillRect(x-w/2,y-h/2,w*2,h*2);}line(c,x+w/2,y,x+w/2,y+h,frame,4);line(c,x,y+h/2,x+w,y+h/2,frame,4);c.fillStyle='rgba(255,255,255,.35)';poly(c,[[x+5,y+h-4],[x+w*.45,y+4],[x+w*.65,y+4],[x+22,y+h-4]]);}
function text(c,s,x,y,size,col,align='center',weight=800,font='Georgia'){c.fillStyle=col;c.font=`${weight} ${size}px ${font},serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}

// ---------- scenes: draw(c, variant) variant 0=left 1=right ----------
function drawHarbor(c,v){
 c.fillStyle=grad(c,0,0,0,PH,[[0,'#ffe3b3'],[.42,'#ffb4a2'],[.62,'#7fc8bc'],[1,'#2a9d8f']]);c.fillRect(0,0,PW,PH);
 // sun (diff 1: size/colour)
 const sr=v?30:42;const sg=c.createRadialGradient(478,88,4,478,88,95);sg.addColorStop(0,v?'rgba(255,180,120,.9)':'rgba(255,230,150,.95)');sg.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=sg;c.beginPath();c.arc(478,88,95,0,TAU);c.fill();circ(c,478,88,sr,v?'#ff8c69':'#ffd166');
 cloud(c,105,72,.8);cloud(c,300,52,.62,'rgba(255,240,225,.85)');cloud(c,520,150,.55);
 // distant hills + town silhouette
 poly(c,[[0,300],[90,225],[190,285],[300,215],[420,292],[600,238],[600,340],[0,340]],'#6a8eae');
 poly(c,[[0,325],[130,268],[270,322],[430,262],[600,318],[600,370],[0,370]],'#527a8a');
 // birds (diff 4: one missing)
 bird(c,205,105,1);bird(c,255,82,.8);if(!v)bird(c,305,112,.9);bird(c,150,140,.7);
 // sea
 c.fillStyle=grad(c,0,330,0,PH,[[0,'#48b8a8'],[1,'#17616b']]);c.fillRect(0,332,PW,PH-332);
 const R=rng(42);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=2.4;for(let i=0;i<46;i++){const x=R()*PW,y=345+R()*165,w=14+R()*36;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y-4,x+w,y);c.stroke();}
 // sun reflection
 c.fillStyle='rgba(255,209,102,.35)';for(let i=0;i<12;i++){const y=345+i*14,w=70-i*3;rr(c,478-w/2+(i%3-1)*8,y,w,5,3);c.fill();}
 // lighthouse right (diff 3: stripe colour)
 shadow(c,522,408,58,12,.25);poly(c,[[492,410],[552,410],[540,205],[504,205]],'#fff7e6');
 c.save();c.beginPath();poly(c,[[492,410],[552,410],[540,205],[504,205]]);c.clip();
 c.fillStyle=v?'#4361ee':'#e4572e';[235,292,349].forEach(y=>c.fillRect(488,y,70,30));c.restore();
 c.fillStyle='#334155';rr(c,498,178,48,30,5);c.fill();circ(c,522,193,11,'#ffe66d');poly(c,[[494,180],[550,180],[522,152]],'#7c2d12');
 windowBox(c,514,318,16,24,true);
 poly(c,[[455,430],[600,430],[600,PH],[420,PH]],'#8a6a4f');stipple(c,7,430,435,170,85,90,'rgba(60,35,20,.25)');
 c.fillStyle='#e8d5ae';poly(c,[[0,392],[430,392],[400,432],[0,432]]);stipple(c,17,0,396,420,32,70,'rgba(150,115,70,.35)');
 // houses left shore
 const houses=[[28,300,'#fff1d6','#c75146'],[112,322,'#ffe8ec','#7c4d8c'],[330,318,'#e0f2f1','#2a7f62']];
 houses.forEach((h,i)=>{shadow(c,h[0]+38,h[1]+86,48,9,.2);c.fillStyle=h[2];rr(c,h[0],h[1],76,82,5);c.fill();poly(c,[[h[0]-8,h[1]+4],[h[0]+84,h[1]+4],[h[0]+38,h[1]-38]],h[3]);c.fillStyle='#6b4226';rr(c,h[0]+30,h[1]+42,18,40,8);c.fill();});
 windowBox(c,44,322,20,26,true);windowBox(c,128,344,20,26,false);
 // diff 7: middle house window lit vs dark
 windowBox(c,356,340,22,28,!v);
 // dock
 c.fillStyle='#7a5230';c.fillRect(0,452,300,16);for(let x=14;x<300;x+=42)c.fillRect(x,452,10,52);
 c.strokeStyle='rgba(50,30,15,.5)';c.lineWidth=2;for(let x=0;x<300;x+=38)line(c,x,452,x,468,'rgba(50,30,15,.45)',2);
 // boat centre-left
 shadow(c,198,438,92,12,.28);
 line(c,198,252,198,402,'#5b3a24',6);
 // flag (diff 5)
 poly(c,[[198,252],[238,264],[198,278]],v?'#4361ee':'#e63946');
 // sails (diff 2: stripe)
 poly(c,[[204,272],[204,392],[282,392]],'#fffaf0');poly(c,[[192,286],[192,392],[126,392]],'#ffe8d6');
 if(!v){c.save();c.beginPath();poly(c,[[204,272],[204,392],[282,392]]);c.clip();c.fillStyle='#e4572e';c.fillRect(204,322,84,20);c.restore();}
 c.strokeStyle='rgba(120,80,50,.5)';c.lineWidth=2;c.beginPath();poly(c,[[204,272],[204,392],[282,392]]);c.stroke();
 poly(c,[[112,398],[292,398],[262,440],[140,440]],'#9c4a2f');c.fillStyle='#c96f4a';c.fillRect(112,398,180,10);
 circ(c,168,419,9,'#ffd166');circ(c,202,419,9,'#ffd166');circ(c,236,419,9,'#ffd166');
 // barrels/crates (diff 6: one barrel missing)
 [[58,486],[92,486]].forEach((p,i)=>{if(v&&i===1)return;c.fillStyle='#a9713f';rr(c,p[0]-17,p[1]-30,34,44,9);c.fill();c.strokeStyle='#6b4226';c.lineWidth=3;[p[1]-18,p[1]-2].forEach(y=>line(c,p[0]-17,y,p[0]+17,y,'#6b4226',3));});
 c.fillStyle='#c98a4b';rr(c,238,462,46,40,4);c.fill();line(c,238,462,284,502,'#8a5a2b',3);line(c,284,462,238,502,'#8a5a2b',3);
 // buoy (diff 8 colour)
 shadow(c,428,478,30,7,.25);poly(c,[[408,478],[448,478],[438,442],[418,442]],v?'#4361ee':'#e63946');c.fillStyle='#fff';c.fillRect(414,458,28,9);circ(c,428,436,8,'#ffd166');
 lantern(c,318,428,.85);line(c,318,392,318,408,'#5b3a24',5);
 stipple(c,99,0,470,PW,58,70,'rgba(255,255,255,.16)');
}
function drawCottage(c,v){
 c.fillStyle=grad(c,0,0,0,PH,[[0,'#bde0fe'],[.5,'#e8f6d8'],[1,'#7fb069']]);c.fillRect(0,0,PW,PH);
 circ(c,82,74,34,'#ffd166');cloud(c,250,64,.75);cloud(c,470,88,.9);cloud(c,560,48,.55);
 poly(c,[[0,300],[150,205],[320,292],[470,200],[600,282],[600,PH],[0,PH]],'#8fbc7a');
 c.fillStyle=grad(c,0,330,0,PH,[[0,'#7fb069'],[1,'#3d7a44']]);c.fillRect(0,340,PW,PH-340);
 stipple(c,5,0,350,PW,170,260,'rgba(255,255,200,.14)',1.7);stipple(c,6,0,350,PW,170,160,'rgba(20,70,35,.25)',1.6);
 tree(c,70,360,1.15);tree(c,540,350,1.3);tree(c,455,300,.8,'#4a9e5c');
 // apple tree diff 6
 tree(c,128,300,.95,'#2f8f5b');
 if(!v){[[98,205],[128,182],[158,208],[112,232],[148,236]].forEach(p=>circ(c,p[0],p[1],8,'#e63946'));}
 // cottage
 shadow(c,305,462,150,18,.25);
 c.fillStyle='#fff3d6';rr(c,205,300,205,152,8);c.fill();stipple(c,11,210,305,195,140,80,'rgba(180,130,70,.14)');
 // roof diff 2 colour patch -> whole roof
 poly(c,[[188,308],[427,308],[378,218],[238,218]],v?'#5b7fa6':'#b5502f');
 c.strokeStyle='rgba(70,35,20,.35)';c.lineWidth=2;for(let i=0;i<6;i++)line(c,205+i*6,300-i*14,410-i*6,300-i*14,'rgba(70,35,20,.30)',2);
 // chimney + smoke diff1
 c.fillStyle='#9c6b4f';rr(c,352,190,34,58,4);c.fill();c.fillStyle='#7a4a30';c.fillRect(346,182,46,12);
 if(!v){c.fillStyle='rgba(255,255,255,.85)';[[372,162,15],[388,136,20],[410,108,26]].forEach(p=>circ(c,p[0],p[1],p[2],'rgba(255,255,255,.82)'));}
 // door + wreath diff7
 c.fillStyle='#7a4a2b';rr(c,282,366,52,86,22);c.fill();circ(c,324,412,5,'#ffd166');
 if(!v){c.beginPath();c.arc(308,392,17,0,TAU);c.strokeStyle='#2f7d4f';c.lineWidth=9;c.stroke();[[296,380],[320,380],[308,406]].forEach(p=>circ(c,p[0],p[1],5,'#e63946'));}
 // windows curtain diff3
 windowBox(c,228,336,42,48,true);windowBox(c,350,336,42,48,true);
 c.fillStyle=v?'#4361ee':'#ff7b9c';poly(c,[[228,336],[249,336],[240,384],[228,384]]);poly(c,[[392,336],[371,336],[380,384],[392,384]]);
 flower(c,238,398,.8);flower(c,262,398,.8,'#ffd166');flower(c,360,398,.8,'#c77dff');flower(c,384,398,.8);
 c.fillStyle='#8a5a2b';rr(c,222,390,54,12,4);c.fill();rr(c,344,390,54,12,4);c.fill();
 // path
 poly(c,[[292,452],[326,452],[368,PH],[238,PH]],'#e8d5ae');stipple(c,21,250,460,110,65,60,'rgba(150,115,70,.35)');
 ell(c,306,482,26,9,'#d9c39a');ell(c,300,510,34,10,'#d9c39a');
 // fence + flowers diff5 colour row
 c.fillStyle='#a9713f';for(let x=18;x<200;x+=34){rr(c,x,414,12,54,5);c.fill();}c.fillRect(10,430,196,9);c.fillRect(10,452,196,9);
 for(let x=430;x<592;x+=34){rr(c,x,414,12,54,5);c.fill();}c.fillRect(424,430,176,9);c.fillRect(424,452,176,9);
 for(let i=0;i<7;i++)flower(c,34+i*27,492,.9,v?'#4361ee':'#ff7b9c');
 for(let i=0;i<6;i++)flower(c,448+i*27,492,.9,'#ffd166','#e4572e');
 // mushrooms diff4 count
 const mush=(x,y,s)=>{c.fillStyle='#fff3d6';rr(c,x-6*s,y-16*s,12*s,18*s,5*s);c.fill();c.beginPath();c.arc(x,y-14*s,20*s,Math.PI,0);c.fillStyle='#e63946';c.fill();circ(c,x-8*s,y-24*s,4*s,'#fff');circ(c,x+7*s,y-28*s,3.4*s,'#fff');};
 mush(478,486,1);if(!v)mush(516,498,.75);mush(92,512,.8);
 // owl diff8 in right tree
 if(!v){ell(c,540,238,17,22,'#8a5a2b');circ(c,533,232,7,'#fff3d6');circ(c,547,232,7,'#fff3d6');circ(c,533,232,3,'#222');circ(c,547,232,3,'#222');poly(c,[[536,240],[544,240],[540,247]],'#ffb703');}
 bird(c,205,120,.9,'#3a5a80');bird(c,255,98,.7,'#3a5a80');
 lantern(c,205,438,.8);lantern(c,418,438,.8,'#ffd166','#2a9d8f');
}
function drawMarket(c,v){
 c.fillStyle=grad(c,0,0,0,PH,[[0,'#ffe8c2'],[.55,'#ffd6a5'],[1,'#e8b07d']]);c.fillRect(0,0,PW,PH);
 circ(c,545,66,32,'#ffd166');cloud(c,110,60,.7);cloud(c,340,46,.55);
 // buildings
 const blds=[[0,120,150,'#f4a261'],[150,92,150,'#e9c46a'],[300,128,150,'#f2cc8f'],[450,100,150,'#e5989b']];
 blds.forEach((b,i)=>{c.fillStyle=b[3];c.fillRect(b[0],b[1],b[2],300);poly(c,[[b[0]-6,b[1]],[b[0]+b[2]+6,b[1]],[b[0]+b[2]/2,b[1]-42]],'#8a4b2f');for(let r=0;r<2;r++)for(let col=0;col<2;col++)windowBox(c,b[0]+28+col*68,b[1]+34+r*76,34,44,(i+r+col)%3===0);});
 // clock diff2 hands
 circ(c,375,168,30,'#fffaf0');c.beginPath();c.arc(375,168,30,0,TAU);c.strokeStyle='#7c2d12';c.lineWidth=6;c.stroke();
 line(c,375,168,375,146,'#334155',4);line(c,375,168,v?356:394,v?180:180,'#334155',4);circ(c,375,168,4,'#e4572e');
 // street
 c.fillStyle=grad(c,0,420,0,PH,[[0,'#c98a5e'],[1,'#9c6642']]);c.fillRect(0,420,PW,PH-420);
 stipple(c,31,0,425,PW,100,220,'rgba(70,40,20,.22)');c.strokeStyle='rgba(255,240,210,.28)';for(let i=0;i<7;i++){c.beginPath();c.ellipse(60+i*85,478,44,13,0,0,TAU);c.stroke();}
 // bunting diff6 one flag colour/missing
 c.beginPath();c.moveTo(0,150);c.quadraticCurveTo(300,215,600,140);c.strokeStyle='#7c2d12';c.lineWidth=2.5;c.stroke();
 const flagCols=['#e63946','#ffd166','#2a9d8f','#4361ee','#ff7b9c'];
 for(let i=0;i<14;i++){const t=i/13,x=t*600,y=150+Math.sin(t*Math.PI)*48-t*10;if(v&&i===7)continue;poly(c,[[x-13,y],[x+13,y],[x,y+28]],flagCols[i%5]);}
 // stalls
 function stall(x,awning,sign){shadow(c,x+95,470,105,13,.25);c.fillStyle='#8a5a2b';c.fillRect(x+8,330,10,130);c.fillRect(x+172,330,10,130);c.fillStyle='#a9713f';rr(c,x,402,190,58,6);c.fill();
  for(let i=0;i<6;i++){c.fillStyle=i%2?awning:'#fff7e6';poly(c,[[x-8+i*35,332],[x+27+i*35,332],[x+18+i*35,288],[x+2+i*35,288]]);}
  c.fillStyle='#fff7e6';rr(c,x+42,356,106,34,8);c.fill();text(c,sign,x+95,374,21,'#7c2d12');}
 // diff1 awning colour left, diff sign text handled by label param
 stall(22,v?'#4361ee':'#e63946','FRESH');
 stall(392,'#2a9d8f','BAKERY');
 // fruit crates diff4 colour
 function crate(x,y,col){c.fillStyle='#b07a45';rr(c,x,y,78,42,5);c.fill();for(let i=0;i<6;i++)circ(c,x+14+(i%3)*25,y-4-Math.floor(i/3)*16,12,col);line(c,x,y+14,x+78,y+14,'#7a4a20',3);}
 crate(48,424,v?'#e63946':'#ff9f1c');crate(140,424,'#90be6d');crate(418,424,'#f9c74f');crate(498,424,'#c77dff');
 // balloons diff3 count
 line(c,300,430,282,330,'#666',2);line(c,300,430,306,318,'#666',2);line(c,300,430,330,336,'#666',2);
 ell(c,280,302,24,30,'#e63946');ell(c,308,288,24,30,'#ffd166');if(!v)ell(c,334,308,24,30,'#4361ee');
 circ(c,272,290,6,'rgba(255,255,255,.7)');circ(c,300,276,6,'rgba(255,255,255,.7)');
 // lamp diff5 lit
 line(c,238,470,238,330,'#334155',7);circ(c,238,318,17,v?'#cbd5e1':'#ffe66d');if(!v){const g=c.createRadialGradient(238,318,2,238,318,58);g.addColorStop(0,'rgba(255,220,120,.65)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.beginPath();c.arc(238,318,58,0,TAU);c.fill();}
 c.beginPath();c.arc(238,318,20,0,TAU);c.strokeStyle='#334155';c.lineWidth=4;c.stroke();
 // bicycle diff7 basket flowers
 c.strokeStyle='#334155';c.lineWidth=5;[318,392].forEach(x=>{c.beginPath();c.arc(x,486,27,0,TAU);c.stroke();});
 line(c,318,486,352,446,'#e4572e',6);line(c,352,446,392,486,'#e4572e',6);line(c,352,446,388,444,'#e4572e',6);line(c,388,444,392,486,'#334155',5);line(c,340,438,362,438,'#334155',6);
 if(!v){c.fillStyle='#b07a45';rr(c,386,420,40,28,5);c.fill();flower(c,396,416,.8);flower(c,414,414,.8,'#ffd166');}
 // window plant diff8 (on middle building ledge)
 c.fillStyle='#b5502f';poly(c,[[196,282],[232,282],[224,306],[204,306]]);
 if(!v){flower(c,202,272,.9);flower(c,216,262,.9,'#ffd166');flower(c,228,274,.8,'#c77dff');}
 // cat silhouette on crate
 ell(c,560,402,24,14,'#334155');circ(c,580,390,13,'#334155');poly(c,[[571,382],[574,368],[582,380]],'#334155');poly(c,[[583,380],[590,368],[592,384]],'#334155');
}
function drawObservatory(c,v){
 c.fillStyle=grad(c,0,0,0,PH,[[0,'#101735'],[.55,'#26336b'],[1,'#3a4a7a']]);c.fillRect(0,0,PW,PH);
 const R=rng(77);for(let i=0;i<150;i++){const x=R()*PW,y=R()*330,r=R()*1.9+.5;c.fillStyle=`rgba(255,255,230,${.45+R()*.55})`;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
 // bright star diff2? constellation diff7 count
 const cons=[[90,90],[140,70],[185,105],[235,82],[275,120]];
 c.strokeStyle='rgba(180,210,255,.55)';c.lineWidth=1.6;c.beginPath();cons.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
 cons.forEach((p,i)=>{if(v&&i===3)return;circ(c,p[0],p[1],4.5,'#fff7ae');});
 // moon diff1 crescent vs full-ish
 const mg=c.createRadialGradient(500,92,5,500,92,90);mg.addColorStop(0,'rgba(255,240,190,.55)');mg.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=mg;c.beginPath();c.arc(500,92,90,0,TAU);c.fill();
 circ(c,500,92,40,'#fff3c4');if(!v)circ(c,522,80,36,'#1b2450');else{circ(c,488,82,7,'#e8d9a0');circ(c,512,104,9,'#e8d9a0');}
 // comet diff4
 if(!v){const cg=c.createLinearGradient(70,210,190,160);cg.addColorStop(0,'rgba(160,220,255,0)');cg.addColorStop(1,'rgba(200,240,255,.9)');c.strokeStyle=cg;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(66,214);c.lineTo(188,162);c.stroke();circ(c,192,160,9,'#e0f7ff');}
 cloud(c,150,190,.8,'rgba(90,105,160,.55)');cloud(c,430,215,.65,'rgba(90,105,160,.45)');
 // hills
 poly(c,[[0,400],[160,300],[340,385],[600,320],[600,PH],[0,PH]],'#243b4a');
 c.fillStyle=grad(c,0,390,0,PH,[[0,'#2c5f4f'],[1,'#173d33']]);c.beginPath();c.moveTo(0,430);c.quadraticCurveTo(300,355,600,425);c.lineTo(600,PH);c.lineTo(0,PH);c.fill();
 stipple(c,88,0,420,PW,105,140,'rgba(180,255,210,.12)',1.6);
 pine(c,62,452,1.15);pine(c,118,472,.9);pine(c,540,458,1.2);pine(c,492,482,.85);pine(c,30,492,.8);
 // owl diff5 on pine
 if(!v){ell(c,540,352,15,19,'#a9713f');circ(c,534,346,6,'#fff3d6');circ(c,546,346,6,'#fff3d6');circ(c,534,346,2.6,'#111');circ(c,546,346,2.6,'#111');}
 // observatory building
 shadow(c,300,472,140,16,.35);c.fillStyle='#e8e3d5';rr(c,205,342,190,122,10);c.fill();stipple(c,13,210,348,180,110,60,'rgba(120,110,90,.18)');
 c.beginPath();c.arc(300,344,98,Math.PI,0);c.fillStyle='#8fa8c8';c.fill();c.strokeStyle='rgba(40,60,90,.4)';c.lineWidth=2;for(let i=-2;i<=2;i++){c.beginPath();c.arc(300,344,98,Math.PI,0);c.stroke();line(c,300+i*38,258+Math.abs(i)*16,300+i*44,344,'rgba(40,60,90,.35)',2);}
 // dome slit + telescope diff3 angle/colour
 poly(c,[[288,252],[316,252],[322,344],[282,344]],'#1b2450');
 c.save();c.translate(302,300);c.rotate(v?-.95:-.55);c.fillStyle=v?'#e4572e':'#c9a227';rr(c,-14,-92,28,104,12);c.fill();c.fillStyle='#334155';rr(c,-17,-100,34,16,6);c.fill();circ(c,0,-92,10,'#bde0fe');c.restore();
 // door/window diff dome window lit (use building window)
 windowBox(c,232,386,36,44,true);windowBox(c,336,386,36,44,!v);
 c.fillStyle='#5b3a24';rr(c,284,400,34,64,15);c.fill();circ(c,310,434,4,'#ffd166');
 // flag diff8
 line(c,395,342,395,282,'#d9d9d9',4);if(!v)poly(c,[[395,282],[432,292],[395,304]],'#e63946');else poly(c,[[395,282],[432,292],[395,304]],'#4361ee');
 // path lanterns diff6 colour middle
 poly(c,[[288,464],[316,464],[352,PH],[248,PH]],'#6b7f6a');
 lantern(c,238,478,.75);lantern(c,302,500,.75,'#ffd166',v?'#4361ee':'#e4572e');lantern(c,366,478,.75,'#ffd166','#2a9d8f');
 // fox on the hill (difference: missing in twin)
 if(!v){ell(c,452,442,30,15,'#e07a3f');circ(c,480,432,13,'#e07a3f');poly(c,[[472,424],[474,410],[482,420]],'#e07a3f');poly(c,[[484,420],[490,410],[492,424]],'#e07a3f');poly(c,[[424,438],[398,424],[420,452]],'#e07a3f');ell(c,406,432,10,7,'#fff3d6');circ(c,484,430,2.6,'#222');}
 // small telescope / star chart table
 line(c,150,478,132,516,'#8a5a2b',5);line(c,150,478,170,516,'#8a5a2b',5);c.save();c.translate(150,470);c.rotate(-.6);c.fillStyle='#c9a227';rr(c,-8,-42,16,48,7);c.fill();c.restore();
}
function drawBakery(c,v){
 c.fillStyle=grad(c,0,0,0,PH,[[0,'#fff1d6'],[.65,'#ffe3c2'],[1,'#f2c894']]);c.fillRect(0,0,PW,PH);
 // wallpaper dots + wainscot
 stipple(c,41,0,0,PW,330,240,'rgba(210,140,80,.16)',2.4);
 c.fillStyle='#b5794a';c.fillRect(0,392,PW,10);c.fillStyle='#e8c39a';c.fillRect(0,402,PW,PH-402);
 c.strokeStyle='rgba(140,90,50,.35)';for(let x=0;x<PW;x+=76)line(c,x,402,x,PH,'rgba(140,90,50,.3)',2);
 // window left with curtain diff5 pattern + bird diff8
 windowBox(c,42,62,150,176,false,'#8a5a2b');
 c.fillStyle='#bde0fe';rr(c,46,66,142,168,3);c.fill();circ(c,150,105,22,'#ffd166');cloud(c,92,112,.45);poly(c,[[46,234],[110,176],[160,220],[188,196],[188,234]],'#7fb069');
 if(!v)bird(c,128,150,.85,'#334155');
 c.fillStyle=v?'#4361ee':'#e63946';poly(c,[[42,58],[92,58],[76,238],[42,238]]);poly(c,[[192,58],[142,58],[158,238],[192,238]]);
 if(!v){c.fillStyle='rgba(255,255,255,.75)';for(let y=82;y<230;y+=28){circ(c,62,y,5,'rgba(255,255,255,.8)');circ(c,172,y,5,'rgba(255,255,255,.8)');}}
 c.fillStyle='#8a5a2b';rr(c,34,238,166,12,5);c.fill();
 // plant on sill
 c.fillStyle='#b5502f';poly(c,[[96,238],[132,238],[124,214],[104,214]]);flower(c,104,204,.85);flower(c,122,196,.85,'#ffd166');
 // sign + clock diff2
 c.fillStyle='#7c2d12';rr(c,238,52,210,52,14);c.fill();text(c,'SUNNY BAKERY',343,79,27,'#fff3d6');
 circ(c,520,92,36,'#fffaf0');c.beginPath();c.arc(520,92,36,0,TAU);c.strokeStyle='#8a5a2b';c.lineWidth=7;c.stroke();
 line(c,520,92,520,66,'#334155',4);line(c,520,92,v?498:544,104,'#334155',4);circ(c,520,92,4,'#e4572e');
 // shelves jars diff3 colour/count
 function shelf(y){c.fillStyle='#8a5a2b';rr(c,238,y,300,12,5);c.fill();}
 shelf(178);shelf(262);
 const jar=(x,y,col)=>{c.fillStyle=col;rr(c,x-15,y-32,30,30,7);c.fill();circ(c,x-7,y-22,4,'rgba(255,255,255,.65)');circ(c,x+6,y-14,4,'rgba(255,255,255,.65)');c.strokeStyle='rgba(140,100,60,.75)';c.lineWidth=3;rr(c,x-19,y-46,38,46,9);c.stroke();c.fillStyle='#8a5a2b';rr(c,x-20,y-54,40,10,4);c.fill();};
 jar(272,178,'#e63946');jar(326,178,v?'#4361ee':'#ffb703');jar(380,178,'#90be6d');if(!v)jar(434,178,'#c77dff');jar(492,178,'#ff7b9c');
 // bread loaves diff6 count on lower shelf
 const loaf=(x,y)=>{ell(c,x,y,30,17,'#d99a4e');c.strokeStyle='#a96a28';c.lineWidth=3;[-14,0,14].forEach(dx=>{c.beginPath();c.moveTo(x+dx-6,y-9);c.lineTo(x+dx+6,y-3);c.stroke();});};
 loaf(278,246);loaf(340,246);if(!v)loaf(402,246);loaf(472,246);
 // counter
 shadow(c,330,492,250,16,.22);c.fillStyle='#8a5a2b';rr(c,150,386,390,104,10);c.fill();c.fillStyle='#fff7e6';rr(c,138,372,414,24,10);c.fill();
 for(let i=0;i<5;i++){c.fillStyle='rgba(255,243,214,.16)';rr(c,172+i*74,410,52,58,8);c.fill();}
 // cake diff1 layers
 ell(c,238,372,58,10,'#d9e6f2');line(c,238,372,238,390,'#9db8cc',6);
 c.fillStyle='#ff9eb5';rr(c,196,338,84,34,8);c.fill();c.fillStyle='#fff0f5';rr(c,196,338,84,12,6);c.fill();
 if(!v){c.fillStyle='#ffd6a5';rr(c,208,308,60,32,8);c.fill();c.fillStyle='#fff7e6';rr(c,208,308,60,11,6);c.fill();circ(c,238,300,10,'#e63946');line(c,238,292,246,282,'#2f7d4f',3);}
 else{circ(c,222,330,9,'#e63946');circ(c,252,330,9,'#e63946');}
 // teapot diff7 colour + cups
 ell(c,420,350,30,22,v?'#4361ee':'#e4572e');ell(c,410,342,10,6,'rgba(255,255,255,.45)',-.5);circ(c,420,330,8,'#7c2d12');poly(c,[[446,342],[472,324],[450,358]],v?'#4361ee':'#e4572e');c.beginPath();c.arc(392,348,15,-1.2,1.2);c.strokeStyle=v?'#4361ee':'#e4572e';c.lineWidth=6;c.stroke();
 [[486,362],[522,362]].forEach(p=>{c.fillStyle='#fff';rr(c,p[0]-16,p[1]-14,32,22,6);c.fill();c.fillStyle='#c98a4b';c.fillRect(p[0]-13,p[1]-11,26,6);});
 // pastry case
 c.fillStyle='rgba(190,225,245,.45)';rr(c,300,322,72,50,8);c.fill();c.strokeStyle='#9db8cc';c.lineWidth=3;rr(c,300,322,72,50,8);c.stroke();
 [[318,356],[342,356],[330,338]].forEach(p=>{ell(c,p[0],p[1],13,9,'#e8a85c');circ(c,p[0],p[1]-6,4,'#e63946');});
 // rug + cat diff4
 ell(c,300,500,170,26,'#c75146');ell(c,300,500,132,18,'#e5989b');ell(c,300,500,88,11,'#fff1d6');
 if(!v){c.beginPath();c.arc(84,478,20,Math.PI*.7,Math.PI*1.7);c.strokeStyle='#f4a261';c.lineWidth=9;c.stroke();ell(c,118,492,34,17,'#f4a261');circ(c,148,480,17,'#f4a261');circ(c,154,478,2.8,'#222');line(c,158,486,166,484,'#c96f2e',2);poly(c,[[138,472],[140,456],[150,468]],'#f4a261');poly(c,[[152,468],[160,456],[162,474]],'#f4a261');c.strokeStyle='#c96f2e';c.lineWidth=3;[104,118,132].forEach(x=>line(c,x,480,x,500,'#c96f2e',3));circ(c,152,480,3,'#222');}
 // hanging lamps
 [300,430].forEach(x=>{line(c,x,0,x,34,'#7c2d12',3);poly(c,[[x-26,58],[x+26,58],[x+12,32],[x-12,32]],'#2a9d8f');circ(c,x,62,9,'#ffe66d');});
}
function drawPond(c,v){
 c.fillStyle=grad(c,0,0,0,PH,[[0,'#cdeffd'],[.45,'#e6f7d8'],[1,'#8fd0b2']]);c.fillRect(0,0,PW,PH);
 circ(c,88,70,32,'#ffd166');cloud(c,300,58,.7);cloud(c,500,86,.85);
 tree(c,62,330,1.25);tree(c,545,320,1.35,'#2f8f5b');tree(c,452,262,.8,'#4a9e5c');
 // sunflowers diff6 count
 const sun=(x,y,s)=>{line(c,x,y,x,y-62*s,'#2f7d4f',5*s);ell(c,x-14*s,y-34*s,15*s,7*s,'#3d9963',-.6);for(let i=0;i<10;i++){const a=i/10*TAU;ell(c,x+Math.cos(a)*17*s,y-72*s+Math.sin(a)*17*s,10*s,6*s,'#ffd166',a);}circ(c,x,y-72*s,13*s,'#7a4a20');};
 sun(150,330,1);if(!v)sun(196,342,.85);sun(408,330,.95);
 // grass bank
 c.fillStyle=grad(c,0,300,0,PH,[[0,'#7fb069'],[1,'#3d7a44']]);c.beginPath();c.moveTo(0,318);c.quadraticCurveTo(300,282,600,322);c.lineTo(600,PH);c.lineTo(0,PH);c.fill();
 stipple(c,55,0,330,PW,190,240,'rgba(255,255,200,.13)',1.6);
 // pond
 ell(c,300,430,252,92,'#5ec8c0');ell(c,300,424,238,84,'#7fd8d2');
 const R=rng(66);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2.4;for(let i=0;i<26;i++){const x=90+R()*420,y=365+R()*125,w=16+R()*34;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y-4,x+w,y);c.stroke();}
 // bridge top
 c.strokeStyle='#b5502f';c.lineWidth=20;c.beginPath();c.arc(300,392,150,Math.PI*1.12,Math.PI*1.88);c.stroke();
 c.strokeStyle='#8a3b22';c.lineWidth=5;for(let i=0;i<=8;i++){const a=Math.PI*(1.14+i*.09),x=300+Math.cos(a)*150,y=392+Math.sin(a)*150;line(c,x,y,x,y-34,'#8a3b22',5);}
 c.strokeStyle='#d97757';c.lineWidth=7;c.beginPath();c.arc(300,360,150,Math.PI*1.12,Math.PI*1.88);c.stroke();
 // bridge lanterns diff4 colour
 lantern(c,176,286,.8);lantern(c,424,286,.8,'#ffd166',v?'#4361ee':'#e4572e');
 // lily pads + flower diff2
 const lily=(x,y,s)=>{c.beginPath();c.arc(x,y,30*s,.35,TAU-.35);c.lineTo(x,y);c.closePath();c.fillStyle='#2f9e63';c.fill();c.strokeStyle='rgba(20,90,50,.5)';c.lineWidth=2;c.stroke();};
 lily(150,438,1);lily(452,452,1.1);lily(360,392,.8);lily(218,482,.85);
 if(!v)flower(c,150,430,1.25,'#ff9eb5','#fff3d6');
 flower(c,452,444,1,'#ffd6e8','#ffb703');
 // koi diff1 colour/count
 const koi=(x,y,col,flip=1)=>{c.save();c.translate(x,y);c.scale(flip,1);ell(c,0,0,34,13,col);poly(c,[[-32,0],[-52,-15],[-52,15]],col);circ(c,22,-4,3.4,'#222');ell(c,2,0,13,8,'rgba(255,255,255,.75)');c.restore();};
 koi(268,452,v?'#4361ee':'#ff7b33',1);koi(392,482,'#fff7e6',-1);if(!v)koi(190,398,'#e63946',1);
 // frog diff3
 if(!v){ell(c,452,444,17,12,'#57cc5e');circ(c,442,432,7,'#57cc5e');circ(c,462,432,7,'#57cc5e');circ(c,442,432,3,'#111');circ(c,462,432,3,'#111');}
 // turtle diff7 (pattern / present)
 ell(c,108,492,30,17,'#5b8c5a');circ(c,140,486,10,'#7fb069');c.strokeStyle='rgba(30,70,35,.6)';c.lineWidth=2.4;c.beginPath();c.ellipse(108,490,20,11,0,0,TAU);c.stroke();if(!v){line(c,108,479,108,501,'rgba(30,70,35,.6)',2.4);line(c,90,490,126,490,'rgba(30,70,35,.6)',2.4);}
 // butterfly diff5 colour
 const bf=(x,y,col)=>{ell(c,x-14,y-8,15,10,col,-.6);ell(c,x+14,y-8,15,10,col,.6);ell(c,x-12,y+9,12,8,col,.5);ell(c,x+12,y+9,12,8,col,-.5);ell(c,x,y,4,15,'#334155');};
 bf(292,196,v?'#4361ee':'#ff7b9c');bf(470,160,'#c77dff');
 // watering can diff8 colour + flowers foreground
 ell(c,516,500,27,21,v?'#e63946':'#2a9d8f');poly(c,[[492,492],[462,474],[490,506]],v?'#e63946':'#2a9d8f');c.beginPath();c.arc(540,492,16,-1.2,1.2);c.strokeStyle=v?'#e63946':'#2a9d8f';c.lineWidth=6;c.stroke();
 for(let i=0;i<8;i++)flower(c,36+i*24,508,.85,['#ff7b9c','#ffd166','#c77dff'][i%3]);
 for(let i=0;i<5;i++)flower(c,430+i*24,344,.75,'#ff9eb5');
 bird(c,210,120,.85,'#3a5a80');bird(c,262,98,.65,'#3a5a80');
}

const SCENES=[
 {name:'Harbor at Dawn',sub:'Boats, gulls & a striped lighthouse',draw:drawHarbor,accent:'#e4572e',diffs:[[478,88,46],[243,352,48],[522,292,42],[305,112,34],[218,264,32],[92,470,36],[367,354,34],[428,462,36]]},
 {name:'Forest Cottage',sub:'Smoke, apples & a garden owl',draw:drawCottage,accent:'#2f7d4f',diffs:[[390,132,44],[308,262,58],[240,360,38],[516,482,36],[112,492,78],[128,208,52],[308,392,34],[540,238,36]]},
 {name:'Market Street',sub:'Awnings, balloons & fresh fruit',draw:drawMarket,accent:'#d97706',diffs:[[116,310,92],[375,168,40],[334,308,38],[86,414,48],[238,318,36],[330,196,40],[406,428,42],[214,276,36]]},
 {name:'Observatory Hill',sub:'Moonlight, comet & telescope',draw:drawObservatory,accent:'#4361ee',diffs:[[500,92,48],[235,82,34],[302,258,52],[150,186,62],[540,352,34],[302,500,38],[235,82,20],[413,292,36]]},
 {name:'Sunny Bakery',sub:'Cakes, jars & a sleepy cat',draw:drawBakery,accent:'#c75146',diffs:[[238,326,52],[520,92,44],[434,150,40],[118,486,46],[62,148,42],[402,246,42],[420,348,52],[128,150,34]]},
 {name:'Garden Pond',sub:'Koi, lilies & sunflowers',draw:drawPond,accent:'#2a9d8f',diffs:[[268,452,52],[150,430,40],[452,440,36],[424,286,38],[292,196,38],[196,282,42],[108,490,42],[508,492,52]]},
];
// fix observatory diff2 to a distinct bright star (avoid dup hotspot): move to flag-adjacent star handled below
SCENES[3].diffs[1]=[452,438,42];SCENES[3].diffs[6]=[235,82,30];

// pre-render variants at 2x
const rendered=SCENES.map(s=>[0,1].map(v=>{const o=document.createElement('canvas');o.width=PW*2;o.height=PH*2;const c=o.getContext('2d');c.scale(2,2);s.draw(c,v);return o;}));

// ---------- audio ----------
let AC=null;
function tone(f,t0,dur,type='sine',vol=.16){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,AC.currentTime+t0);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+dur);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+dur);}catch(e){}}
const sfx={find(){tone(880,0,.18);tone(1318,.09,.28);},wrong(){tone(196,0,.22,'triangle',.14);},hint(){tone(1046,0,.2);tone(1568,.1,.24);},win(){[523,659,784,1046].forEach((f,i)=>tone(f,i*.13,.4));},click(){tone(660,0,.07,'sine',.07);}};

// ---------- state ----------
const DIFFS={Relaxed:{time:0,hints:5,label:'Relaxed · no clock'},Normal:{time:240,hints:3,label:'Normal · 4:00'},Expert:{time:150,hints:1,label:'Expert · 2:30'}};
let difficulty='Normal';
let stars={};try{stars=JSON.parse(localStorage.getItem('twin-lanterns-stars')||'{}');}catch(e){}
const G={screen:'menu',scene:0,found:new Set(),mistakes:0,hintsLeft:3,score:0,streak:0,timeLeft:240,elapsed:0,paused:false,msg:'',msgT:0,hintIdx:-1,hintT:0,wrongMark:null,foundAnim:{},toast:null,cross:{panel:0,x:300,y:264,active:false},mouse:{x:-99,y:-99,panel:-1,sx:0,sy:0},shake:0,lastTick:performance.now()};
function announce(s){statusEl.textContent=s;}
function startScene(i){
 G.scene=i;G.found=new Set();G.mistakes=0;G.streak=0;G.elapsed=0;G.paused=false;G.hintIdx=-1;G.wrongMark=null;G.foundAnim={};G.toast=null;
 const d=DIFFS[difficulty];G.hintsLeft=d.hints;G.timeLeft=d.time;G.screen='play';
 G.msg='Find 8 differences — click either picture!';G.msgT=3.2;announce(SCENES[i].name+': find 8 differences');
}
function remaining(){return 8-G.found.size;}
function fmtTime(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function awardStars(){
 let st=3;if(G.mistakes>=3||G.elapsed>180)st=2;if(G.mistakes>=6||G.elapsed>300)st=1;
 const used=DIFFS[difficulty].hints-G.hintsLeft;if(used>=3&&st>1)st--;
 return Math.max(1,st);
}
function winScene(){
 G.screen='won';const st=awardStars();G.winStars=st;
 G.score+=Math.max(0,Math.round((DIFFS[difficulty].time?G.timeLeft*2:200)-G.mistakes*25));
 if(!stars[G.scene]||stars[G.scene]<st){stars[G.scene]=st;try{localStorage.setItem('twin-lanterns-stars',JSON.stringify(stars));}catch(e){}}
 sfx.win();announce('Scene complete! '+st+' stars');
}
function markAt(panel,sx,sy){
 if(G.screen!=='play'||G.paused)return;
 const diffs=SCENES[G.scene].diffs;
 for(let i=0;i<diffs.length;i++){
   if(G.found.has(i))continue;const d=diffs[i];
   if(Math.hypot(sx-d[0],sy-d[1])<=Math.max(d[2],30)){
     G.found.add(i);G.foundAnim[i]=performance.now();G.streak++;
     const pts=100+(G.streak-1)*25;G.score+=pts;
     G.msg=`Found it! +${pts}  ·  ${remaining()} remaining`;G.msgT=2.2;sfx.find();
     G.toast={text:remaining()===0?'Found it — that was the last one!':`Found it! ${remaining()} to go`,panel,x:sx,y:sy,t:performance.now()};
     announce('Difference found. '+remaining()+' remaining');
     if(G.hintIdx===i)G.hintIdx=-1;
     if(remaining()===0)setTimeout(winScene,650);
     return;
   }
 }
 G.mistakes++;G.streak=0;G.shake=performance.now();G.wrongMark={panel,x:sx,y:sy,t:performance.now()};
 if(DIFFS[difficulty].time)G.timeLeft=Math.max(0,G.timeLeft-10);
 G.msg='Not there — 10 seconds lost';G.msgT=1.8;sfx.wrong();announce('Wrong spot. Mistake '+G.mistakes);
}
function useHint(){
 if(G.screen!=='play'||G.paused||G.hintsLeft<=0)return;
 const left=SCENES[G.scene].diffs.map((d,i)=>i).filter(i=>!G.found.has(i));
 if(!left.length)return;
 G.hintIdx=left[Math.floor(Math.random()*left.length)];G.hintT=performance.now();G.hintsLeft--;sfx.hint();
 G.msg='Hint: look for the glowing ring';G.msgT=2;
}

// screenshot staging (deterministic)
function stage(){
 if(shot==='start'){G.screen='menu';stars={0:3,1:2,2:3};G.score=2450;}
 else if(shot==='play'){difficulty='Normal';startScene(0);G.score=1250;G.elapsed=74;G.timeLeft=166;G.mistakes=1;G.hintsLeft=2;[0,2,4,6].forEach(i=>{G.found.add(i);G.foundAnim[i]=performance.now()-2000;});G.msg='4 found — 4 remaining!';G.msgT=99;G.mouse={x:LEFT_X+452,y:PANEL_Y+428,panel:0,sx:452,sy:428};}
 else if(shot==='scene'){difficulty='Normal';startScene(4);G.score=3100;G.elapsed=96;G.timeLeft=144;G.mistakes=2;G.hintsLeft=2;[0,3,6].forEach(i=>{G.found.add(i);G.foundAnim[i]=performance.now()-2000;});G.msg='3 found — 5 remaining!';G.msgT=99;}
 else if(shot==='end'){difficulty='Normal';startScene(5);G.score=4280;G.elapsed=132;G.timeLeft=108;G.mistakes=1;G.hintsLeft=2;for(let i=0;i<8;i++){G.found.add(i);G.foundAnim[i]=performance.now()-2000;}G.screen='won';G.winStars=3;stars[5]=3;G.msg='';G.msgT=0;}
}
stage();

// ---------- drawing UI ----------
function panelFrame(x,label){
 ctx.save();ctx.shadowColor='rgba(60,30,10,.35)';ctx.shadowBlur=22;ctx.shadowOffsetY=8;
 ctx.fillStyle='#fffaf0';rr(ctx,x-7,PANEL_Y-7,PW+14,PH+14,20);ctx.fill();ctx.restore();
 ctx.strokeStyle='#d9a05b';ctx.lineWidth=3;rr(ctx,x-7,PANEL_Y-7,PW+14,PH+14,20);ctx.stroke();
 // label pill
 ctx.fillStyle='#7c2d12';rr(ctx,x+16,PANEL_Y+14,118,34,17);ctx.fill();text(ctx,label,x+75,PANEL_Y+32,17,'#fff3d6');
}
function drawMarkers(panelX,now){
 const diffs=SCENES[G.scene].diffs;
 G.found.forEach(i=>{
   const d=diffs[i],age=(now-(G.foundAnim[i]||0))/1000;
   const pop=age<.45?1+Math.sin(age/.45*Math.PI)*.35:1;
   const r=Math.max(30,d[2]*.82)*pop;
   ctx.save();
   ctx.beginPath();ctx.arc(panelX+d[0],PANEL_Y+d[1],r,0,TAU);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=9;ctx.stroke();
   ctx.beginPath();ctx.arc(panelX+d[0],PANEL_Y+d[1],r,0,TAU);ctx.strokeStyle='#e63946';ctx.lineWidth=5.5;ctx.stroke();
   // check badge
   circ(ctx,panelX+d[0]+r*.72,PANEL_Y+d[1]-r*.72,15,'#2a9d5c');ctx.strokeStyle='#fff';ctx.lineWidth=3.4;ctx.beginPath();ctx.arc(panelX+d[0]+r*.72,PANEL_Y+d[1]-r*.72,15,0,TAU);ctx.stroke();
   line(ctx,panelX+d[0]+r*.72-7,PANEL_Y+d[1]-r*.72,panelX+d[0]+r*.72-2,PANEL_Y+d[1]-r*.72+6,'#fff',3.6);
   line(ctx,panelX+d[0]+r*.72-2,PANEL_Y+d[1]-r*.72+6,panelX+d[0]+r*.72+8,PANEL_Y+d[1]-r*.72-7,'#fff',3.6);
   ctx.restore();
 });
 if(G.hintIdx>=0&&now-G.hintT<2600){
   const d=diffs[G.hintIdx],pulse=34+Math.sin(now/140)*9;
   ctx.save();ctx.beginPath();ctx.arc(panelX+d[0],PANEL_Y+d[1],pulse,0,TAU);ctx.strokeStyle='rgba(255,190,40,.95)';ctx.lineWidth=6;ctx.setLineDash([12,9]);ctx.stroke();ctx.restore();
 } else if(G.hintIdx>=0&&now-G.hintT>=2600)G.hintIdx=-1;
}
// Brief pill that floats up from a just-found difference, then fades out.
// Only markAt() raises it, so the staged ?shot= scenes never show one.
function drawFoundToast(now){
 if(!G.toast||shot)return;
 const age=(now-G.toast.t)/1000,life=1.6;
 if(age>life){G.toast=null;return;}
 const alpha=Math.min(1,age/.15,(life-age)/.45);
 const panelX=G.toast.panel?RIGHT_X:LEFT_X;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.font='800 19px Verdana,sans-serif';
 const w=ctx.measureText(G.toast.text).width+46;
 const x=Math.max(24+w/2,Math.min(W-24-w/2,panelX+G.toast.x));
 const y=Math.max(PANEL_Y+36,PANEL_Y+G.toast.y-60-age*18);
 ctx.shadowColor='rgba(20,80,45,.4)';ctx.shadowBlur=12;ctx.shadowOffsetY=4;
 ctx.fillStyle='#2a9d5c';rr(ctx,x-w/2,y-21,w,42,21);ctx.fill();
 ctx.shadowColor='transparent';ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2.5;
 rr(ctx,x-w/2,y-21,w,42,21);ctx.stroke();
 text(ctx,G.toast.text,x,y+1,19,'#ffffff','center',800,'Verdana');
 ctx.restore();
}
function drawPlay(now){
 // backdrop
 ctx.fillStyle=grad(ctx,0,0,0,H,[[0,'#fff3d6'],[.55,'#ffe3c2'],[1,'#f7cfa0']]);ctx.fillRect(0,0,W,H);
 stipple(ctx,123,0,0,W,H,180,'rgba(200,130,60,.10)',2.2);
 // title bar
 ctx.save();ctx.shadowColor='rgba(90,45,10,.25)';ctx.shadowBlur=14;ctx.shadowOffsetY=5;ctx.fillStyle='#7c2d12';rr(ctx,24,16,1232,64,20);ctx.fill();ctx.restore();
 lantern(ctx,72,48,.72);lantern(ctx,1208,48,.72,'#ffd166','#2a9d8f');
 text(ctx,'Twin Lanterns',196,40,30,'#fff3d6','left');text(ctx,'SPOT THE DIFFERENCE',198,65,13,'#ffd6a5','left',700,'Verdana');
 text(ctx,SCENES[G.scene].name,640,40,29,'#ffffff');text(ctx,SCENES[G.scene].sub,640,65,14,'#ffe3c2','center',600,'Verdana');
 text(ctx,'Scene '+(G.scene+1)+' / 6',1092,48,19,'#ffd6a5');
 // HUD strip
 ctx.fillStyle='rgba(255,250,240,.96)';rr(ctx,24,90,1232,56,16);ctx.fill();ctx.strokeStyle='#e3b77e';ctx.lineWidth=2;rr(ctx,24,90,1232,56,16);ctx.stroke();
 // big remaining counter
 ctx.fillStyle='#e63946';rr(ctx,40,98,268,40,20);ctx.fill();
 text(ctx,remaining()+' REMAINING',174,119,25,'#ffffff','center',900,'Verdana');
 // progress dots
 for(let i=0;i<8;i++){const x=352+i*38;circ(ctx,x,118,14,G.found.has(i)?'#2a9d5c':'#f1ddba');ctx.beginPath();ctx.arc(x,118,14,0,TAU);ctx.strokeStyle=G.found.has(i)?'#1e7a45':'#d9a05b';ctx.lineWidth=2.5;ctx.stroke();if(G.found.has(i))text(ctx,'✓',x,119,16,'#fff');else text(ctx,String(i+1),x,119,13,'#a9713f','center',800,'Verdana');}
 const timeStr=DIFFS[difficulty].time?fmtTime(G.timeLeft):fmtTime(G.elapsed);
 const low=DIFFS[difficulty].time&&G.timeLeft<30;
 text(ctx,'⏱ '+timeStr,742,118,25,low?'#e63946':'#5b3a24','center',900,'Verdana');
 text(ctx,'Score '+G.score,884,118,21,'#5b3a24','center',800,'Verdana');
 text(ctx,'✕ '+G.mistakes,1004,118,21,'#b5502f','center',800,'Verdana');
 // hint + pause buttons
 button(1052,100,104,38,'💡 Hint ×'+G.hintsLeft,G.hintsLeft>0?'#f4a261':'#cbb79b','#5b2c0d',16);
 button(1168,100,72,38,G.paused?'▶':'❚❚','#8a5a2b','#fff',16);
 // panels (shake on wrong)
 let shx=0;const shAge=(now-G.shake)/1000;if(shAge<.4)shx=Math.sin(shAge*40)*(1-shAge/.4)*7;
 ctx.save();ctx.translate(shx,0);
 panelFrame(LEFT_X,'◐  ORIGINAL');panelFrame(RIGHT_X,'◑  TWIN');
 [LEFT_X,RIGHT_X].forEach((px,p)=>{
   ctx.save();rr(ctx,px,PANEL_Y,PW,PH,14);ctx.clip();ctx.drawImage(rendered[G.scene][p],px,PANEL_Y,PW,PH);ctx.restore();
   ctx.fillStyle='rgba(124,45,18,.92)';rr(ctx,px+14,PANEL_Y+12,132,32,16);ctx.fill();text(ctx,p?'◑  TWIN':'◐  ORIGINAL',px+80,PANEL_Y+29,15,'#fff3d6','center',800,'Verdana');
   drawMarkers(px,now);
 });
 // wrong X
 if(G.wrongMark&&now-G.wrongMark.t<800){
   const px=G.wrongMark.panel?RIGHT_X:LEFT_X,x=px+G.wrongMark.x,y=PANEL_Y+G.wrongMark.y;
   line(ctx,x-16,y-16,x+16,y+16,'#e63946',7);line(ctx,x+16,y-16,x-16,y+16,'#e63946',7);
 }
 // keyboard crosshair
 if(G.cross.active){
   const px=G.cross.panel?RIGHT_X:LEFT_X,x=px+G.cross.x,y=PANEL_Y+G.cross.y;
   ctx.beginPath();ctx.arc(x,y,26,0,TAU);ctx.strokeStyle='#4361ee';ctx.lineWidth=4;ctx.stroke();
   line(ctx,x-38,y,x-14,y,'#4361ee',4);line(ctx,x+14,y,x+38,y,'#4361ee',4);line(ctx,x,y-38,x,y-14,'#4361ee',4);line(ctx,x,y+14,x,y+38,'#4361ee',4);
 }
 // magnifier
 if((!shot||shot==='play')&&G.mouse.panel>=0&&G.screen==='play'&&!G.paused){
   const mx=G.mouse.x,my=G.mouse.y,R=74,zoom=2.1;
   ctx.save();ctx.beginPath();ctx.arc(mx,my,R,0,TAU);ctx.clip();
   const px=G.mouse.panel?RIGHT_X:LEFT_X;
   ctx.drawImage(rendered[G.scene][G.mouse.panel],(G.mouse.sx-R/zoom)*2,(G.mouse.sy-R/zoom)*2,(2*R/zoom)*2,(2*R/zoom)*2,mx-R,my-R,2*R,2*R);
   ctx.restore();
   ctx.beginPath();ctx.arc(mx,my,R,0,TAU);ctx.strokeStyle='#7c2d12';ctx.lineWidth=6;ctx.stroke();
   ctx.beginPath();ctx.arc(mx,my,R-5,0,TAU);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.stroke();
   line(ctx,mx+R*.72,my+R*.72,mx+R*.72+34,my+R*.72+34,'#7c2d12',13);
   circ(ctx,mx,my,3,'#e63946');
 }
 ctx.restore();
 drawFoundToast(now);
 // message toast
 if(G.msg&&G.msgT>0){
   ctx.save();ctx.globalAlpha=Math.min(1,G.msgT);ctx.fillStyle='rgba(60,32,12,.92)';const w=ctx.measureText(G.msg).width;
   rr(ctx,640-290,700,580,40,20);ctx.fill();text(ctx,G.msg,640,721,20,'#fff3d6','center',700,'Verdana');ctx.restore();
 }
 text(ctx,'Click a difference in either picture  ·  H = hint  ·  Arrow keys + Enter = keyboard play  ·  Esc = pause  ·  Hover = magnifier',640,768,16,'#8a5a2b','center',600,'Verdana');
 if(G.paused)overlay('Paused','Take a breath — the lanterns will wait.',[['Resume',()=>G.paused=false],['Scenes',()=>G.screen='menu']]);
 if(G.screen==='won')drawWin(now);
}
let buttons=[];
function button(x,y,w,h,label,bg,fg='#fff',size=18){
 ctx.save();ctx.shadowColor='rgba(90,45,10,.3)';ctx.shadowBlur=8;ctx.shadowOffsetY=3;ctx.fillStyle=bg;rr(ctx,x,y,w,h,h/2);ctx.fill();ctx.restore();
 text(ctx,label,x+w/2,y+h/2+1,size,fg,'center',800,'Verdana');
 buttons.push({x,y,w,h,label});
 return {x,y,w,h,label};
}
function overlay(title,sub,acts){
 ctx.fillStyle='rgba(45,24,10,.62)';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=30;ctx.fillStyle='#fffaf0';rr(ctx,390,250,500,300,26);ctx.fill();ctx.restore();
 text(ctx,title,640,330,44,'#7c2d12');text(ctx,sub,640,378,18,'#8a5a2b','center',600,'Verdana');
 acts.forEach((a,i)=>{const b=button(500,420+i*62,280,48,a[0],i?'#e8c39a':'#e4572e',i?'#5b3a24':'#fff',20);b.fn=a[1];});
}
function starShape(x,y,r,fill){
 ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.48:r;const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#d97706';ctx.lineWidth=2.5;ctx.stroke();
}
function drawWin(now){
 ctx.fillStyle='rgba(45,24,10,.45)';ctx.fillRect(0,0,W,H);
 // confetti
 const R=rng(9);for(let i=0;i<90;i++){const x=R()*W,y=((R()*H+now/14*(0.4+R()))%H);ctx.save();ctx.translate(x,y);ctx.rotate(R()*TAU+now/700);ctx.fillStyle=['#e63946','#ffd166','#2a9d8f','#4361ee','#ff7b9c'][i%5];ctx.fillRect(-6,-3,12,6);ctx.restore();}
 ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=34;ctx.fillStyle='#fffaf0';rr(ctx,365,205,550,390,28);ctx.fill();ctx.restore();
 ctx.strokeStyle='#e3b77e';ctx.lineWidth=3;rr(ctx,365,205,550,390,28);ctx.stroke();
 lantern(ctx,445,272,.85);lantern(ctx,835,272,.85,'#ffd166','#2a9d8f');
 text(ctx,'All 8 found!',640,272,46,'#7c2d12');
 text(ctx,SCENES[G.scene].name+' complete',640,312,20,'#8a5a2b','center',700,'Verdana');
 for(let i=0;i<3;i++)starShape(570+i*70,368,34,i<(G.winStars||3)?'#ffd166':'#e8ddc8');
 text(ctx,`Time ${fmtTime(G.elapsed)}   ·   Mistakes ${G.mistakes}   ·   Score ${G.score}`,640,428,20,'#5b3a24','center',800,'Verdana');
 const next=(G.scene+1)%6;
 const b1=button(445,462,190,52,G.scene<5?'Next scene ▶':'Play again ▶','#e4572e','#fff',20);b1.fn=()=>startScene(next);
 const b2=button(655,462,180,52,'All scenes','#e8c39a','#5b3a24',20);b2.fn=()=>G.screen='menu';
}
function drawMenu(now){
 ctx.fillStyle=grad(ctx,0,0,0,H,[[0,'#fff3d6'],[.55,'#ffe3c2'],[1,'#f7cfa0']]);ctx.fillRect(0,0,W,H);
 stipple(ctx,123,0,0,W,H,180,'rgba(200,130,60,.10)',2.2);
 lantern(ctx,120,96,1.25);lantern(ctx,1160,96,1.25,'#ffd166','#2a9d8f');
 text(ctx,'Twin Lanterns',640,78,62,'#7c2d12');
 text(ctx,'S P O T   T H E   D I F F E R E N C E',640,122,20,'#b5502f','center',800,'Verdana');
 text(ctx,'Two near-identical storybook pictures hide 8 differences. Click either picture to mark one!',640,152,18,'#8a5a2b','center',600,'Verdana');
 // difficulty pills
 Object.keys(DIFFS).forEach((d,i)=>{
   const x=392+i*176,b=button(x,176,164,42,d,difficulty===d?'#e4572e':'#fffaf0',difficulty===d?'#fff':'#7c2d12',18);
   b.fn=()=>{difficulty=d;sfx.click();};
 });
 text(ctx,DIFFS[difficulty].label+'  ·  wrong click −10s',640,238,15,'#a9713f','center',600,'Verdana');
 // scene cards 3x2
 SCENES.forEach((s,i)=>{
   const col=i%3,row=Math.floor(i/3),x=64+col*400,y=262+row*238,w=368,h=218;
   ctx.save();ctx.shadowColor='rgba(90,45,10,.32)';ctx.shadowBlur=16;ctx.shadowOffsetY=6;ctx.fillStyle='#fffaf0';rr(ctx,x,y,w,h,20);ctx.fill();ctx.restore();
   ctx.save();rr(ctx,x+10,y+10,w-20,138,14);ctx.clip();ctx.drawImage(rendered[i][0],0,180,PW*2,476,x+10,y+10,w-20,138);ctx.restore();
   ctx.fillStyle=s.accent;rr(ctx,x+10,y+118,86,24,12);ctx.fill();text(ctx,'8 to find',x+53,y+131,13,'#fff','center',800,'Verdana');
   text(ctx,(i+1)+'. '+s.name,x+18,y+170,22,'#5b3a24','left');
   text(ctx,s.sub,x+18,y+196,14,'#a9713f','left',600,'Verdana');
   for(let k=0;k<3;k++)starShape(x+292+k*30,y+176,13,k<(stars[i]||0)?'#ffd166':'#e8ddc8');
   buttons.push({x,y,w,h,label:s.name,fn:()=>{sfx.click();startScene(i);}});
 });
 text(ctx,'Hover for a magnifier · H for a hint · Arrow keys + Enter also play · Progress is saved on this device',640,766,16,'#8a5a2b','center',600,'Verdana');
}

// ---------- loop ----------
function frame(now){
 const dt=Math.min(.05,(now-G.lastTick)/1000);G.lastTick=now;
 if(G.screen==='play'&&!G.paused&&!shot){
   G.elapsed+=dt;
   if(DIFFS[difficulty].time){G.timeLeft-=dt;if(G.timeLeft<=0){G.timeLeft=0;G.msg='Time up! Keep looking — no score bonus.';G.msgT=3;}}
 }
 if(G.msgT>0&&!shot)G.msgT-=dt;
 buttons=[];
 ctx.setTransform(DPR,0,0,DPR,0,0);
 ctx.fillStyle='#f7cfa0';ctx.fillRect(0,0,innerWidth,innerHeight);
 ctx.translate(viewX,viewY);ctx.scale(viewScale,viewScale);
 if(G.screen==='menu')drawMenu(now);else drawPlay(now);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- input ----------
function toGame(e){const r=cv.getBoundingClientRect();return{x:((e.clientX-r.left)-viewX)/viewScale,y:((e.clientY-r.top)-viewY)/viewScale};}
function panelAt(p){
 if(p.y>=PANEL_Y&&p.y<=PANEL_Y+PH){
   if(p.x>=LEFT_X&&p.x<=LEFT_X+PW)return{panel:0,sx:p.x-LEFT_X,sy:p.y-PANEL_Y};
   if(p.x>=RIGHT_X&&p.x<=RIGHT_X+PW)return{panel:1,sx:p.x-RIGHT_X,sy:p.y-PANEL_Y};
 }
 return null;
}
cv.addEventListener('pointermove',e=>{
 const p=toGame(e),hit=panelAt(p);
 G.mouse=hit?{x:p.x,y:p.y,panel:hit.panel,sx:hit.sx,sy:hit.sy}:{x:p.x,y:p.y,panel:-1,sx:0,sy:0};
 cv.style.cursor=hit?'none':'pointer';
});
cv.addEventListener('pointerdown',e=>{
 const p=toGame(e);
 // buttons first (topmost last drawn)
 for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];
   if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){
     if(b.fn){b.fn();return;}
     if(b.label.startsWith('💡')){useHint();return;}
     if(b.label==='❚❚'||b.label==='▶'){G.paused=!G.paused;return;}
   }}
 const hit=panelAt(p);
 if(hit&&(G.screen==='play')){G.cross.active=false;markAt(hit.panel,hit.sx,hit.sy);}
});
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&(G.screen==='play'))G.paused=!G.paused;
 else if((e.key==='h'||e.key==='H'))useHint();
 else if(e.key.startsWith('Arrow')){
   e.preventDefault();G.cross.active=true;
   const step=e.shiftKey?36:16;
   if(e.key==='ArrowLeft'){G.cross.x-=step;if(G.cross.x<0){if(G.cross.panel===1){G.cross.panel=0;G.cross.x=PW-10;}else G.cross.x=0;}}
   if(e.key==='ArrowRight'){G.cross.x+=step;if(G.cross.x>PW){if(G.cross.panel===0){G.cross.panel=1;G.cross.x=10;}else G.cross.x=PW;}}
   if(e.key==='ArrowUp')G.cross.y=Math.max(0,G.cross.y-step);
   if(e.key==='ArrowDown')G.cross.y=Math.min(PH,G.cross.y+step);
 }
 else if(e.key==='Enter'&&G.cross.active)markAt(G.cross.panel,G.cross.x,G.cross.y);
 else if(e.key==='m'||e.key==='M')G.screen='menu';
});
// expose for automated playtests
window.__twin={G,SCENES,startScene,markAt,remaining};
