import * as THREE from './three.module.min.js';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
// Héroes 3D por código, copiando las hojas de Rompetorres: toon de 3 tonos + contorno negro
const PX=320,OT=.022;
const R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.setSize(PX,PX);R.setClearColor(0,0);
const scene=new THREE.Scene();
const HF=1.12,cam=new THREE.OrthographicCamera(-HF,HF,HF,-HF,.1,50);
const EL=38*Math.PI/180,CAMY=.82;cam.position.set(0,CAMY+10*Math.sin(EL),10*Math.cos(EL));cam.lookAt(0,CAMY,0);
const amb=new THREE.AmbientLight(0xffffff,.62);scene.add(amb);
const sun=new THREE.DirectionalLight(0xffffff,2.0);sun.position.set(-4,7,6);scene.add(sun);
const rim=new THREE.DirectionalLight(0xbfd8ff,.9);rim.position.set(5,3,-4);scene.add(rim);
const grad=new THREE.DataTexture(new Uint8Array([70,150,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const mats={};function M(c,ds){const k=c+(ds?'d':'');return mats[k]||(mats[k]=new THREE.MeshToonMaterial({color:c,gradientMap:grad,side:ds?THREE.DoubleSide:THREE.FrontSide}))}
const OUTM=new THREE.MeshBasicMaterial({color:0x101218,side:THREE.BackSide});
const gm={};const G=c=>gm[c]||(gm[c]=new THREE.MeshBasicMaterial({color:c}));
function add(p,geo,ogeo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(ogeo)m.add(new THREE.Mesh(ogeo,OUTM));p.add(m);return m}
const mat=(c,gl)=>gl?G(c):M(c);
const box=(p,w,h,d,c,x,y,z,gl)=>add(p,new THREE.BoxGeometry(w,h,d),gl?null:new THREE.BoxGeometry(w+OT*2,h+OT*2,d+OT*2),mat(c,gl),x,y,z);
const cap=(p,r,l,c,x,y,z)=>add(p,new THREE.CapsuleGeometry(r,l,6,14),new THREE.CapsuleGeometry(r+OT,l,6,14),M(c),x,y,z);
const sph=(p,r,c,x,y,z,gl)=>add(p,new THREE.SphereGeometry(r,24,16),gl?null:new THREE.SphereGeometry(r+OT,24,16),mat(c,gl),x,y,z);
const cyl=(p,r1,r2,l,c,x,y,z,gl)=>add(p,new THREE.CylinderGeometry(r1,r2,l,16),gl?null:new THREE.CylinderGeometry(r1+OT,r2+OT,l+OT*2,16),mat(c,gl),x,y,z);
const cone=(p,r,l,c,x,y,z,gl)=>add(p,new THREE.ConeGeometry(r,l,14),gl?null:new THREE.ConeGeometry(r+OT,l+OT*2.5,14),mat(c,gl),x,y,z);
function shell(p,r,c,ps,pl,ts,tl,x,y,z){const g=new THREE.SphereGeometry(r,28,18,ps,pl,ts,tl),o=new THREE.SphereGeometry(r+OT,28,18,ps,pl,ts,tl);return add(p,g,o,M(c,true),x,y,z)}
function blade(p,c,len,w){const sh=new THREE.Shape();sh.moveTo(0,-w/2);sh.lineTo(len*.85,-w/2);sh.lineTo(len,0);sh.lineTo(len*.85,w/2);sh.lineTo(0,w/2);
 const g=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});g.translate(0,0,-.015);const m=new THREE.Mesh(g,G(c));p.add(m);
 const e=new THREE.Mesh(g,OUTM);e.scale.set(1.04,1.25,2.2);m.add(e);return m}
function arc(p,r,tube,ang,c,glow){const g=new THREE.TorusGeometry(r,tube,8,24,ang);const m=new THREE.Mesh(g,glow?G(c):M(c));p.add(m);m.add(new THREE.Mesh(new THREE.TorusGeometry(r,tube+OT,8,24,ang),OUTM));return m}
// miembro de A a B
function limb(p,a,b,r,c){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new THREE.Group();g.position.copy(A);
 g.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d.normalize());p.add(g);cap(g,r,Math.max(.01,L-r*1.2),c,0,-L/2,0);return g}

function base(){const root=new THREE.Group(),lower=new THREE.Group(),upper=new THREE.Group();root.add(lower,upper);scene.add(root);root.visible=false;return{root,lower,upper,legs:[]}}
function legPair(H,hy,gap,thR,thL,shinC,thC,bootF,kneeF){for(const s of[-1,1]){const hip=new THREE.Group();hip.position.set(s*gap,hy,0);H.lower.add(hip);
 cap(hip,thR,thL,thC,0,-thL/2-.02,0);const knee=new THREE.Group();knee.position.y=-thL-.05;hip.add(knee);shinC(knee);if(kneeF)kneeF(knee);bootF(knee,s);H.legs.push({hip,knee,s})}}

