import {makeObj} from './renderer.js';
import {rooms} from './data.js';
// DISPLAY_HEIGHT is a visualization proportion, not a surveyed ceiling height.
// Openings below are illustrative symbols drawn relative to the visible plan; no actual sizes asserted.
const DISPLAY_HEIGHT=8.5;
const PI=Math.PI;
class Builder{
 constructor(){this.objects=[];this.ox=0;this.oz=0;this.room=null;this.wall=null;this.rotate=null}
 roomAt(r,individual){this.room=r;this.ox=individual?0:r.x;this.oz=individual?0:r.z;this.wall=null}
 add(m,x,y,z,w,h,d,angle=0,shape='box',extra={}){
  if(Math.min(w,h,d)<=0)return;
  if(this.rotate){let [cx,cz,a]=this.rotate,dx=x-cx,dz=z-cz;x=cx+dx*Math.cos(a)+dz*Math.sin(a);z=cz-dx*Math.sin(a)+dz*Math.cos(a);angle+=a;}
  this.objects.push(makeObj(shape,m,[x+this.ox,y,z+this.oz],[w,h,d],angle,{...(this.wall?{wall:this.wall,center:[this.ox+this.room.w/2,this.oz+this.room.d/2]}:{}),...extra}));
 }
 box(m,x,y,z,w,h,d,a=0){this.add(m,x,y,z,w,h,d,a)}
 soft(m,x,y,z,w,h,d,a=0){this.add(m,x,y,z,w,h,d,a,'round')}
 cyl(m,x,y,z,w,h,d=w,a=0){this.add(m,x,y,z,w,h,d,a,'cylinder')}
 ball(m,x,y,z,w,h,d=w){this.add(m,x,y,z,w,h,d,0,'sphere')}
 surface(m,x,z,w,d,y=.07){this.box(m,x,y,z,w,.12,d)}
 blockWall(side,material='ivory',window=false){
  let r=this.room,W=r.w,D=r.d,H=DISPLAY_HEIGHT,th=.16,axis=side==='left'||side==='right';
  this.wall=side==='left'?[-1,0]:side==='right'?[1,0]:side==='back'?[0,-1]:[0,1];
  let L=axis?D:W,at=side==='left'?0:side==='right'?W:side==='back'?0:D;
  const seg=(mat,u,y,len,h,depth=th)=>axis?this.box(mat,at,y,u,depth,h,len):this.box(mat,u,y,at,len,h,depth);
  // Aperture extents are illustrative from drawing orientation, not measured openings.
  if(window){let span=L*.46,offset=L*.50,base=2.2,top=7.05;
    if(window==='balcony')base=.12;
    seg(material,(offset-span/2)/2,H/2,offset-span/2,H);
    let right=L-(offset+span/2);seg(material,L-right/2,H/2,right,H);
    seg(material,offset,base/2,span,base);seg(material,offset,(H+top)/2,span,H-top);
    // Recessed glazing: avoid opaque glass; tinted frame and pale sky plane.
    seg('glass',offset,(base+top)/2,span-.10,top-base-.10,.045);
    seg('white',offset,base,span,.10,.20);seg('white',offset,top,span,.10,.20);seg('white',offset,(base+top)/2,.08,top-base,.18);
    for(let n of [-1,1])seg('white',offset+n*span/2,(base+top)/2,.09,top-base,.18);
    if(this.room.kind!=='bath'&&this.room.kind!=='kitchen'){for(let n of [-1,1])for(let j=0;j<4;j++){let u=offset+n*(span*.49+.10+ j*.09);seg('linen',u,(base+top)/2,.10,top-base+.10,.24)}}
  }else if(side==='front'){
    // Leave an unmeasured open access edge, rather than asserting a real door width.
    let span=L*.30,offset=L*.76,left=offset-span/2,right=L-offset-span/2;
    seg(material,left/2,H/2,left,H);seg(material,L-right/2,H/2,right,H);seg(material,offset,H-.65,span,1.3);
  }else seg(material,L/2,H/2,L,H);
  seg('white',L/2,.13,L,.25,.25);
  this.wall=null;
 }
 plant(x,z,s=1){this.cyl('stone',x,.37*s,z,.68*s,.74*s);this.cyl('soil',x,.75*s,z,.55*s,.06*s);this.cyl('walnut',x,1.3*s,z,.10*s,1.4*s);for(let i=0;i<7;i++){let a=i*2.39;this.ball(i%2?'green':'leaf',x+Math.cos(a)*.39*s,(1.75+.17*(i%3))*s,z+Math.sin(a)*.39*s,.7*s,.4*s,.43*s)}}
 table(x,z,w,d,h=2.45,m='walnut',round=false){this.add(m,x,h-.08,z,w,.16,d,0,round?'round':'box');for(let dx of [-1,1])for(let dz of [-1,1])this.box(m,x+dx*(w/2-.16),h/2-.08,z+dz*(d/2-.16),.14,h-.16,.14)}
 chair(x,z,a=0){let f=(dx,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a)];let p=f(0,0);this.soft('fabric',p[0],1.55,p[1],1.55,.21,1.46,a);p=f(0,.65);this.soft('fabric',p[0],2.26,p[1],1.55,1.30,.23,a);for(let i of [-1,1])for(let j of [-1,1]){p=f(i*.62,j*.60);this.box('walnut',p[0],.72,p[1],.11,1.44,.11,a)}}
 sofa(x,z,w=6.5,d=2.83,a=0){let f=(dx,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a)];let part=(m,dx,y,dz,W,H,D)=>{let p=f(dx,dz);this.soft(m,p[0],y,p[1],W,H,D,a)};part('fabric',0,.64,0,w,.72,d);part('fabric',0,1.48,d/2-.26,w,1.52,.53);for(let n of [-1,1])part('fabric',n*(w/2-.26),1.10,0,.52,.81,d);let count=w>5?3:1;for(let i=0;i<count;i++){let u=(i-(count-1)/2)*(w-.95)/count;part('linen',u,1.1,-.20,(w-.98)/count-.035,.30,d-.79);part('linen',u,1.74,d/2-.62,(w-.98)/count-.045,.85,.37)}for(let i of [-1,1])part('sage',i*(w/2-.85),1.65,.29,.75,.60,.22);for(let i of [-1,1])for(let j of [-1,1]){let p=f(i*(w/2-.30),j*(d/2-.27));this.cyl('walnut',p[0],.14,p[1],.15,.28)}}
 cabinet(x,z,w,d,h,material='walnut',face='front',doors=3){
  this.box(material,x,h/2,z,w,h,d);const az=face==='front'?0:PI/2;
  if(face==='front'){for(let i=0;i<doors;i++){let p=x-w/2+(i+.5)*w/doors;this.box(material,p,h/2,z+d/2+.025,w/doors-.045,h-.12,.06);this.box('brass',p+(w/doors*.34),h*.58,z+d/2+.09,.035,.42,.05)}}
  else{for(let i=0;i<doors;i++){let p=z-d/2+(i+.5)*d/doors;let sx=face==='right'?1:-1;this.box(material,x+sx*(w/2+.025),h/2,p,.06,h-.12,d/doors-.045);this.box('brass',x+sx*(w/2+.09),h*.58,p+d/doors*.34,.05,.42,.035)}}
 }
 bed(x,z,mw,md,accent='sage',master=false){const w=mw+.24,d=md+.26;this.soft('walnut',x,.52,z,w,.75,d);this.soft('linen',x,1.02,z,mw,.40,md);this.soft('fabric',x,2.0,z-d/2+.08,w+.17,3.28,.23);this.soft(accent,x,1.26,z+md*.17,mw+.01,.13,md*.57);this.soft('linen',x,1.29,z+.5,mw-.09,.12,.53);let count=mw>4?2:1;for(let i=0;i<count;i++){let p=x+(i-(count-1)/2)*(mw*.49);this.soft('white',p,1.36,z-md/2+.65,mw/count-.24,.22,1.02);this.soft(accent,p,1.48,z-md/2+1.23,.92,.31,.58)}}
 nightstand(x,z){this.box('walnut',x,.87,z,1.5,1.55,1.33);this.box('brass',x,1.05,z+.69,.34,.04,.06);this.cyl('brass',x,1.77,z,.14,.28);this.cyl('warm',x,2.14,z,.72,.48,.72)}
 desk(x,z,w=4,d=1.83){this.table(x,z,w,d,2.5,'walnut');this.box('greige',x+w*.35,1.24,z-d*.16,w*.28,2.22,d*.70);this.box('brass',x+w*.35,1.94,z+d*.20,.32,.05,.08);this.chair(x,z+d/2+.74,0);this.box('darkcloth',x-.48,2.61,z+.02,1.0,.06,.65);this.box('paper',x-.48,2.65,z+.02,.9,.04,.55);this.cyl('brass',x+w*.34,2.84,z-d*.18,.09,.65);this.cyl('warm',x+w*.34,3.20,z-d*.18,.43,.18,.43)}
 bookshelf(x,z,w=2.5,d=.80,h=5.8,base=0){this.box('walnut',x,base+h/2,z,w,h,d*.24);for(let i of [-1,1])this.box('walnut',x+i*(w/2-.055),base+h/2,z,.11,h,d);for(let j=0;j<5;j++){let y=base+.13+j*(h-.16)/4;this.box('walnut',x,y,z,w,.10,d);if(j<4)for(let k=0;k<4;k++){const bw=.15+(k%3)*.055,bh=.42+(k%2)*.24;this.box(['book1','book2','book3'][k%3],x-w/2+.25+k*.21,y+.08+bh/2,z+.08,bw,bh,d*.62)}}}
 build(r,overview){this.roomAt(r,!overview);let W=r.w,D=r.d,cx=W/2,cz=D/2,wet=r.kind==='bath'||r.kind==='kitchen',out=r.kind==='veranda'||r.kind==='service';
  this.surface(wet||out?'tile':'stone',cx,cz,W,D);this.box('ivory',cx,-.12,cz,W,.22,D);
  if(out){for(let i=0;i<=4;i++)this.box('metal',i*W/4,1.62,D-.08,.07,3.24,.07);this.box('metal',cx,3.24,D-.08,W,.11,.10);this.box('metal',cx,1.45,D-.08,W,.06,.06);if(r.kind==='veranda'){this.plant(W-.65,D*.56,.75);if(W>7){this.sofa(1.40,D*.55,2.35,1.7,PI/2);this.cyl('stone',3.1,D*.0+.78,D*.57,.82,1.56)}}return}
  // In overview, walls are still independent room cutaways with schematic placement.
  if(overview){
   // Low diagrammatic partitions keep the whole-apartment module view readable.
   this.wall=[0,-1];this.box('ivory',cx,.37,.06,W,.68,.13);this.wall=[-1,0];this.box('ivory',.06,.37,cz,.13,.68,D);
   this.wall=[1,0];this.box('ivory',W-.06,.37,cz,.13,.68,D);this.wall=[0,1];
   this.box('ivory',W*.25,.37,D-.06,W*.50,.68,.13);this.wall=null;
  }else{
   this.blockWall('back',r.kind==='master'||r.kind==='guest'?'greige':'ivory');
   this.blockWall('left','ivory',r.window==='left');
   this.blockWall('right','ivory',r.window==='right');
   this.blockWall('front','ivory',r.balcony?'balcony':false);
  }
  if(r.kind==='living'){
   // Sofa along back, feature wall on left; orient sofa towards opposite side.
   this.sofa(W*.48,1.67,6.5,2.83,PI);this.sofa(1.72,D*.59,2.25,2.33,-PI/2);
   this.surface('rug',W*.50,D*.56,6.4,4.9,.13);this.soft('walnut',W*.51,D*.0+1.20,D*.57,3.15,.20,2.0);this.box('walnut',W*.51,.52,D*.57,1.36,1.12,1.16);this.cyl('stone',W*.50,1.38,D*.57,.65,.06);
   this.box('walnut',W*.50,1.18,D-.74,6,.98,1.33);
   // Freestanding low panel for TV, independent of unverified wall fixtures.
   this.box('walnut',W*.50,3.1,D-.12,6.9,4.0,.14);this.box('black',W*.50,3.35,D-.23,4.7,2.68,.11);
   this.plant(W-.78,.74,.95);
  }else if(r.kind==='dining'){
   this.surface('rug',cx,cz,Math.min(7.8,W-.5),7.0,.13);let tw=2.83,td=5.33;this.table(cx,cz,tw,td,2.5,'walnut',true);
   for(let j=-1;j<=1;j++){this.chair(cx-2.0,cz+j*1.75,-PI/2);this.chair(cx+2.0,cz+j*1.75,PI/2)}
   this.cabinet(W-.65,1.95,1.16,3.50,4.6,'walnut','left',3);this.box('marble',W-.65,4.64,1.95,1.22,.08,3.55);
   this.cyl('brass',cx,5.8,cz,.12,1.28);this.cyl('warm',cx,5.02,cz,1.30,.28);this.plant(.66,.62,.9);this.ball('stone',cx,2.68,cz,.45,.34);
  }else if(['master','guest','child'].includes(r.kind)){
   let child=r.kind==='child',mw=child?3.5:r.kind==='master'?5:4.5,md=child?6.5:r.kind==='master'?6.6667:6.25;
   let bx=child?Math.min(W*.33,3.0):W*.43,bz=md/2+.23;this.surface('rug',bx,Math.min(D-.9,bz+.6),Math.min(mw+2,W-.5),Math.min(md+1.6,D-.4),.13);
   this.bed(bx,bz,mw,md,child?'sage':'darkcloth',r.kind==='master');
   if(!child&&bx-mw/2>1.4)this.nightstand(bx-mw/2-.87,.85);if(!child&&bx+mw/2+1.7<W)this.nightstand(bx+mw/2+.86,.85);
   let ward=r.kind==='master'?6:r.kind==='guest'?4:r.id==='child2'?4.5:4;
   if(child){this.cabinet(W-1.08,ward/2+.30,2.0,ward,7.15,'walnut','left',Math.round(ward/1.6));let deskW=r.id==='child2'?4:3.5;let shelfW=r.id==='child2'?2.5:2;
       // Inward desk parallel to the back wall at foot of the bed; independent proposed placement.
       let dx=r.id==='child2'?1.03:W-1.03,dz=D-deskW/2-.42;this.rotate=[dx,dz,r.id==='child2'?PI/2:-PI/2];this.desk(dx,dz,deskW,r.id==='child2'?1.83:1.67);this.bookshelf(dx,dz-.52,shelfW,.75,3.15,3.72);this.rotate=null;
   }else{this.cabinet(W-1.08,D-ward/2-.35,2.0,ward,7.15,'walnut','left',Math.round(ward/1.7));
      if(r.kind==='master'&&W>13)this.desk(W-3.0,1.05,2.83,1.50);
   }
   this.box('walnut',bx,4.55,.10,Math.min(mw+1,W-.5),1.3,.10);this.box('paper',bx,4.55,.18,Math.min(mw+.7,W-.8),1.0,.08);
  }else if(r.kind==='kitchen'){
   const dep=2.0,h=2.9;let len=W-.20;this.cabinet(cx,dep/2,len,dep,h,'walnut','front',5);this.box('marble',cx,h+.07,dep/2,len,.15,dep+.10);
   let sideLen=D-dep-.20;this.cabinet(W-dep/2,dep+sideLen/2,dep,sideLen,h,'walnut','left',3);this.box('marble',W-dep/2,h+.07,dep+sideLen/2,dep+.10,.15,sideLen);
   for(let i=0;i<3;i++){let x=(i+.5)*W/3;this.box('greige',x,6.4,.58,W/3-.08,2.40,1.1);this.box('brass',x,5.40,1.18,.48,.06,.06)}
   this.box('warm',cx,5.15,.85,W-.23,.04,.08);this.box('metal',W*.31,3.01,1.05,1.45,.06,1.0);this.box('black',W*.72,3.01,1.05,1.80,.07,1.15);for(let a of [-1,1])for(let z of [-1,1])this.cyl('metal',W*.72+a*.39,3.07,1.05+z*.30,.24,.06);
   this.cyl('metal',W*.31,3.25,.63,.075,.48);this.box('metal',W*.31,3.47,.88,.09,.09,.56);
   this.box('metal',1.1,2.9,D-1.15,1.82,5.80,2.1);this.box('black',1.92,3.45,D-1.15,.07,.75,.06);
  }else if(r.kind==='prayer'){
   this.surface('mat',cx,D*.54,Math.min(W-.9,2.7),Math.min(D-.7,4.3),.15);this.surface('edge',cx,D*.54,Math.min(W-.75,2.84),Math.min(D-.55,4.45),.11);
   // Arch motif as segmented timber: decorative geometry only, Qibla not established.
   let aw=Math.min(W-.55,3.9),rad=aw/2,base=4.5;for(let k=0;k<24;k++){let a=k*PI/24,b=(k+1)*PI/24,x=cx+rad*Math.cos((a+b)/2),y=base+rad*Math.sin((a+b)/2);this.ball('walnut',x,y,.15,.30,.30,.24);this.ball('warm',x+(cx-x)*.06,y-.11,.23,.16,.16,.08)}
   for(let n of [-1,1])this.box('walnut',cx+n*rad,base/2,.14,.15,base,.20);
   this.box('walnut',cx,7.4,.40,1.25,.12,.58);this.box('book1',cx,7.55,.43,.62,.15,.38);
  }else if(r.kind==='bath'){
    let wide=W>D;const vx=wide?W*.24:W*.29,vz=.72;this.box('walnut',vx,.97,vz,wide?2:1.5,1.60,1.26);this.box('marble',vx,1.83,vz,wide?2:1.5,.12,1.30);this.soft('white',vx,1.98,vz,1.02,.17,.78);this.box('glass',vx,3.25,.11,wide?1.9:1.4,1.85,.09);this.cyl('metal',vx,2.13,.32,.075,.51);
    let tx=wide?W*.53:W*.62,tz=wide?1.15:D*.46;this.soft('white',tx,.83,tz,1.4,1.45,1.85);this.soft('white',tx,1.60,tz,1.45,.12,1.85);this.box('white',tx,1.67,tz-.72,1.36,1.47,.38);
    let sx=wide?W*.84:W*.50,sz=wide?D*.52:D*.77;this.surface('tile',sx,sz,wide?W*.26:W-.35,wide?D-.20:D*.36,.18);this.cyl('metal',wide?W-.24:W-.18,3.15,sz,.08,5.5);this.cyl('metal',wide?W-.40:W-.42,5.8,sz,.75,.08);
  }
 }
}
export function sceneFor(room){let b=new Builder();if(room){b.build(room,false);let bounds=[0,0,room.w,room.d];b.ox=0;b.oz=0;b.add('ground',room.w/2,-.38,room.d/2,room.w+7,.25,room.d+7,0,'box',{noShadow:true});return {objects:b.objects,bounds,room:true}}
 for(const r of rooms)b.build(r,true);b.ox=0;b.oz=0;b.add('ground',15.85,-.38,22.3,38.7,.25,50.5,0,'box',{noShadow:true});return {objects:b.objects,bounds:[0,0,31.7,44.6],room:false}
}
