import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import "./style.css";

const app = document.querySelector("#app");
const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
const defaults = { quality: mobile ? "medium" : "ultra", volume: .55, language: "pt-BR" };
let settings = { ...defaults };
try { settings = { ...defaults, ...JSON.parse(localStorage.getItem("gc2-settings") || "{}") }; } catch {}
const saveSettings = () => { try { localStorage.setItem("gc2-settings", JSON.stringify(settings)); } catch {} };
let started = false, paused = false, inCar = false, activeCar = null, money = 250, missionIndex = 0, missionStage = 0;
const keys = new Set();
const tr = {
 "pt-BR": { start:"INICIAR JOGO", options:"OPÇÕES", quality:"Qualidade gráfica", volume:"Volume geral", language:"Idioma", resume:"CONTINUAR", paused:"PAUSADO", mission:"OBJETIVO", enter:"E: entrar no veículo", exit:"E: sair do veículo", shop:"E: entrar na loja", interact:"E: interagir", find:"Vá até o marcador", talk:"Converse com a pessoa marcada", collect:"Procure o pacote no local", deliver:"Volte ao ponto indicado", complete:"Objetivo concluído", cash:"SALDO", district:"CENTRO FINANCEIRO", hint:"WASD para mover • Mouse para olhar • E interagir", mobile:"Use os controles na tela • toque no lado direito para olhar" },
 en: { start:"START GAME", options:"OPTIONS", quality:"Graphics quality", volume:"Master volume", language:"Language", resume:"RESUME", paused:"PAUSED", mission:"OBJECTIVE", enter:"E: enter vehicle", exit:"E: exit vehicle", shop:"E: enter store", interact:"E: interact", find:"Go to the marker", talk:"Talk to the marked person", collect:"Find the package at the location", deliver:"Return to the marked point", complete:"Objective completed", cash:"BALANCE", district:"FINANCIAL DISTRICT", hint:"WASD to move • Mouse to look • E interact", mobile:"Use on-screen controls • touch right side to look" },
 es: { start:"INICIAR JUEGO", options:"OPCIONES", quality:"Calidad gráfica", volume:"Volumen general", language:"Idioma", resume:"CONTINUAR", paused:"PAUSADO", mission:"OBJETIVO", enter:"E: entrar al vehículo", exit:"E: salir del vehículo", shop:"E: entrar en la tienda", interact:"E: interactuar", find:"Ve al marcador", talk:"Habla con la persona marcada", collect:"Busca el paquete en el lugar", deliver:"Vuelve al punto indicado", complete:"Objetivo completado", cash:"SALDO", district:"CENTRO FINANCIERO", hint:"WASD para moverte • Ratón para mirar • E interactuar", mobile:"Usa los controles • toca el lado derecho para mirar" }
};
const text = key => (tr[settings.language] || tr["pt-BR"])[key] || tr["pt-BR"][key] || key;
app.innerHTML = [
 '<main id="title-screen" class="screen"><div class="title-shade"></div><div class="title-content"><div class="eyebrow">EST-ORI STUDIOS • APRESENTA</div><h1>GRAND<br><span>CRIMINAL 2</span></h1><p>Uma cidade. Mil histórias. Seu próximo capítulo começa aqui.</p><button id="start"></button><button id="options-open" class="secondary"></button><div class="platform-note">PC • MOBILE</div></div><div class="title-version">BUILD 0.2 • PROTÓTIPO EM DESENVOLVIMENTO</div></main>',
 '<section id="options" class="modal hidden"><div class="panel"><button id="options-close" class="close">×</button><div class="eyebrow">CONFIGURAÇÕES</div><h2>Opções</h2><label id="quality-label">Qualidade gráfica<select id="quality"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option><option value="ultra">Máxima</option></select></label><label id="volume-label">Volume geral<input id="volume" type="range" min="0" max="1" step=".05"></label><label id="language-label">Idioma<select id="language"><option value="pt-BR">Português</option><option value="en">English</option><option value="es">Español</option></select></label><p class="hint">A qualidade máxima é recomendada para computadores potentes. No celular, use média ou baixa para melhorar a fluidez.</p></div></section>',
 '<div id="hud" class="hidden"><div class="brand">GRAND CRIMINAL 2</div><div id="district"></div><div id="mission-box"><small id="mission-label"></small><span id="mission-text"></span></div><div id="money"></div><div id="hint"></div><button id="pause">Ⅱ</button></div>',
 '<div id="mobile-controls" class="hidden"><div class="move-pad"><button data-key="KeyW" class="up">▲</button><div><button data-key="KeyA">◀</button><button data-key="KeyS">▼</button><button data-key="KeyD">▶</button></div></div><div class="action-pad"><button id="mobile-interact">E</button><button id="mobile-brake">■</button></div></div>',
 '<div id="toast" class="hidden"></div><div id="pause-screen" class="screen hidden"><div class="panel"><div class="eyebrow">GRAND CRIMINAL 2</div><h2 id="paused-title">PAUSADO</h2><button id="resume"></button><button id="pause-options" class="secondary">OPÇÕES</button><button id="to-title" class="secondary">TELA INICIAL</button></div></div>'
].join("");
const $ = s => document.querySelector(s);
$("#start").textContent=text("start"); $("#options-open").textContent=text("options"); $("#resume").textContent=text("resume");
$("#quality-label").childNodes[0].textContent=text("quality"); $("#volume-label").childNodes[0].textContent=text("volume"); $("#language-label").childNodes[0].textContent=text("language");
$("#quality").value=settings.quality; $("#volume").value=settings.volume; $("#language").value=settings.language;