// ===== SOLDADO DE ASALTO (blanco y azul, cara visible, rifle de plasma) =====
const W1=0xdfe6ef,W2=0xaebccd,BL=0x2f6fe0,DK=0x3a3f4a,SK=0xf0b98e,CY=0x5fe8ff;
const SOL=base();
legPair(SOL,.5,.13,.085,.12,k=>{cyl(k,.1,.09,.2,W1,0,-.12,0)},DK,(k,s)=>{box(k,.17,.12,.26,W1,0,-.28,.04);box(k,.18,.04,.27,DK,0,-.34,.04)},k=>{sph(k,.07,W2,0,.0,.07).scale.set(1,1,.6)});
{const u=SOL.upper;u.position.y=.5;
 box(u,.36,.12,.26,DK,0,.04,0);box(u,.08,.07,.03,BL,0,.04,.14);
 box(u,.42,.34,.3,W1,0,.26,0);box(u,.26,.24,.04,BL,0,.27,.15);box(u,.3,.26,.06,BL,0,.27,-.16);
 for(const s of[-1,1]){const pd=sph(u,.12,W1,s*.25,.4,0);pd.scale.set(1,.75,1);box(u,.04,.05,.18,BL,s*.3,.43,0)}
 const sc=new THREE.Mesh(new THREE.TorusGeometry(.13,.05,8,18),M(BL));sc.rotation.x=Math.PI/2;sc.position.y=.46;u.add(sc);sc.add(new THREE.Mesh(new THREE.TorusGeometry(.13,.05+OT,8,18),OUTM));
 const h=new THREE.Group();h.position.y=.72;u.add(h);SOL.head=h;
 sph(h,.24,SK,0,-.02,.02);
 shell(h,.31,W1,Math.PI/2+1.05,Math.PI*2-2.1,0,2.05,0,.02,0);
 shell(h,.312,BL,Math.PI/2-.16,.32,0,1.25,0,.02,0);
 box(h,.46,.05,.08,W2,0,.14,.2);
 for(const s of[-1,1]){cyl(h,.09,.09,.06,BL,s*.31,0,0).rotation.z=Math.PI/2;sph(h,.035,CY,s*.345,0,0,true)}
 for(const s of[-1,1]){const e=sph(h,.042,0x1a1c22,s*.085,.02,.25,true);e.scale.set(.8,1.1,.5);sph(h,.014,0xffffff,s*.085+.012,.04,.27,true);const br=box(h,.09,.022,.02,0x4a2a18,s*.085,.085,.255,true);br.rotation.z=-s*.3}
 box(h,.07,.015,.02,0x8a4a30,0,-.1,.265);
 const gun=new THREE.Group();gun.position.set(.06,.22,.24);u.add(gun);SOL.gun=gun;
 box(gun,.1,.12,.5,W1,0,0,.1);box(gun,.105,.05,.32,BL,0,.04,.1);box(gun,.03,.03,.3,CY,.055,-.01,.1,true);
 box(gun,.07,.14,.07,DK,0,-.12,.02);box(gun,.08,.1,.16,W2,0,-.01,-.2);
 cyl(gun,.04,.04,.18,DK,0,0,.42).rotation.x=Math.PI/2;sph(gun,.045,CY,0,0,.52,true);
 SOL.fl=[sph(gun,.12,0xc8f8ff,0,0,.64,true),sph(gun,.06,0xffffff,0,0,.6,true)];SOL.fl[0].scale.set(1,1,1.8);
 limb(u,[-.25,.38,0],[-.02,.2,.28],.065,W1);limb(u,[.25,.38,0],[.1,.18,.06],.065,W1);sph(u,.06,DK,-.02,.18,.3);sph(u,.06,DK,.1,.15,.08);
}
// ===== CABALLERO MECÁNICO (naranja, morado, cresta, núcleo azul, espada de energía) =====
const OR=0xff8a1e,OR2=0xd8650c,PU=0x4a3a8a,DJ=0x4a4542,GL=0x47b8ff;
const KN=base();
legPair(KN,.5,.16,.09,.12,k=>{box(k,.19,.2,.2,OR,0,-.12,0)},DJ,(k,s)=>{box(k,.21,.13,.28,0x5a5450,0,-.29,.03)},k=>{box(k,.16,.08,.06,PU,0,-.03,.1)});
{const u=KN.upper;u.position.y=.5;
 for(let i=0;i<5;i++){const a=(i-2)*.5,p=box(u,.13,.22,.04,i%2?OR2:OR,Math.sin(a)*.24,-.04,Math.cos(a)*.18);p.rotation.y=a;p.rotation.x=.15}
 box(u,.38,.12,.28,DJ,0,.07,0);
 const t=box(u,.5,.36,.34,OR,0,.3,0);box(u,.3,.2,.04,PU,0,.27,.17);sph(u,.07,GL,0,.28,.2,true);cyl(u,.1,.1,.02,0x9ff4ff,0,.28,.18,true).rotation.x=Math.PI/2;
 for(const s of[-1,1]){box(u,.02,.18,.02,GL,s*.12,.22,.19,true)}
 box(u,.34,.26,.06,OR2,0,.28,-.18);box(u,.04,.18,.02,GL,0,.28,-.215,true);
 for(const s of[-1,1]){const sp=sph(u,.17,OR,s*.33,.45,0);sp.scale.set(1.05,.8,1.05);box(u,.05,.06,.2,GL,s*.42,.5,0,true);box(u,.12,.04,.04,PU,s*.33,.55,.12)}
 const h=new THREE.Group();h.position.y=.7;u.add(h);KN.head=h;
 sph(h,.2,OR,0,0,0).scale.set(1,1.05,1);box(h,.3,.14,.06,PU,0,-.02,.17);
 for(const s of[-1,1]){const e=box(h,.1,.03,.02,GL,s*.07,.01,.205,true);e.rotation.z=s*.35}
 const cr=box(h,.07,.26,.24,OR,0,.2,-.02);cr.rotation.x=-.2;box(h,.075,.08,.08,OR2,0,.33,.06);
 for(const s of[-1,1])cone(h,.05,.16,OR,s*.18,.1,0).rotation.z=-s*.9;
 limb(u,[-.33,.38,0],[-.38,.08,.06],.07,DJ);box(u,.13,.14,.13,OR,-.38,.13,.06);sph(u,.08,0x6a625e,-.38,.02,.08);
 const ar=new THREE.Group();ar.position.set(.33,.4,0);u.add(ar);KN.arm=ar;
 limb(ar,[0,0,0],[.05,-.28,.08],.07,DJ);box(ar,.13,.14,.13,OR,.05,-.22,.07);sph(ar,.08,0x6a625e,.05,-.33,.1);
 const sw=new THREE.Group();sw.position.set(.05,-.33,.1);ar.add(sw);cyl(sw,.025,.025,.14,0x3a3532,0,0,0);box(sw,.16,.04,.05,OR2,0,.07,0);
 const bl=blade(sw,0x7fd8ff,.62,.11);bl.rotation.z=Math.PI/2;bl.position.y=.08;sph(sw,.07,0xbff0ff,0,.4,0,true).scale.set(.5,3.2,.5);
}
// ===== GUERRERO QUITINA (morado, verde lima, cuchillas curvas brillantes) =====
const QP=0x5b2fa0,QP2=0x3e2075,QL=0xb4e02a,QD=0x3a3343,QG=0xc49a3a,QB=0x5fc0ff;
const QT=base();
legPair(QT,.5,.14,.08,.12,k=>{cyl(k,.08,.065,.2,QP,0,-.12,0)},QD,(k,s)=>{cone(k,.1,.2,QG,0,-.26,.02).rotation.x=Math.PI;box(k,.15,.05,.22,QD,0,-.35,.05)},k=>{cone(k,.05,.12,QL,0,0,.08).rotation.x=Math.PI/2});
{const u=QT.upper;u.position.y=.5;
 box(u,.32,.12,.24,QD,0,.05,0);
 const b=sph(u,.24,QP,0,.28,0);b.scale.set(1,1.05,.8);
 for(let i=0;i<3;i++){const p=sph(u,.1-i*.012,QL,0,.36-i*.09,.15);p.scale.set(1.25,.55,.45)}
 for(const s of[-1,1]){const wg=new THREE.Group();wg.position.set(s*.22,.46,-.04);wg.rotation.z=-s*.5;u.add(wg);
  const w=cone(wg,.1,.42,QP,s*.15,.05,0);w.rotation.z=-s*1.25;w.scale.set(1,1,.4);box(wg,.22,.03,.04,QB,s*.14,.05,.03,true).rotation.z=s*.32;
  cone(wg,.04,.14,0xd86ab0,s*.33,.12,0).rotation.z=-s*.6;sph(u,.11,QP2,s*.24,.42,0)}
 const h=new THREE.Group();h.position.y=.68;u.add(h);QT.head=h;
 sph(h,.17,QP,0,0,0).scale.set(1,1.1,1.05);
 const c=cone(h,.11,.36,QL,0,.25,-.02);c.scale.set(1,1,.55);
 for(const s of[-1,1]){const k=cone(h,.05,.2,QL,s*.12,.17,0);k.rotation.z=-s*.55;const e=box(h,.08,.035,.02,QB,s*.06,.0,.17,true);e.rotation.z=s*.45;
  const m=cone(h,.035,.12,QD,s*.06,-.13,.12);m.rotation.x=2.6}
 const claws=[];for(const s of[-1,1]){const ar=new THREE.Group();ar.position.set(s*.27,.38,0);u.add(ar);
  limb(ar,[0,0,0],[s*.05,-.26,.08],.06,QD);const fa=cone(ar,.07,.2,QL,s*.05,-.2,.08);fa.rotation.x=Math.PI;
  const cl=new THREE.Group();cl.position.set(s*.06,-.3,.1);ar.add(cl);const a=arc(cl,.26,.035,2.0,0xbfe8ff,true);a.rotation.set(0,s<0?Math.PI:0,-.3);a.position.set(-s*.02,.22,0);
  const a2=arc(cl,.26,.016,1.9,QB,true);a2.rotation.copy(a.rotation);a2.position.set(-s*.02,.22,.03);claws.push(ar)}
 QT.claws=claws;
}

