import * as THREE from "three";
import "./style.css";

const app = document.querySelector("#app");
const isMobile = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
const defaults = { quality: isMobile ? "medium" : "ultra", volume: 0.65, language: "pt-BR" };
let settings = { ...defaults };
try { settings = { ...defaults, ...JSON.parse(localStorage.getItem("gc2-settings") || "{}") }; } catch {}
function saveSettings(){ try { localStorage.setItem("gc2-settings", JSON.stringify(settings)); } catch {} }
let started = false;
let paused = false;

app.innerHTML = `
  <main id="title-screen" class="screen">
    <div class="title-backdrop"></div>
    <div class="title-content">
      <div class="eyebrow">EST-ORI STUDIOS apresenta</div>
      <h1>GRAND<br><span>CRIMINAL 2</span></h1>
      <p>Uma cidade. Mil histórias. Nenhum caminho igual.</p>
      <button id="start">INICIAR JOGO</button>
      <button id="options-open" class="secondary">OPÇÕES</button>
      <div class="platform-note">PC • MOBILE</div>
    </div>
  </main>
  <section id="options" class="modal hidden">
    <div class="panel">
      <button id="options-close" class="close">×</button>
      <div class="eyebrow">CONFIGURAÇÕES</div><h2>Opções</h2>
      <label>Qualidade gráfica<select id="quality"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option><option value="ultra">Máxima</option></select></label>
      <label>Volume geral<input id="volume" type="range" min="0" max="1" step=".05" value=".65"></label>
      <label>Idioma<select id="language"><option value="pt-BR">Português</option><option value="en">English</option><option value="es">Español</option></select></label>
      <p class="hint">No celular, a qualidade média é selecionada automaticamente para priorizar a fluidez. Você pode alterá-la aqui.</p>
    </div>
  </section>
  <div id="hud" class="hidden"><div class="brand">GRAND CRIMINAL 2</div><div id="district">CENTRO FINANCEIRO</div><div id="hint">WASD para mover • Mouse para olhar</div><button id="pause">Ⅱ</button></div>
  <div id="mobile-controls" class="hidden"><button data-key="KeyW">▲</button><div><button data-key="KeyA">◀</button><button data-key="KeyS">▼</button><button data-key="KeyD">▶</button></div></div>
  <div id="pause-screen" class="screen hidden"><div class="panel"><h2>PAUSADO</h2><button id="resume">CONTINUAR</button><button id="pause-options" class="secondary">OPÇÕES</button><button id="to-title" class="secondary">TELA INICIAL</button></div></div>
`;

const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.35 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !isMobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7ca);
scene.fog = new THREE.FogExp2(0x9bb7ca, 0.00165);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1200);
const hemi = new THREE.HemisphereLight(0xd8e8ff, 0x46505a, 2.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe4c2, 3.2); sun.position.set(-140, 230, 90); sun.castShadow = !isMobile;
sun.shadow.mapSize.set(isMobile ? 512 : 2048, isMobile ? 512 : 2048); scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), new THREE.MeshStandardMaterial({ color: 0x555d5b, roughness: 0.96 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.12; ground.receiveShadow = true; scene.add(ground);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x20272d, roughness: 0.9 });
const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x858b8c, roughness: 0.92 });
const laneMat = new THREE.MeshStandardMaterial({ color: 0xe2d7aa, roughness: 0.8 });
function box(w,h,d,mat,x,y,z,parent=scene){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; }