const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference:"high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 2));
renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=settings.quality!=="low"&&!mobile; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x91a9b7); scene.fog=new THREE.FogExp2(0x91a9b7,.00115);
const camera=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,.1,1800);
scene.add(new THREE.HemisphereLight(0xdceaff,0x303b3d,2.0));
const sun=new THREE.DirectionalLight(0xffe5c7,3.0); sun.position.set(-180,260,110); sun.castShadow=renderer.shadowMap.enabled; sun.shadow.mapSize.set(mobile?512:2048,mobile?512:2048); scene.add(sun);
const mat=(color,roughness=.8,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
const mats={asphalt:mat(0x242a2d,.96),sidewalk:mat(0x8b9291),line:mat(0xd9d1ad),concrete:mat(0x777f82),glass:mat(0x294958,.22,.62,{envMapIntensity:1.4}),darkGlass:mat(0x172b35,.25,.5),tree:mat(0x315943,1),trunk:mat(0x554234),metal:mat(0x303a40,.42,.72),skin:mat(0x9a6c50),cloth:mat(0x25323b),pants:mat(0x242a30)};
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(parent,r1,r2,h,material,x,y,z,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
let seed=981723; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),mat(0x53605d,1));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);
const colliders=[];
const placeholderBuildings=[];
for(let n=-7;n<=7;n++){
 box(scene,17,.15,1500,mats.asphalt,n*90,0,0);box(scene,1500,.15,17,mats.asphalt,0,0,n*90);
 for(let k=-7;k<=7;k++){if(k%2===0){box(scene,.16,.025,1500,mats.line,n*90-4,.09,0);box(scene,1500,.025,.16,mats.line,0,.09,n*90-4);}}
}
// Dense downtown blocks with podiums, facade bands, lit windows and rooftop equipment.
const facadeColors=[0x78858a,0x9a9b91,0x43545e,0xaaa99f,0x596a70,0x827a72,0x69777b];
const buildingMats=facadeColors.map(c=>mat(c,.72,.16)); const windowMats=[0x294858,0x3b5d6a,0x182e3a].map(c=>mat(c,.24,.5,{emissive:c,emissiveIntensity:.08}));
for(let gx=-7;gx<=7;gx++)for(let gz=-7;gz<=7;gz++){
 if(Math.abs(gx)<=1&&Math.abs(gz)<=1)continue;
 const cx=gx*90+45,cz=gz*90+45,count=1+Math.floor(rand()*3);
 for(let k=0;k<count;k++){
  const w=19+rand()*22,d=19+rand()*22,h=24+Math.pow(rand(),1.55)*(Math.abs(gx)<4&&Math.abs(gz)<4?190:82);
  const x=cx+(rand()-.5)*39,z=cz+(rand()-.5)*39,group=new THREE.Group();group.position.set(x,0,z);scene.add(group);placeholderBuildings.push(group);
  const fm=buildingMats[Math.floor(rand()*buildingMats.length)];box(group,w,h,d,fm,0,h/2,0);
  box(group,w+1,1,d+1,mats.concrete,0,1,0);
  if(h>50){
   const rows=Math.min(22,Math.floor((h-5)/5.5)),cols=Math.max(2,Math.floor(w/3.5));
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const wx=-w/2+1.7+c*(w-3.4)/Math.max(1,cols-1),wy=5+r*5.1;
    box(group,.95,2.25,.055,windowMats[(r+c)%3],wx,wy,-d/2-.04);
    box(group,.95,2.25,.055,windowMats[(r+c+1)%3],wx,wy,d/2+.04);
   }
   box(group,w*.35,1.1,d*.35,mats.concrete,0,h+.55,0);
   if(rand()>.45){cylinder(group,1.1,.8,3,mats.metal,w*.2,h+2,0,8);}
  } else {
   box(group,w*.45,1.5,.16,mats.darkGlass,0,2,-d/2-.1);
  }
  colliders.push({x,z,hw:w/2+1.2,hd:d/2+1.2});
 }
}
// Streetlights, trees, benches and crosswalks.
const poleMat=mat(0x343c40,.4,.75),lampMat=mat(0xffe8b5,.25,.1,{emissive:0xffd58a,emissiveIntensity:.8});
for(let x=-630;x<=630;x+=90)for(let z=-630;z<=630;z+=90){
 for(const s of [-1,1]){
  const px=x+s*12,pz=z+12;
  cylinder(scene,.12,.16,5,poleMat,px,2.5,pz,8);box(scene,.12,.12,2.3,poleMat,px,5,pz-1.05);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),lampMat);lamp.position.set(px,4.9,pz-2.05);scene.add(lamp);
 }
}
for(let i=0;i<380;i++){
 const x=(rand()-.5)*1300,z=(rand()-.5)*1300;
 if(Math.abs(x/90-Math.round(x/90))<.18||Math.abs(z/90-Math.round(z/90))<.18)continue;
 cylinder(scene,.2,.3,3,mats.trunk,x,1.5,z,7);
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1+rand()*1.4,1),mats.tree);crown.position.set(x,4,z);crown.castShadow=true;scene.add(crown);
}
// Player character: procedural placeholder rig; production-quality authored models are still needed.
const player=new THREE.Group();scene.add(player);
const body=box(player,.72,1.08,.38,mats.cloth,0,1.45,0);const head=new THREE.Mesh(new THREE.SphereGeometry(.245,20,16),mats.skin);head.position.y=2.13;player.add(head);
const legs=[];for(const x of [-.2,.2])legs.push(box(player,.25,.86,.3,mats.pants,x,.52,0));
const arms=[];for(const x of [-.48,.48])arms.push(box(player,.2,.76,.22,mats.cloth,x,1.48,0));
player.position.set(0,0,12);
const npcGroups=[];
function makeDriver(parent){
 const g=new THREE.Group();const shirt=mat(0x48545a);box(g,.34,.5,.26,shirt,0,1.02,0);const h=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),mats.skin);h.position.y=1.35;g.add(h);g.position.set(0,.15,.15);parent.add(g);return g;
}
const traffic=[],carColors=[0x263e51,0x7a2928,0xa7aaa7,0x202326,0x9b773c,0x315b4b,0x465c70];
function makeCar(color=0x30495b,withDriver=true){
 const g=new THREE.Group(),visual=new THREE.Group(),paint=mat(color,.28,.68),rubber=mat(0x111416,1),wheelGeo=new THREE.CylinderGeometry(.39,.39,.24,16);g.add(visual);
 box(visual,2.18,.72,4.55,paint,0,.78,0);box(visual,1.78,.7,2.35,mats.glass,0,1.47,-.08);
 box(visual,1.95,.12,.3,mat(0xbfc5c4,.3,.7),0,.46,-2.18);
 for(const x of [-1,1])for(const z of [-1.45,1.45]){const w=new THREE.Mesh(wheelGeo,rubber);w.rotation.z=Math.PI/2;w.position.set(x,.4,z);visual.add(w);}
 for(const x of [-.7,.7]){const light=box(visual,.38,.2,.08,lampMat,x,.77,-2.31);light.userData.headlight=true;}
 if(withDriver)makeDriver(g);
 g.userData.visual=visual;return g;
}
for(let i=0;i<(mobile?12:28);i++){
 const car=makeCar(carColors[i%carColors.length]),axis=i%2?"x":"z",lane=(Math.floor(i/2)%7-3)*90+(i%3-1)*3,dir=i%4<2?1:-1,visual=car.userData.visual;
 car.userData={visual,axis,lane,dir,speed:7+rand()*9,ai:i>=4};if(axis==="x")car.position.set((rand()-.5)*1200,0,lane);else car.position.set(lane,0,(rand()-.5)*1200);
 car.rotation.y=axis==="x"?(dir>0?Math.PI/2:-Math.PI/2):(dir>0?Math.PI:0);scene.add(car);traffic.push(car);
}
// One motorcycle is available near the central plaza.
function makeBike(){
 const g=new THREE.Group(),frame=mat(0x9b2927,.35,.65),rubber=mat(0x111315,1);
 for(const z of [-.85,.85]){const w=new THREE.Mesh(new THREE.TorusGeometry(.36,.12,8,16),rubber);w.rotation.y=Math.PI/2;w.position.z=z;w.position.y=.38;g.add(w);}
 box(g,.32,.38,1.15,frame,0,.83,0);box(g,.4,.16,.55,mats.darkGlass,0,1.08,-.12);
 const driver=makeDriver(g);driver.scale.set(.82,.9,.82);driver.position.set(0,.08,.08);
 g.userData={bike:true,ai:false,speed:0};return g;
}
const bike=makeBike();bike.position.set(8,0,13);scene.add(bike);traffic.push(bike);
const shopGroup=new THREE.Group();shopGroup.position.set(12,0,-12);scene.add(shopGroup);
box(shopGroup,12,6,9,mat(0x68757b),0,3,0);box(shopGroup,8,3.1,.15,mats.glass,0,2.2,-4.58);box(shopGroup,4,1.2,.2,mat(0x263943),0,5.3,-4.65);
const sign=box(shopGroup,7,.65,.18,mat(0xc7a86b,.5,.2,{emissive:0x513817,emissiveIntensity:.35}),0,5.3,-4.78);
const shopText=document.createElement("div");shopText.className="world-label";shopText.textContent="24H • CONVENIÊNCIA";$("#app").appendChild(shopText);
const shopInterior=new THREE.Group();scene.add(shopInterior);shopInterior.position.set(12,0,-12);shopInterior.visible=false;
box(shopInterior,10,.2,7,mat(0x4b514f),0,.1,0);box(shopInterior,10,4,.2,mat(0x777b78),0,2,-3.5);box(shopInterior,10,4,.2,mat(0x777b78),0,2,3.5);
for(let z=-2;z<=2;z+=2){box(shopInterior,.3,2.4,.7,mats.metal,-3,1.3,z);for(let y=.7;y<2.4;y+=.6)box(shopInterior,1.3,.12,.7,mat(0x9a805b),-2.2,y,z);}
box(shopInterior,2.4,1.1,.9,mat(0x34434a),2, .65,-2.5);
const interactables=[{type:"shop",x:12,z:-17,r:5}];
const missionPoints=[{x:125,z:45},{x:210,z:-130},{x:20,z:-17}];
const marker=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,.16,10,32),mat(0xf0bd57,.35,.25,{emissive:0x9b5c12,emissiveIntensity:.7}));ring.rotation.x=Math.PI/2;ring.position.y=.25;marker.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,.75,8,12,1,true),new THREE.MeshBasicMaterial({color:0xffc75e,transparent:true,opacity:.22,side:THREE.DoubleSide}));beam.position.y=4;marker.add(beam);scene.add(marker);
const people=[];
function makePerson(x,z,color=0x536c76){const g=new THREE.Group();box(g,.52,.9,.3,mat(color),0,1.25,0);const h=new THREE.Mesh(new THREE.SphereGeometry(.2,14,12),mats.skin);h.position.y=1.86;g.add(h);const l1=box(g,.19,.7,.22,mats.pants,-.14,.42,0),l2=box(g,.19,.7,.22,mats.pants,.14,.42,0);g.position.set(x,0,z);scene.add(g);people.push({g,l1,l2,phase:rand()*6,speed:1+rand()});npcGroups.push(g);}
for(let i=0;i<18;i++){const x=(rand()-.5)*470,z=(rand()-.5)*470;if(Math.abs(x%90)<12||Math.abs(z%90)<12)continue;makePerson(x,z,facadeColors[i%facadeColors.length]);}