const HE={soldado:SOL,caballero:KN,quitina:QT};
// ===== PRISMA (Voltempire · androide pistolera, hecha por código con detalle) =====
function rbox(p,w,h,d,c,x,y,z,bv=.03,gl){const sh=new THREE.Shape(),hw=w/2-bv,hh=h/2-bv;sh.moveTo(-hw,-hh);sh.lineTo(hw,-hh);sh.lineTo(hw,hh);sh.lineTo(-hw,hh);sh.closePath();
 const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,d-bv*2),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-bv*2)/2);g.computeVertexNormals();
 const m=new THREE.Mesh(g,gl?G(c):M(c));m.position.set(x,y,z);p.add(m);if(!gl){const o=new THREE.Mesh(g,OUTM);o.scale.set(1+OT*2/w,1+OT*2/h,1+OT*2/d);m.add(o)}return m}
function gem(p,r,c,x,y,z,sy=1.6){const g=new THREE.OctahedronGeometry(r,0);const m=new THREE.Mesh(g,G(c));m.scale.set(1,sy,1);m.position.set(x,y,z);p.add(m);const o=new THREE.Mesh(g,OUTM);o.scale.setScalar(1.18);m.add(o);
 const h=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));h.scale.set(.35,.5,.35);h.position.set(-r*.25,r*.3,r*.35);m.add(h);return m}