for(let i=-5;i<=5;i++){
  box(15,.12,1000,roadMat,i*90,0,0);
  box(1000,.12,15,roadMat,0,0,i*90);
  box(0.22,.03,1000,laneMat,i*90,0.08,0);
  box(1000,.03,.22,laneMat,0,0.08,i*90);
}
const buildingMats=[0x7a8990,0x9b9a91,0x4d5e69,0xb3b0a4,0x596b73,0x8b8177].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:.12}));
const glassMat=new THREE.MeshStandardMaterial({color:0x31536a,metalness:.55,roughness:.22});
let seed=7281; function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const cityRadius=7;
const buildingColliders=[];
for(let gx=-cityRadius;gx<=cityRadius;gx++) for(let gz=-cityRadius;gz<=cityRadius;gz++){
  if(Math.abs(gx)<1 && Math.abs(gz)<1) continue;
  const cx=gx*90+45, cz=gz*90+45;
  const count=1+Math.floor(rand()*3);
  for(let k=0;k<count;k++){
    const w=17+rand()*24,d=18+rand()*25,h=18+Math.pow(rand(),1.8)*(Math.abs(gx)<3&&Math.abs(gz)<3?175:78);
    const x=cx+(rand()-.5)*43,z=cz+(rand()-.5)*43;
    const b=box(w,h,d,buildingMats[Math.floor(rand()*buildingMats.length)],x,h/2,z);
    buildingColliders.push({ minX:x-w/2-.8, maxX:x+w/2+.8, minZ:z-d/2-.8, maxZ:z+d/2+.8 });
    if(h>55){for(let y=7;y<h-4;y+=8){box(w+.08,.45,d+.08,glassMat,x,y,z,b);}}
    if(rand()>.45){box(w*.3,1.3,.25,new THREE.MeshStandardMaterial({color:0x18242b,emissive:0x142b35}),x,h*.55,z-d/2-.15,b);}
  }
}
// Trees and street furniture on sidewalks.
const trunkMat=new THREE.MeshStandardMaterial({color:0x554033}), leafMat=new THREE.MeshStandardMaterial({color:0x315b46,roughness:1});
for(let i=0;i<230;i++){
 const x=(rand()-.5)*1100,z=(rand()-.5)*1100;
 if(Math.abs((x/90)-Math.round(x/90))<.13||Math.abs((z/90)-Math.round(z/90))<.13) continue;
 const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,3,7),trunkMat);t.position.set(x,1.5,z);scene.add(t);
 const l=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,1),leafMat);l.position.set(x,4,z);scene.add(l);
}
// Player: temporary procedural rig, to be replaced by authored character assets.
const player=new THREE.Group(); scene.add(player);
const skin=new THREE.MeshStandardMaterial({color:0x9a684d,roughness:.8}), jacket=new THREE.MeshStandardMaterial({color:0x202a32,roughness:.75}), pants=new THREE.MeshStandardMaterial({color:0x20242a,roughness:.9});
const torso=box(.72,1.05,.38,jacket,0,1.45,0,player);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,18,14),skin);head.position.y=2.13;player.add(head);
const legs=[];for(const x of [-.2,.2]){const leg=box(.25,.85,.3,pants,x,.52,0,player);legs.push(leg);}
player.position.set(0,0,10);
const traffic=[];
const carColors=[0x263e51,0x7a2928,0x9d9c94,0x202020,0x9b773c,0x315b4b];
for(let i=0;i<(isMobile?9:22);i++){
 const car=new THREE.Group();const color=new THREE.MeshStandardMaterial({color:carColors[i%carColors.length],metalness:.55,roughness:.28});
 box(2.15,.75,4.4,color,0,.8,0,car);box(1.72,.75,2.1,glassMat,0,1.48,-.12,car);
 for(const x of [-1,1])for(const z of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.22,14),new THREE.MeshStandardMaterial({color:0x111315,roughness:1}));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.42,z);car.add(wheel);}
 const driver=new THREE.Group();const body=box(.36,.55,.28,new THREE.MeshStandardMaterial({color:0x3c4c58}),0,1.05,.2,car);const h=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),skin);h.position.set(0,1.43,.2);car.add(h);
 const axis=i%2===0?"x":"z", lane=(Math.floor(i/2)%7-3)*90+ (i%3-1)*3, direction=i%4<2?1:-1;
 car.userData={axis,lane,direction,speed:8+rand()*8};if(axis==="x")car.position.set((rand()-.5)*1100,.0,lane);else car.position.set(lane,0,(rand()-.5)*1100);
 car.rotation.y=axis==="x"?(direction>0?Math.PI/2:-Math.PI/2):(direction>0?Math.PI:0);scene.add(car);traffic.push(car);
}
let yaw=0, pitch=.12, velocity=0; const keys=new Set(); const clock=new THREE.Clock();
const playerRadius=.48;
function blocked(x,z){
 if(Math.abs(x)>620||Math.abs(z)>620) return true;
 for(const r of buildingColliders) if(x+playerRadius>r.minX&&x-playerRadius<r.maxX&&z+playerRadius>r.minZ&&z-playerRadius<r.maxZ) return true;
 for(const car of traffic){const dx=x-car.position.x,dz=z-car.position.z;if(Math.abs(dx)<1.55&&Math.abs(dz)<2.65)return true;}
 return false;
}
addEventListener("keydown",e=>{keys.add(e.code);if(["Space","ArrowUp","ArrowDown"].includes(e.code))e.preventDefault();});
addEventListener("keyup",e=>keys.delete(e.code));
renderer.domElement.addEventListener("click",()=>{if(started&&!paused&& !isMobile)renderer.domElement.requestPointerLock?.();});
let touchLookId=null, touchLookX=0, touchLookY=0;
renderer.domElement.addEventListener("pointerdown",e=>{
 if(!isMobile||!started||paused||e.clientX<innerWidth*.42)return;
 touchLookId=e.pointerId;touchLookX=e.clientX;touchLookY=e.clientY;
 renderer.domElement.setPointerCapture?.(e.pointerId);
});
renderer.domElement.addEventListener("pointermove",e=>{
 if(e.pointerId!==touchLookId)return;
 const dx=e.clientX-touchLookX,dy=e.clientY-touchLookY;
 yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-.08,.58);
 touchLookX=e.clientX;touchLookY=e.clientY;
});
function endTouchLook(e){if(e.pointerId===touchLookId)touchLookId=null;}
renderer.domElement.addEventListener("pointerup",endTouchLook);
renderer.domElement.addEventListener("pointercancel",endTouchLook);
addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.002;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0015,-.1,.65);}});
function setPaused(value){paused=value;document.querySelector("#pause-screen").classList.toggle("hidden",!paused);if(paused)document.exitPointerLock?.();}
function start(){started=true;paused=false;document.querySelector("#title-screen").classList.add("hidden");document.querySelector("#hud").classList.remove("hidden");if(isMobile)document.querySelector("#mobile-controls").classList.remove("hidden");}
document.querySelector("#start").onclick=start;document.querySelector("#pause").onclick=()=>setPaused(true);document.querySelector("#resume").onclick=()=>setPaused(false);document.querySelector("#to-title").onclick=()=>{setPaused(false);started=false;document.querySelector("#hud").classList.add("hidden");document.querySelector("#mobile-controls").classList.add("hidden");document.querySelector("#title-screen").classList.remove("hidden");};
document.querySelector("#options-open").onclick=()=>document.querySelector("#options").classList.remove("hidden");document.querySelector("#pause-options").onclick=()=>document.querySelector("#options").classList.remove("hidden");document.querySelector("#options-close").onclick=()=>document.querySelector("#options").classList.add("hidden");
document.querySelector("#quality").value=settings.quality;
renderer.setPixelRatio(Math.min(devicePixelRatio,settings.quality==="low"?.8:settings.quality==="medium"?1.35:settings.quality==="high"?1.75:2));
sun.castShadow=settings.quality!=="low"&&!isMobile;
document.querySelector("#quality").onchange=e=>{settings.quality=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,settings.quality==="low"?.8:settings.quality==="medium"?1.35:settings.quality==="high"?1.75:2));sun.castShadow=settings.quality!=="low"&&!isMobile;saveSettings();};
document.querySelector("#volume").value=settings.volume;
document.querySelector("#language").value=settings.language;
document.querySelector("#volume").oninput=e=>{settings.volume=Number(e.target.value);saveSettings();};
document.querySelector("#language").onchange=e=>{settings.language=e.target.value;saveSettings();};
for(const button of document.querySelectorAll("[data-key]")){
 const code=button.dataset.key;
 button.addEventListener("pointerdown",e=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);keys.add(code);});
 for(const ev of ["pointerup","pointercancel","pointerleave","lostpointercapture"])button.addEventListener(ev,()=>keys.delete(code));
}
document.querySelector("#pause").addEventListener("pointerdown",e=>e.stopPropagation());
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(started&&!paused){
 let move=0,side=0;if(keys.has("KeyW")||keys.has("ArrowUp"))move=1;if(keys.has("KeyS")||keys.has("ArrowDown"))move=-.65;if(keys.has("KeyA")||keys.has("ArrowLeft"))side=-1;if(keys.has("KeyD")||keys.has("ArrowRight"))side=1;
 const moving=Math.abs(move)+Math.abs(side);velocity=THREE.MathUtils.damp(velocity,moving?4.8:0,5,dt);yaw+=side*dt*1.8*(Math.abs(move)>.1?1:.6);
 const nextX=player.position.x+Math.sin(yaw)*velocity*move*dt+Math.cos(yaw)*velocity*side*dt*.55;
 const nextZ=player.position.z+Math.cos(yaw)*velocity*move*dt-Math.sin(yaw)*velocity*side*dt*.55;
 if(!blocked(nextX,player.position.z)) player.position.x=nextX;
 if(!blocked(player.position.x,nextZ)) player.position.z=nextZ;
 player.rotation.y=yaw;
 legs.forEach((leg,i)=>{leg.rotation.x=moving?Math.sin(clock.elapsedTime*9+i*Math.PI)*.55:0;});
 for(const car of traffic){const u=car.userData;car.position[u.axis]+=(u.speed*u.direction*dt);if(car.position[u.axis]>570)car.position[u.axis]=-570;if(car.position[u.axis]<-570)car.position[u.axis]=570;}
}
const target=new THREE.Vector3(player.position.x,1.5,player.position.z);const offset=new THREE.Vector3(Math.sin(yaw)*7,4.1,Math.cos(yaw)*7);camera.position.lerp(target.clone().add(offset),.08);camera.lookAt(target);
renderer.render(scene,camera);
}
animate();