// Authored CC0 GLB assets replace the blockout meshes as soon as they load.
const assetLoader = new GLTFLoader();
const assetURLs = {
  building: "https://mint.gg/free-3d-models/download/realistic-city-building.glb",
  human: "https://mint.gg/free-3d-models/download/realistic-human.glb",
  car: "https://cdn.mint.gg/owned-artifacts/a60a5a2cef62fb81063937cdadca51d8dce06bd6f2336c466f22bbfd9282a922"
};
function loadGLB(url) {
  return new Promise((resolve, reject) => assetLoader.load(url, file => resolve(file.scene), undefined, reject));
}
function prepareModel(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    if (o.material) {
      const materials = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of materials) {
        if ("envMapIntensity" in m) m.envMapIntensity = 1.15;
        if ("roughness" in m && m.roughness < .08) m.roughness = .08;
      }
    }
  });
}
async function loadProductionAssets() {
  const jobs = [
    loadGLB(assetURLs.building).then(model => {
      prepareModel(model);
      const candidates = placeholderBuildings.filter((_,i) => i % (mobile ? 13 : 6) === 0).slice(0, mobile ? 14 : 38);
      for (const placeholder of candidates) {
        const clone = model.clone(true);
        clone.position.copy(placeholder.position);
        clone.scale.setScalar(20);
        clone.rotation.y = rand() > .5 ? Math.PI / 2 : 0;
        scene.add(clone);
        placeholder.visible = false;
      }
      console.info("GLB urbano carregado:", candidates.length, "fachadas detalhadas.");
    }).catch(error => console.warn("Modelo de edifício não carregou; mantendo cenário alternativo.", error)),
    loadGLB(assetURLs.human).then(model => {
      prepareModel(model);
      const protagonist = model.clone(true);
      protagonist.scale.setScalar(1.05);
      protagonist.position.y = 0;
      player.children.forEach(child => { child.visible = false; });
      player.add(protagonist);
      for (const group of npcGroups) {
        const npc = model.clone(true);
        npc.scale.setScalar(.98);
        group.children.forEach(child => { child.visible = false; });
        group.add(npc);
      }
      console.info("Modelo humano realista carregado para protagonista e pedestres.");
    }).catch(error => console.warn("Modelo humano não carregou; mantendo personagens provisórios.", error)),
    loadGLB(assetURLs.car).then(model => {
      prepareModel(model);
      for (const car of traffic) {
        if (car.userData.bike) continue;
        const visual = car.userData.visual;
        if (!visual) continue;
        visual.visible = false;
        const vehicleModel = model.clone(true);
        vehicleModel.scale.setScalar(2.3);
        vehicleModel.position.y = .03;
        car.add(vehicleModel);
      }
      console.info("Modelo de carro detalhado carregado para o trânsito.");
    }).catch(error => console.warn("Modelo de carro não carregou; mantendo veículos provisórios.", error))
  ];
  await Promise.allSettled(jobs);
}