const PW=0xf3f5f8,PW2=0xc9d1dc,PO=0xff8a1e,PO2=0xd9650a,PG=0x3b4150,PG2=0x2a2e38,PC=0x5ff2ff,PF=0xe9eef5;
const PRI=base();
for(const s of[-1,1]){const hip=new THREE.Group();hip.position.set(s*.115,.5,0);PRI.lower.add(hip);
 cap(hip,.07,.12,PG,0,-.1,0);rbox(hip,.15,.1,.17,PW,0,-.06,.01,.03);rbox(hip,.155,.03,.175,PO,0,-.1,.01,.01);
 const knee=new THREE.Group();knee.position.y=-.2;hip.add(knee);
 sph(knee,.07,PO,0,0,.04).scale.set(1,1,.8);
 const sh=rbox(knee,.15,.2,.16,PW,0,-.13,.0,.04);sh.scale.set(1,1,1);rbox(knee,.035,.16,.02,PO,0,-.13,.085,.008);box(knee,.02,.07,.02,PC,s*.077,-.14,0,true);
 rbox(knee,.17,.1,.25,PW,0,-.27,.04,.04);rbox(knee,.175,.04,.26,PG2,0,-.31,.04,.015);rbox(knee,.12,.035,.06,PO,0,-.24,.15,.012);
 PRI.legs.push({hip,knee,s})}
{const u=PRI.upper;u.position.y=.5;
 rbox(u,.3,.11,.22,PG,0,.03,0,.03);for(const s of[-1,1]){const pl=rbox(u,.13,.12,.05,PO,s*.1,-.02,.1,.02);pl.rotation.z=s*.12}box(u,.07,.06,.03,PC,0,.03,.12,true);
 cyl(u,.12,.14,.1,PG2,0,.12,0);
 const ch=rbox(u,.4,.3,.28,PW,0,.31,0,.07);rbox(u,.3,.14,.29,PW2,0,.21,0,.05);
 rbox(u,.2,.17,.05,PO,0,.32,.135,.03);gem(u,.065,PC,0,.32,.17,1.3);arc(u,.085,.012,Math.PI*2,PO2,false).position.set(0,.32,.155);
 for(const s of[-1,1]){const ln=box(u,.09,.018,.02,PC,s*.13,.42,.14,true);ln.rotation.z=-s*.35}
 rbox(u,.2,.16,.07,PG,0,.31,-.16,.025);for(const s of[-1,1]){cyl(u,.04,.05,.1,PG2,s*.08,.2,-.22);sph(u,.035,PC,s*.08,.15,-.22,true)}
 cyl(u,.1,.12,.06,PO,0,.47,0);
 for(const s of[-1,1]){const pd=sph(u,.13,PW,s*.27,.42,0);pd.scale.set(1.05,.78,1.05);const tr=arc(u,.12,.016,Math.PI*2,PO,false);tr.rotation.x=Math.PI/2;tr.position.set(s*.27,.39,0);gem(u,.035,PC,s*.33,.5,0,2.2).rotation.z=-s*.5}
 const h=new THREE.Group();h.position.y=.72;u.add(h);PRI.head=h;
 const face=sph(h,.205,0x262d3d,0,-.025,.04);face.scale.set(.97,1.02,.95);
 shell(h,.245,PW,Math.PI/2+.92,Math.PI*2-1.84,0,2.05,0,.02,0);for(const s2 of[-1,1]){const ck=rbox(h,.05,.12,.12,PO,s2*.19,-.1,.1,.02);ck.rotation.y=s2*.5}
 shell(h,.248,PO,Math.PI*1.5-.13,.26,0,1.75,0,.02,0);
 {const vb=arc(h,.215,.016,2.3,PO,false);vb.rotation.set(-.25,0,Math.PI/2-1.15);vb.position.set(0,.08,.04);vb.rotation.order='YXZ';vb.rotation.y=0}
 for(const s of[-1,1]){const e=sph(h,.062,0x1d9fc0,s*.085,.0,.185,true);e.scale.set(1.3,.6,.5);e.rotation.z=s*.34;const e2=sph(h,.048,PC,s*.085,.003,.2,true);e2.scale.set(1.3,.52,.5);e2.rotation.z=s*.34;const e3=sph(h,.026,0xe8ffff,s*.085,.004,.215,true);e3.scale.set(1.3,.5,.5);e3.rotation.z=s*.34;
  const br=box(h,.11,.02,.02,PO,s*.085,.055,.2,true);br.rotation.z=s*.45}
 box(h,.07,.012,.012,PC,0,-.1,.2,true);for(const s of[-1,1])box(h,.012,.03,.012,PC,s*.035,-.09,.2,true);
 for(const s of[-1,1]){cyl(h,.07,.07,.07,PG,s*.23,0,0).rotation.z=Math.PI/2;sph(h,.03,PC,s*.27,0,0,true)}
 const cr=new THREE.Group();cr.position.set(0,.2,-.05);h.add(cr);
 const crys=[[0,.04,0,.05,2.4,-.2],[0,0,-.1,.05,2.6,-.7],[0,-.08,-.17,.045,2.6,-1.1],[0,-.2,-.2,.04,2.6,-1.4],[0,-.32,-.19,.033,2.4,-1.6]];
 crys.forEach(([x,y,z,r,sy,rx])=>{const g=gem(cr,r,PC,x,y,z,sy);g.rotation.x=rx});
 for(const s of[-1,1])gem(cr,.03,0x9ffaff,s*.06,-.02,-.06,2.2).rotation.set(-.8,0,s*.4);
 limb(u,[-.27,.38,0],[-.33,.14,.05],.055,PG);rbox(u,.11,.15,.11,PW,-.335,.15,.05,.03);rbox(u,.115,.03,.115,PO,-.335,.21,.05,.01);sph(u,.055,PG2,-.335,.05,.06);
 const ar=new THREE.Group();ar.position.set(.27,.4,0);u.add(ar);PRI.arm=ar;
 limb(ar,[0,0,0],[.04,-.24,.06],.055,PG);rbox(ar,.11,.14,.11,PW,.04,-.2,.06,.03);rbox(ar,.115,.03,.115,PO,.04,-.15,.06,.01);sph(ar,.055,PG2,.04,-.29,.08);
 const gun=new THREE.Group();gun.position.set(.04,-.3,.1);ar.add(gun);PRI.gun=gun;
 rbox(gun,.09,.11,.36,PW,0,0,.12,.03);rbox(gun,.095,.04,.22,PO,0,.045,.1,.012);box(gun,.02,.02,.26,PC,.05,-.01,.12,true);
 rbox(gun,.06,.12,.06,PG,0,-.1,.01,.015);rbox(gun,.07,.07,.12,PG2,0,.0,-.1,.02);
 cyl(gun,.035,.045,.08,PG,0,0,.33).rotation.x=Math.PI/2;const pr=gem(gun,.055,PC,0,0,.4,1.5);pr.rotation.x=Math.PI/2;
 PRI.fl=[sph(gun,.1,0xc8f8ff,0,0,.5,true),sph(gun,.05,0xffffff,0,0,.47,true)];PRI.fl[0].scale.set(1,1,2)}
HE.prisma=PRI;

// ---- auto-rig por código para modelos sin esqueleto ----
const sst=(a,b,x)=>{let t=(x-a)/(b-a);t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function segD(p,a,b){const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq()));return p.distanceTo(a.clone().addScaledVector(ab,t))}
const RIGS={veneno:{pel:[0,.34,0],chest:[0,.55,0],head:[0,.76,0],hipL:[-.11,.3,0],kneeL:[-.11,.15,0],footL:[-.11,.03,.02],hipR:[.11,.3,0],kneeR:[.11,.15,0],footR:[.11,.03,.02],shL:[-.32,.62,0],shR:[.32,.62,0],arm:.3,lo:.04,lg:.3,cb:.55,hd:.72,ah:.68,la:.215,lz:-1,aa:-.9,aimArm:'armR'},prisma:{pel:[0,.36,0],chest:[0,.55,0],head:[0,.74,0],hipL:[-.1,.33,0],kneeL:[-.1,.17,0],footL:[-.1,.03,.02],hipR:[.1,.33,0],kneeR:[.1,.17,0],footR:[.1,.03,.02],shL:[-.25,.62,0],shR:[.25,.62,0],arm:.22,lo:.07,lg:.33,cb:.55,hd:.72,ah:.7,la:.19,lz:-1,aa:-.75,aimArm:'armL'},antorcha:{pel:[0,.36,0],chest:[0,.52,0],head:[0,.74,0],hipL:[-.11,.32,0],kneeL:[-.12,.16,0],footL:[-.12,.03,.02],hipR:[.11,.32,0],kneeR:[.12,.16,0],footR:[.12,.03,.02],shL:[-.24,.6,0],shR:[.24,.6,0],arm:.23,lo:.12,lg:.31,cb:.52,hd:.7,ah:.7,la:.19,lz:-1,ly2:.58,aimArm:'both'},quitina:{pel:[0,.35,0],chest:[0,.52,0],head:[0,.74,0],hipL:[-.09,.32,0],kneeL:[-.09,.17,0],footL:[-.09,.03,.02],hipR:[.09,.32,0],kneeR:[.09,.17,0],footR:[.09,.03,.02],shL:[-.24,.65,0],shR:[.24,.65,0],arm:.2,lo:.04,lg:.32,cb:.55,hd:.72,ah:.74,la:.18,lz:-1},boom:{pel:[0,.35,0],chest:[0,.55,0],head:[0,.74,0],hipL:[-.1,.31,0],kneeL:[-.1,.15,0],footL:[-.1,.03,.02],hipR:[.1,.31,0],kneeR:[.1,.15,0],footR:[.1,.03,.02],shL:[-.25,.62,0],shR:[.25,.62,0],arm:.22,lo:.06,lg:.31,cb:.55,hd:.72,ah:.7,la:.2,lz:-1,aa:-.85,aimArm:'armL'},
 tesla:{pel:[0,.36,0],chest:[0,.54,0],head:[0,.72,0],hipL:[-.1,.33,0],kneeL:[-.1,.17,0],footL:[-.1,.03,.02],hipR:[.1,.33,0],kneeR:[.1,.17,0],footR:[.1,.03,.02],shL:[-.25,.62,0],shR:[.25,.62,0],arm:.22,lo:.07,lg:.33,cb:.54,hd:.68,ah:.68,la:.19,lz:-1,aa:-.95,aimArm:'armL'},
 caballero:{pel:[0,.36,0],chest:[0,.55,0],head:[0,.74,0],hipL:[-.1,.33,0],kneeL:[-.1,.17,0],footL:[-.1,.03,.02],hipR:[.1,.33,0],kneeR:[.1,.17,0],footR:[.1,.03,.02],shL:[-.25,.62,0],shR:[.25,.62,0],arm:.22,lo:.14,lg:.33,cb:.55,hd:.72,ah:.7,la:.19,lz:-1,aa:-.95,aimArm:'armL'},
 soldado:{pel:[0,.36,0],chest:[0,.55,0],head:[0,.74,0],hipL:[-.11,.33,0],kneeL:[-.11,.17,0],footL:[-.11,.03,.02],hipR:[.11,.33,0],kneeR:[.11,.17,0],footR:[.11,.03,.02],shL:[-.22,.63,0],shR:[.22,.63,0],arm:.22,lo:.12,lg:.33,cb:.55,hd:.72,ah:.72,la:.155,lz:-1,ly:.31,aa:-.4,aimArm:'armL'},
 mente:{pel:[0,.33,0],chest:[0,.5,0],head:[0,.66,0],hipL:[-.08,.3,0],kneeL:[-.08,.15,0],footL:[-.08,.03,.02],hipR:[.09,.3,0],kneeR:[.09,.15,0],footR:[.09,.03,.02],shL:[-.22,.58,0],shR:[.22,.58,0],arm:.2,lo:.04,lg:.3,cb:.52,hd:.63,ah:.62,la:.16,lz:-1,aa:-1.0,aimArm:'armL'}};
function autoRig(root,J){let src=null;root.traverse(o=>{if(o.isMesh&&!src)src=o});root.updateMatrixWorld(true);
 const geo=src.geometry.clone();geo.applyMatrix4(src.matrixWorld);if(J.pre)geo.rotateY(J.pre);geo.computeBoundingBox();const y0=geo.boundingBox.min.y,Hh=geo.boundingBox.max.y-y0;
 const P=k=>new THREE.Vector3(J[k][0],y0+J[k][1]*Hh,J[k][2]);
 const names=['root','pel','chest','head','thL','shinL','ftL','thR','shinR','ftR','armL','armR'],par={pel:'root',chest:'pel',head:'chest',thL:'pel',shinL:'thL',ftL:'shinL',thR:'pel',shinR:'thR',ftR:'shinR',armL:'chest',armR:'chest'};
 const at={root:new THREE.Vector3(),pel:P('pel'),chest:P('chest'),head:P('head'),thL:P('hipL'),shinL:P('kneeL'),ftL:P('footL'),thR:P('hipR'),shinR:P('kneeR'),ftR:P('footR'),armL:P('shL'),armR:P('shR')};
 const B={},bones=names.map(n=>{const b=new THREE.Bone();b.name=n;B[n]=b;return b});
 for(const n of names){if(par[n]){B[par[n]].add(B[n]);B[n].position.copy(at[n]).sub(at[par[n]])}}
 const idx=[],wt=[],bIdx=[],bWt=[],hard=new Uint8Array(geo.attributes.position.count),p=new THREE.Vector3(),pos=geo.attributes.position,I=n=>names.indexOf(n);
 const put=(inf,A,W)=>{const top=inf.filter(a=>a[1]>1e-3).sort((a,b)=>b[1]-a[1]).slice(0,4);const sum=top.reduce((a,b)=>a+b[1],0)||1;for(let k=0;k<4;k++){A.push(top[k]?I(top[k][0]):0);W.push(top[k]?top[k][1]/sum:0)}};
 for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i);const yn=(p.y-y0)/Hh,ax=Math.abs(p.x);let inf=null;const body=[];
  const axc=Math.abs(p.x-(J.cx||0)),low=yn<(J.ly2||(J.cb||.57)-.06);if((low?axc>(J.la!==undefined&&p.z>J.lz&&yn<(J.ly||1)?J.la:J.arm-.01):axc>J.arm-.03)&&yn>(J.lo||.1)&&yn<(J.ah||.86)&&(J.az===undefined||p.z>J.az)){const w=low?1:sst(J.arm-.06,J.arm+.06,axc);inf=[[p.x<(J.cx||0)?'armL':'armR',w],['chest',1-w]];if(low)hard[i]=p.x<(J.cx||0)?1:2}
  if(yn<(J.lg||.47)+.06&&ax<.5){const dL=segD(p,at.thL,at.shinL),dL2=segD(p,at.shinL,at.ftL),dR=segD(p,at.thR,at.shinR),dR2=segD(p,at.shinR,at.ftR);
   const L=Math.min(dL,dL2)<=Math.min(dR,dR2),s=L?'L':'R',kn=(L?J.kneeL:J.kneeR)[1];
   const wLeg=sst((J.lg||.47)+.05,(J.lg||.47)-.05,yn),wSh=sst(kn+.05,kn-.05,yn),wFt=sst(.09,.04,yn);
   body.push(['th'+s,wLeg*(1-wSh)],['shin'+s,wLeg*wSh*(1-wFt)],['ft'+s,wLeg*wSh*wFt],['pel',1-wLeg])}
  else{const cb=J.cb||.57,hd=J.hd||.82,wc=sst(cb-.07,cb+.07,yn),wh=sst(hd-.04,hd+.04,yn);body.push(['pel',1-wc],['chest',wc*(1-wh)],['head',wc*wh])}
  put(inf||body,idx,wt);put(body,bIdx,bWt)}
 // Brazo con arma pegado al cuerpo: las caras que mezclan brazo y cuerpo se separan (se duplica el vértice) para que no se estiren al apuntar.
 if(geo.index){const ix=geo.index.array,nv=pos.count,extra=[],remap=new Map(),nix=new Uint32Array(ix.length);
  for(let f=0;f<ix.length;f+=3){const a=ix[f],b=ix[f+1],c=ix[f+2],h=[hard[a],hard[b],hard[c]],arms=h.filter(x=>x).length;
   if(arms===0||arms===3){nix[f]=a;nix[f+1]=b;nix[f+2]=c;continue}
   const side=arms>=2?(h[0]||h[1]||h[2]):0;
   for(let k=0;k<3;k++){const v=ix[f+k];if(hard[v]===side||(side&&hard[v]===0&&false)){nix[f+k]=v;continue}
    if(side===0&&hard[v]===0){nix[f+k]=v;continue}
    const key=v*4+side;let nvx=remap.get(key);if(nvx===undefined){nvx=nv+extra.length;extra.push([v,side]);remap.set(key,nvx)}nix[f+k]=nvx}}
  if(extra.length){for(const name in geo.attributes){const at0=geo.attributes[name],sz=at0.itemSize,arr=new Float32Array((nv+extra.length)*sz),g=(v,q)=>at0.getComponent?at0.getComponent(v,q):[at0.getX(v),at0.getY(v),at0.getZ(v),at0.getW(v)][q];
    for(let v=0;v<nv;v++)for(let q=0;q<sz;q++)arr[v*sz+q]=g(v,q);extra.forEach(([v,side],j)=>{for(let q=0;q<sz;q++)arr[(nv+j)*sz+q]=g(v,q)});geo.setAttribute(name,new THREE.BufferAttribute(arr,sz,false))}
   extra.forEach(([v,side])=>{if(side===0){for(let q=0;q<4;q++){idx.push(bIdx[v*4+q]);wt.push(bWt[v*4+q])}}else{idx.push(I(side===1?'armL':'armR'),0,0,0);wt.push(1,0,0,0)}});
   geo.setIndex(new THREE.BufferAttribute(nix,1))}}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wt,4));
 const sk=new THREE.SkinnedMesh(geo,src.material);sk.add(B.root);sk.bind(new THREE.Skeleton(bones));sk.frustumCulled=false;
 const mzA=J.aimArm==='both'?['armL','armR']:J.aimArm?[J.aimArm]:[],tips=mzA.map(n=>{const sh=at[n],sd=n==='armL'?1:2;let bi=-1,bd=-1;for(let i=0;i<pos.count;i++){if(hard[i]!==sd)continue;p.fromBufferAttribute(pos,i);const d=p.distanceTo(sh);if(d>bd){bd=d;bi=i}}return bi}).filter(i=>i>=0);
 src.parent.remove(src);root.add(sk);
 const ang=(a,b)=>{const v=at[b].clone().sub(at[a]);return Math.atan2(v.z,-v.y)};
 return {aa:J.aa,tips,sk,B,rest:{thL:ang('thL','shinL'),shL:ang('shinL','ftL'),thR:ang('thR','shinR'),shR:ang('shinR','ftR')}}}