const playerRadius=.55;
function collides(x,z,rad=playerRadius){
 if(Math.abs(x)>680||Math.abs(z)>680)return true;
 for(const c of colliders)if(x+rad>c.x-c.hw&&x-rad<c.x+c.hw&&z+rad>c.z-c.hd&&z-rad<c.z+c.hd)return true;
 for(const car of traffic){if(car===activeCar)continue;const dx=x-car.position.x,dz=z-car.position.z;if(Math.abs(dx)<(car.userData.bike?1:1.65)&&Math.abs(dz)<(car.userData.bike?1.5:2.7))return true;}
 return false;
}
let yaw=0,pitch=.12,velocity=0,carSpeed=0,toastTimer=0;
function notify(s){$("#toast").textContent=s;$("#toast").classList.remove("hidden");toastTimer=3;}
function updateHud(){
 $("#district").textContent=text("district");$("#money").textContent=text("cash")+"  $"+money;
 $("#mission-label").textContent=missionIndex<3?text("mission"):"";
 const objectives=[text("find"),text("talk"),text("deliver")];
 $("#mission-text").textContent=missionIndex>=3?text("complete"):objectives[missionStage];
}
function targetPos(){return missionIndex>=3?null:missionPoints[missionIndex];}
function nearestVehicle(){let best=null,dist=7;for(const c of traffic){if(c.userData.ai===false||c.userData.bike){const d=c.position.distanceTo(player.position);if(d<dist){dist=d;best=c;}}}return best;}
function interact(){
 if(inCar){inCar=false;activeCar=null;player.visible=true;player.position.x+=Math.sin(yaw)*3;player.position.z+=Math.cos(yaw)*3;notify("Você saiu do veículo.");return;}
 const car=nearestVehicle();if(car){activeCar=car;inCar=true;player.visible=false;car.userData.ai=false;carSpeed=0;notify(car.userData.bike?"Você pegou a moto.":"Você entrou no veículo.");return;}
 const d=Math.hypot(player.position.x-12,player.position.z+17);
 if(d<8){shopInterior.visible=!shopInterior.visible;notify(shopInterior.visible?"Loja aberta. Explore o interior.":"Você saiu da loja.");return;}
 if(missionIndex<3){const p=targetPos();if(Math.hypot(player.position.x-p.x,player.position.z-p.z)<9){missionStage++;if(missionStage>=3){missionStage=0;missionIndex++;money+=missionIndex===1?300:missionIndex===2?450:600;notify("Missão concluída! Recompensa adicionada.");}else notify("Etapa atualizada.");updateHud();}}
}
function setPaused(v){paused=v;$("#pause-screen").classList.toggle("hidden",!v);if(v){document.exitPointerLock?.();keys.clear();}}
$("#start").onclick=()=>{started=true;paused=false;$("#title-screen").classList.add("hidden");$("#hud").classList.remove("hidden");if(mobile)$("#mobile-controls").classList.remove("hidden");updateHud();};
$("#pause").onclick=()=>setPaused(true);$("#resume").onclick=()=>setPaused(false);
$("#to-title").onclick=()=>{setPaused(false);started=false;$("#hud").classList.add("hidden");$("#mobile-controls").classList.add("hidden");$("#title-screen").classList.remove("hidden");};
$("#options-open").onclick=()=>$("#options").classList.remove("hidden");$("#pause-options").onclick=()=>$("#options").classList.remove("hidden");$("#options-close").onclick=()=>$("#options").classList.add("hidden");
function applyQuality(){const q=settings.quality;renderer.setPixelRatio(Math.min(devicePixelRatio,q==="low"?.8:q==="medium"?1.25:q==="high"?1.7:2));renderer.shadowMap.enabled=q!=="low"&&!mobile;sun.castShadow=renderer.shadowMap.enabled;sun.shadow.mapSize.set(q==="ultra"&&!mobile?2048:1024,q==="ultra"&&!mobile?2048:1024);renderer.setSize(innerWidth,innerHeight);}
applyQuality();
$("#quality").onchange=e=>{settings.quality=e.target.value;applyQuality();saveSettings();};
$("#volume").oninput=e=>{settings.volume=Number(e.target.value);saveSettings();};
$("#language").onchange=e=>{settings.language=e.target.value;saveSettings();$("#start").textContent=text("start");$("#options-open").textContent=text("options");$("#resume").textContent=text("resume");$("#paused-title").textContent=text("paused");$("#quality-label").childNodes[0].textContent=text("quality");$("#volume-label").childNodes[0].textContent=text("volume");$("#language-label").childNodes[0].textContent=text("language");$("#hint").textContent=mobile?text("mobile"):text("hint");updateHud();};
$("#hint").textContent=mobile?text("mobile"):text("hint");
addEventListener("keydown",e=>{keys.add(e.code);if(e.code==="KeyE"&&!e.repeat&&started&&!paused)interact();if(["Space","ArrowUp","ArrowDown"].includes(e.code))e.preventDefault();});
addEventListener("keyup",e=>keys.delete(e.code));
renderer.domElement.addEventListener("click",()=>{if(started&&!paused&&!mobile)renderer.domElement.requestPointerLock?.();});
addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.002;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0015,-.12,.62);}});
let lookId=null,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{if(mobile&&started&&!paused&&e.clientX>innerWidth*.4){lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);}});
renderer.domElement.addEventListener("pointermove",e=>{if(e.pointerId!==lookId)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-lastY)*.004,-.12,.62);lastX=e.clientX;lastY=e.clientY;});
renderer.domElement.addEventListener("pointerup",e=>{if(e.pointerId===lookId)lookId=null;});
for(const b of document.querySelectorAll("[data-key]")){const code=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);keys.add(code);});for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>keys.delete(code));}
$("#mobile-interact").onclick=interact;$("#mobile-brake").onpointerdown=()=>keys.add("Space");$("#mobile-brake").onpointerup=()=>keys.delete("Space");
$("#pause").addEventListener("pointerdown",e=>e.stopPropagation());
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
let audioCtx=null,engineOsc=null,engineGain=null;
function audioStart(){if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx=new AC();engineOsc=audioCtx.createOscillator();engineGain=audioCtx.createGain();engineOsc.type="sawtooth";engineOsc.frequency.value=55;engineGain.gain.value=0;engineOsc.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start();}if(audioCtx.state==="suspended")audioCtx.resume();}
$("#start").addEventListener("click",audioStart);
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),now=clock.elapsedTime;
 if(started&&!paused){
  const f=(keys.has("KeyW")||keys.has("ArrowUp")?1:0)-(keys.has("KeyS")||keys.has("ArrowDown")?0.75:0);
  const s=(keys.has("KeyD")||keys.has("ArrowRight")?1:0)-(keys.has("KeyA")||keys.has("ArrowLeft")?1:0);
  if(inCar&&activeCar){
   const max=activeCar.userData.bike?24:32,acc=activeCar.userData.bike?16:12;
   carSpeed=THREE.MathUtils.damp(carSpeed,f*max,acc,dt);if(keys.has("Space"))carSpeed=THREE.MathUtils.damp(carSpeed,0,10,dt);
   activeCar.rotation.y-=s*dt*(.8+Math.abs(carSpeed)*.025)*(carSpeed>=0?1:-1);
   const nx=activeCar.position.x+Math.sin(activeCar.rotation.y)*carSpeed*dt,nz=activeCar.position.z+Math.cos(activeCar.rotation.y)*carSpeed*dt;
   if(!collides(nx,nz,activeCar.userData.bike?.65:1.3)){activeCar.position.x=nx;activeCar.position.z=nz;}else carSpeed=0;
   player.position.copy(activeCar.position);
   if(engineOsc&&engineGain){engineOsc.frequency.setTargetAtTime(45+Math.abs(carSpeed)*5,audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(settings.volume*.025,audioCtx.currentTime,.1);}
  }else{
   velocity=THREE.MathUtils.damp(velocity,f*7,7,dt);yaw-=s*dt*1.5;
   const nx=player.position.x+Math.sin(yaw)*velocity*dt,nz=player.position.z+Math.cos(yaw)*velocity*dt;
   if(!collides(nx,player.position.z))player.position.x=nx;if(!collides(player.position.x,nz))player.position.z=nz;
   legs.forEach((l,i)=>{l.rotation.x=Math.abs(velocity)>.3?Math.sin(now*9+i*Math.PI)*.55:0;});
   arms.forEach((a,i)=>{a.rotation.x=Math.abs(velocity)>.3?-Math.sin(now*9+i*Math.PI)*.3:0;});
   if(engineGain&&audioCtx)engineGain.gain.setTargetAtTime(0,audioCtx.currentTime,.1);
  }
  for(const car of traffic){const u=car.userData;if(!u.ai)continue;car.position[u.axis]+=u.speed*u.dir*dt;if(car.position[u.axis]>670)car.position[u.axis]=-670;if(car.position[u.axis]<-670)car.position[u.axis]=670;}
  people.forEach(p=>{p.g.position.x+=Math.sin(now*.22+p.phase)*p.speed*dt*.18;p.g.position.z+=Math.cos(now*.18+p.phase)*p.speed*dt*.18;p.l1.rotation.x=Math.sin(now*2+p.phase)*.12;p.l2.rotation.x=-p.l1.rotation.x;});
  const p=targetPos();if(p){marker.position.set(p.x,0,p.z);marker.visible=true;if(Math.hypot(player.position.x-p.x,player.position.z-p.z)<9){marker.scale.setScalar(1.15+Math.sin(now*5)*.08);}}else marker.visible=false;
  const shopDistance=Math.hypot(player.position.x-12,player.position.z+17);
  const vehicle=nearestVehicle();
  if(inCar)$("#hint").textContent=mobile?"E para sair • setas para dirigir":"WASD dirigir • E sair";
  else if(vehicle)$("#hint").textContent=text("enter");
  else if(shopDistance<8)$("#hint").textContent=text("shop");
  else $("#hint").textContent=mobile?text("mobile"):text("hint");
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("#toast").classList.add("hidden");}
 }
 const focus=inCar&&activeCar?activeCar.position:player.position;
 const target=new THREE.Vector3(focus.x,1.55,focus.z);
 const distance=inCar?9:7.5,offset=new THREE.Vector3(Math.sin(yaw)*distance, inCar?4.7:4.2,Math.cos(yaw)*distance);
 camera.position.lerp(target.clone().add(offset),.09);camera.lookAt(target);
 const screenPos=shopGroup.position.clone();screenPos.y+=7;screenPos.project(camera);
 if(screenPos.z<1){shopText.style.display="block";shopText.style.left=((screenPos.x*.5+.5)*innerWidth)+"px";shopText.style.top=((-screenPos.y*.5+.5)*innerHeight)+"px";}else shopText.style.display="none";
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();updateHud();animate();loadProductionAssets();