function poseRig(rg,moving,p,t,k,aimOn,aimArm){const B=rg.B,r=rg.rest,A=moving?.6:0;
 const leg=(s,ph)=>{const a=A*Math.sin(ph),bend=moving?Math.max(0,Math.sin(ph+1.4))*.95+.08:.06,abs=a-bend;
  const rt=r['th'+s],rs=r['sh'+s];B['th'+s].rotation.x=-(a-rt);B['shin'+s].rotation.x=-((abs-rs)-(a-rt));B['ft'+s].rotation.x=0};
 leg('L',p);leg('R',p+Math.PI);
 B.pel.position.y=B.pel.userData.y0===undefined?(B.pel.userData.y0=B.pel.position.y):B.pel.position.y;
 B.pel.position.y=B.pel.userData.y0+(moving?Math.abs(Math.cos(p))*.04-.03:Math.sin(t*2.4)*.006);
 B.pel.rotation.y=moving?Math.sin(p)*.12:0;B.chest.rotation.y=moving?-Math.sin(p)*.18:0;B.chest.rotation.x=moving?.08:Math.sin(t*2.4)*.02;
 const sw=moving?Math.sin(p)*.45:Math.sin(t*2)*.05;
 B.armL.rotation.x=k?-1.4*k:-sw;B.armR.rotation.x=k?-1.4*k:sw;B.armL.rotation.z=k?-.5*k:0;B.armR.rotation.z=k?.5*k:0;
 if(aimArm==='both'&&(aimOn||k)){for(const [n,sg] of [['armL',-1],['armR',1]]){B[n].rotation.x=-1.0+(k?.3*k:0);B[n].rotation.z=sg*.12}B.chest.rotation.x-=k?.1*k:0}
 else if(aimArm&&(aimOn||k)){const A2=B[aimArm],o=aimArm==='armL'?B.armR:B.armL;A2.rotation.x=(rg.aa||-1.05)+(k?.25*k:0);A2.rotation.z=(aimArm==='armL'?-1:1)*.18;o.rotation.x=moving?-sw*.6:0;o.rotation.z=0;B.chest.rotation.x-=k?.12*k:0}}
// modelos GLB (Meshy): sustituyen al modelo hecho con código cuando cargan
const GLBS={veneno:'',prisma:'',quitina:'a/quitina.glb',antorcha:'a/antorcha.glb',boom:'',tesla:'',mente:'',caballero:'',soldado:''};
const ANT=base();HE.antorcha=ANT;HE.boom=base();HE.tesla=base();HE.mente=base();HE.veneno=base();
const PBR={veneno:1,mente:1,quitina:1,prisma:1,soldado:1,antorcha:1,boom:1,caballero:1,tesla:1};
{const es=new THREE.Scene(),sg=new THREE.SphereGeometry(10,32,16),cols=[],p=sg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/10,c=y>0?0.55+0.45*y:0.32+0.12*(1+y);cols.push(c,c*1.0,c*1.04)}sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 es.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const L=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));L.position.set(-4,7,6);L.lookAt(0,0,0);es.add(L);
 const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.04).texture;scene.environmentIntensity=.55}
function useGLB(id,g){const H=HE[id],m=g.scene;if(!PBR[id])toonify(m);if(RIGS[id]&&!(g.animations&&g.animations.length))H.rig=autoRig(m,RIGS[id]);outline(m,.012);const bx=new THREE.Box3().setFromObject(m),sz=bx.getSize(new THREE.Vector3()),k=1.75/sz.y;
 m.scale.setScalar(k);m.position.set(-(bx.min.x+sz.x/2)*k,-bx.min.y*k,-(bx.min.z+sz.z/2)*k);
 if(!PBR[id])m.traverse(o=>{if(o.isMesh&&o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(q=>{if('metalness' in q){q.metalness=Math.min(q.metalness,.15);q.roughness=Math.max(q.roughness,.6)}})}});
 const w=new THREE.Group(),inner=new THREE.Group(),fix=new THREE.Group();fix.rotation.y=(RIGS[id]&&RIGS[id].rot)||0;fix.add(m);inner.add(fix);w.add(inner);H.root.add(w);H.glb=w;H.inner=inner;H.pbr=!!PBR[id];H.lower.visible=H.upper.visible=false;
 if(g.animations&&g.animations.length){H.mixer=new THREE.AnimationMixer(m);const find=r=>g.animations.find(a=>r.test(a.name));
  H.walk=find(/walk|run|caminar|correr/i)||g.animations[0];H.idle=find(/idle|stand|reposo/i);H.act=null}
 window.dispatchEvent(new Event('hero3d'))}
const PR=[];for(const id in GLBS){if(id!=='quitina'&&!(window.GLB_DATA&&window.GLB_DATA[id]))continue;const ld=new GLTFLoader();
 const p=window.GLB_DATA&&window.GLB_DATA[id]?ld.parseAsync(Uint8Array.from(atob(window.GLB_DATA[id]),c=>c.charCodeAt(0)).buffer,''):ld.loadAsync(GLBS[id]);
 PR.push(p.then(g=>useGLB(id,g)).catch(e=>console.warn('GLB',id,e)))}
Promise.allSettled(PR).then(()=>setTimeout(()=>window.dispatchEvent(new Event('hero3dReady')),50));



const GRAD2=new THREE.DataTexture(new Uint8Array([110,190,255]),3,1,THREE.RedFormat);GRAD2.needsUpdate=true;
function toonify(root){root.traverse(o=>{if(o.isMesh&&o.material&&!o.userData.ol){const f=q=>{if(!q||q.isMeshToonMaterial||!q.map)return q;const t=new THREE.MeshToonMaterial({map:q.map,color:q.color,gradientMap:GRAD2,transparent:q.transparent,alphaTest:q.alphaTest,side:q.side});return t};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material);if(o.geometry&&!o.isSkinnedMesh)o.geometry.computeVertexNormals()}})}
// contorno oscuro (casco invertido) para que los modelos 3D se parezcan al dibujo
function outline(root,frac){const bx=new THREE.Box3().setFromObject(root),sz=bx.getSize(new THREE.Vector3());const list=[];root.traverse(o=>{if(o.isMesh&&!o.userData.ol)list.push(o)});
 for(const o of list){const geo=o.geometry;if(!geo.attributes.normal)geo.computeVertexNormals();const sc=new THREE.Vector3();o.getWorldScale(sc);const th=frac*Math.max(sz.x,sz.y,sz.z)/Math.max(sc.x,1e-6);
  const m=new THREE.MeshBasicMaterial({color:0x15171f,side:THREE.BackSide});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += normal * '+th.toFixed(5)+';')};
  let ol;if(o.isSkinnedMesh){ol=new THREE.SkinnedMesh(geo,m);ol.bind(o.skeleton,o.bindMatrix);ol.frustumCulled=false;o.parent.add(ol);ol.position.copy(o.position);ol.quaternion.copy(o.quaternion);ol.scale.copy(o.scale)}else{ol=new THREE.Mesh(geo,m);o.add(ol)}ol.userData.ol=1}}

// cuadrúpedos (perro): 4 patas que se mueven al trote y salto
const QUAD={boss_comp_perro:{legs:[[-.115,.197],[.151,.243],[-.106,-.204],[.154,-.187]],top:.36,rad:.075}};
function quadRig(root,Q){let src=null;root.traverse(o=>{if(o.isMesh&&!src)src=o});root.updateMatrixWorld(true);
 const geo=src.geometry.clone();geo.applyMatrix4(src.matrixWorld);geo.computeBoundingBox();const y0=geo.boundingBox.min.y,Hh=geo.boundingBox.max.y-y0,ty=y0+Q.top*Hh;
 const rootB=new THREE.Bone(),body=new THREE.Bone();rootB.add(body);const legs=Q.legs.map(([x,z])=>{const b=new THREE.Bone();b.position.set(x,ty,z);body.add(b);return b});
 const bones=[rootB,body,...legs],idx=[],wt=[],p=new THREE.Vector3(),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i);const yn=(p.y-y0)/Hh;let bi=-1,bd=1e9;Q.legs.forEach(([x,z],j)=>{const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;bi=j}});
  const w=yn<Q.top&&bd<Q.rad*1.6?sst(Q.top,Q.top-.12,yn)*sst(Q.rad*1.6,Q.rad,bd):0;idx.push(2+bi,1,0,0);wt.push(w,1-w,0,0)}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wt,4));
 const sk=new THREE.SkinnedMesh(geo,src.material);sk.add(rootB);sk.bind(new THREE.Skeleton(bones));sk.frustumCulled=false;if(src.userData.ms)sk.userData.ms=src.userData.ms;src.parent.remove(src);root.add(sk);return {legs,body,h:Hh}}
// jefes 3D (sin esqueleto): balanceo, pasos, inclinación y destello
const BO={},BROT={boss_luna_0:Math.PI};
const PBRB={boss_comp_perro:1,boss_nave_1:1,boss_neon_0:1,boss_marte_1:1,boss_cristal_0:1,boss_cristal_1:1};
function useBoss(key,g){const m=g.scene;if(!PBRB[key])toonify(m);if(!PBRB[key])m.traverse(o=>{if(o.isMesh&&o.material){const ms=(Array.isArray(o.material)?o.material:[o.material]).map(q=>{q=q.clone();if('metalness' in q){q.metalness=Math.min(q.metalness,.15);q.roughness=Math.max(q.roughness,.6)}return q});o.material=Array.isArray(o.material)?ms:ms[0];o.userData.ms=ms}});
 const qr=QUAD[key]?quadRig(m,QUAD[key]):null;outline(m,.011);const fix=new THREE.Group();fix.rotation.y=BROT[key]||0;fix.add(m);fix.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(fix),sz=bx.getSize(new THREE.Vector3()),k=1.9/Math.max(sz.x,sz.y,sz.z);fix.scale.setScalar(k);fix.position.set(-(bx.min.x+sz.x/2)*k,-bx.min.y*k,-(bx.min.z+sz.z/2)*k);
 const root=new THREE.Group(),inner=new THREE.Group();inner.add(fix);root.add(inner);root.visible=false;scene.add(root);
 const ms=[];m.traverse(o=>{if(o.userData.ms)ms.push(...o.userData.ms)});BO[key]={root,inner,ms,h:sz.y*k,fl:0,qr}}
const BLS=new Set();function loadBosses(){if(window.GLB_DATA)for(const key in window.GLB_DATA){if(!key.startsWith('boss_')||BLS.has(key))continue;BLS.add(key);new GLTFLoader().parseAsync(Uint8Array.from(atob(window.GLB_DATA[key]),c=>c.charCodeAt(0)).buffer,'').then(g=>useBoss(key,g)).catch(e=>console.warn('BOSS',key,e))}}
loadBosses();
let lastT=0;
function yaw(a){return Math.atan2(Math.cos(a),Math.sin(a))}
cam.updateMatrixWorld();cam.updateProjectionMatrix();const foot=new THREE.Vector3(0,0,0).project(cam);
window.Hero3D={canvas:R.domElement,px:PX,setRes(p){if(p===this.px)return;R.setSize(p,p);this.px=p;this.footX=(foot.x+1)/2*p;this.footY=(1-foot.y)/2*p;this.unit=p/(HF*2)},footX:(foot.x+1)/2*PX,footY:(1-foot.y)/2*PX,unit:PX/(HF*2),
 loadBosses,boss(key){return !!BO[key]},bossH(key){return BO[key]?BO[key].h:1},
 renderBoss(key,move,moving,t,fl,atk){const B=BO[key];for(const k in HE)HE[k].root.visible=false;for(const k in BO)BO[k].root.visible=k===key;amb.intensity=1.25;
  B.root.rotation.y=yaw(move);const st=t*5.5;if(B.qr){const q=B.qr,ph=t*9,A=moving?.75:0;q.legs.forEach((l,j)=>{const off=(j===0||j===3)?0:Math.PI;l.rotation.x=Math.sin(ph+off)*A});const hop=moving?Math.abs(Math.sin(ph))*.12:0;q.body.position.y=hop*q.h;q.body.rotation.x=moving?Math.cos(ph)*.12:0}B.inner.position.y=moving?Math.abs(Math.sin(st))*.05:0;B.inner.rotation.z=moving?Math.sin(st)*.05:Math.sin(t*1.3)*.015;B.inner.rotation.x=moving?.07:0;
  const br=1+Math.sin(t*2.2)*.02,a=atk>0?1+.1*Math.sin(Math.min(1,atk)*Math.PI):1;B.inner.scale.set(a*(2-br),br/a,a*(2-br));
  const f=fl>0?.9:0;if(f!==B.fl){B.fl=f;for(const q of B.ms)if(q.emissive){q.emissive.setRGB(f,f,f);q.emissiveIntensity=f?1:0}}
  R.render(scene,cam);return R.domElement},
 render(id,aim,move,moving,ph,fl,atk,t,aimOn){
  for(const k in BO)BO[k].root.visible=false;for(const k in HE)HE[k].root.visible=k===id;const H=HE[id];amb.intensity=H.pbr?.55:H.glb?1.25:.62;const dt=Math.min(.1,Math.max(0,t-lastT));lastT=t;
  const ya=yaw(aim);let ym=yaw(move),p=ph,d=Math.atan2(Math.sin(ym-ya),Math.cos(ym-ya));
  if(Math.abs(d)>1.9){ym+=Math.PI;p=-ph;d=Math.atan2(Math.sin(ym-ya),Math.cos(ym-ya))}
  H.upper.rotation.y=ya;H.lower.rotation.y=moving?ya+Math.max(-1.2,Math.min(1.2,d)):ya;
  const sw=moving?Math.sin(p)*.7:0;
  for(const L of H.legs){L.hip.rotation.x=L.s<0?sw:-sw;L.knee.rotation.x=moving?Math.max(0,Math.sin(p+(L.s<0?0:Math.PI)+1.3))*1.0:0}
  const bob=moving?Math.abs(Math.cos(p))*.045:Math.sin(t*2.5)*.008;H.upper.position.y=.5+bob;H.lower.position.y=bob*.5;
  H.upper.rotation.x=moving?.07:0;if(H.head)H.head.rotation.y=0;
  if(H.fl)for(const f of H.fl)f.visible=fl>0;
  const k=atk>0?Math.min(1,atk/.2):0;
  if(H.arm)H.arm.rotation.x=k?-2.2+2.6*(1-k):(moving?-sw*.4:0)-.1;
  if(H.claws)H.claws.forEach((c,i)=>{c.rotation.x=k?-1.6+2.2*(1-k)*(i?1:.6):(moving?(i?sw:-sw)*.35:Math.sin(t*3+i)*.05);c.rotation.z=k?(i?-1:1)*.4*k:0});
  if(H.glb){const q=moving?ym:ya;H.glb.rotation.y=q;
   if(H.mixer){const want=moving?H.walk:(H.idle||null);if(want!==H.act){H.mixer.stopAllAction();if(want)H.mixer.clipAction(want).play();H.act=want}H.mixer.update(moving||H.idle?dt:0)}
   else if(H.rig){poseRig(H.rig,moving,p,t,k,aimOn,RIGS[id]&&RIGS[id].aimArm)}
   else{H.inner.position.y=moving?Math.abs(Math.sin(p))*.09:Math.sin(t*2.5)*.012;H.inner.rotation.z=moving?Math.sin(p)*.07:0;H.inner.rotation.x=moving?.1:0}
   if(!H.rig){H.inner.rotation.y=k?(1-k)*Math.PI*2:0;const sq=k?1+.12*Math.sin(k*Math.PI):1;H.inner.scale.set(sq,1/sq,sq)}}
  R.render(scene,cam);
  this.mz=null;if(H.rig&&H.rig.tips&&H.rig.tips.length&&(aimOn||k)){const sk=H.rig.sk,ps=sk.geometry.attributes.position,v=new THREE.Vector3();this.mz=H.rig.tips.map(i=>{v.fromBufferAttribute(ps,i);sk.applyBoneTransform(i,v);sk.localToWorld(v);v.project(cam);return{x:(v.x+1)/2*this.px,y:(1-v.y)/2*this.px}})}
  return R.domElement}};
window.dispatchEvent(new Event('hero3d'));
