import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { UltraHDRLoader } from "three/addons/loaders/UltraHDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";
import "./style.css";

/*
 * GRAND CRIMINAL 2 — open-world action adventure
 * External CC0 models are optional: detailed procedural fallbacks remain available.
 */

const app = document.querySelector("#app");
const isMobile = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
const defaults = { quality: isMobile ? "medium" : "ultra", volume: 0.62, language: "pt-BR" };
let settings = { ...defaults };
try { settings = { ...defaults, ...JSON.parse(localStorage.getItem("gc2-settings") || "{}") }; } catch {}
const saveSettings = () => { try { localStorage.setItem("gc2-settings", JSON.stringify(settings)); } catch {} };
let savedGame=null;
try{savedGame=JSON.parse(localStorage.getItem("gc2-save")||"null");}catch{}
let hasSave=Boolean(savedGame&&savedGame.version===1);
let lastUsedVehicleIndex=Number.isInteger(savedGame?.lastUsedVehicleIndex)?savedGame.lastUsedVehicleIndex:(Number.isInteger(savedGame?.vehicle?.index)?savedGame.vehicle.index:null);


const I18N = {
  "pt-BR": {
    start:"INICIAR JOGO", resumeSave:"CONTINUAR", newCampaign:"NOVA CAMPANHA", confirmNewCampaign:"Iniciar uma nova campanha? O progresso salvo será substituído.", options:"OPÇÕES", home:"TELA INICIAL", low:"Baixa", medium:"Média", high:"Alta", ultra:"Máxima", continue:"CONTINUAR", paused:"PAUSADO", quality:"Qualidade gráfica", volume:"Volume geral", language:"Idioma",
    objective:"OBJETIVO", money:"SALDO", district:"CENTRO DE ALAMEDA", weatherClear:"TEMPO LIMPO", weatherRain:"CHUVA", interact:"E • INTERAGIR", enter:"E • ENTRAR NO VEÍCULO", exit:"E • SAIR DO VEÍCULO", hornEnter:"Entre em um veículo para usar a buzina.",hornLabel:"BUZINA",sirenLabel:"SIRENE",sirenEnter:"Entre em uma viatura, ambulância ou caminhão de bombeiros para usar a sirene.",gamepadControls:"CONTROLE: ANALÓGICO ESQUERDO: MOVER • RT: ACELERAR • LT: FREAR • ANALÓGICO DIREITO: CÂMERA • A: INTERAGIR • B: CÂMERA • X: BUZINA • Y: SIRENE • START: PAUSA",sirenOn:"Sirene ligada.",sirenOff:"Sirene desligada.",sirenUnavailable:"Este veículo não possui sirene.", cameraFirst:"CÂMERA EM PRIMEIRA PESSOA", cameraThird:"CÂMERA EM TERCEIRA PESSOA",
    walk:"WASD • MOUSE PARA OLHAR • E INTERAGIR", mobile:"Use os controles • arraste o lado direito para olhar",
    market:"MERCADO 24H", garage:"OFICINA CENTRAL", clothing:"ATELIÊ URBANO", fuelStation:"POSTO ALAMEDA", dealer:"CONCESSIONÁRIA ALAMEDA", dealerDesc:"Veículos novos, revisados e prontos para circular.",dealerVehicleDesc:"Veículo revisado, tanque cheio e pronto para circular.", fuel:"Combustível", leave:"SAIR DA LOJA", facilityExit:"E • SAIR DO PRÉDIO", facilityEnter:"E • ENTRAR NO PRÉDIO", facilityWelcome:"Você entrou em", facilityGoodbye:"Você saiu de", hospitalName:"Hospital Alameda", cityHallName:"Prefeitura de Alameda", fireStationName:"Quartel de Bombeiros", policeStationName:"Delegacia Central", buy:"COMPRAR", close:"FECHAR",
    snack:"Lanche", dealerSedan:"Sedã Alameda",dealerSUV:"SUV Alameda",dealerHatch:"Hatch Alameda",dealerPickup:"Picape Alameda",dealerBike:"Moto Alameda",vehiclePurchased:"Veículo comprado. Ele está estacionado no pátio.",soldOut:"Este veículo já foi vendido.", repair:"Revisão do veículo", paintBlue:"Azul metálico",paintRed:"Vermelho rubi",paintSilver:"Prata",paintBlack:"Preto", engineTune:"Preparação do motor", handlingTune:"Melhoria de dirigibilidade", engineDesc:"Aumenta aceleração e velocidade máxima. Até 2 níveis.", handlingDesc:"Melhora aderência e frenagem. Até 2 níveis.", maxUpgrade:"Esta melhoria já está no nível máximo.",parkVehicle:"Estacione um veículo perto da oficina para revisar ou preparar.", outfit:"Novo visual", noMoney:"Saldo insuficiente.", bought:"Compra realizada.", repaired:"Veículo revisado.",
    talk:"Converse com Joana na oficina", find:"Encontre os documentos no antigo depósito", return:"Volte à oficina e fale com Joana",
    done:"Capítulo concluído", titleline:"Uma cidade viva. Novas histórias. Um novo começo.", pauseHint:"ESC • CONTINUAR",
    story1:"Joana precisa de ajuda para localizar os documentos perdidos da oficina.", story2:"Os documentos estão no antigo depósito, perto da zona industrial.", story3:"Você encontrou os documentos. Volte à oficina.", meetMateus:"Converse com Mateus no mercado", inspectTerminal:"Visite o terminal público no distrito leste", visitSquare:"Passe pela praça central", returnMateus:"Volte ao mercado e fale com Mateus",
    meetLia:"Converse com Lia na recepção do hospital", cityHall:"Leve o comunicado à prefeitura", busStop:"Confira o novo mapa no ponto de ônibus", returnLia:"Volte ao hospital e fale com Lia",
    meetDavi:"Converse com Davi no ponto de ônibus", inspectDepot:"Confira os horários no terminal de transporte", visitFireStation:"Leve o relatório ao quartel de bombeiros", returnDavi:"Volte ao ponto e fale com Davi",
    chapter3:"A cidade está organizando uma campanha comunitária de saúde. Ajude Lia a coordenar os avisos pela cidade.", chapter4:"Davi está ajudando a atualizar as rotas de transporte. Faça a conferência dos pontos de serviço.",
    civic0:"Visite a entrada do hospital",civic1:"Passe no quartel de bombeiros",civic2:"Atravesse a praça central",civic3:"Retorne à prefeitura e fale com Bruno",
    transit0:"Confira o terminal de transporte",boardBus:"EMBARCAR NO ÔNIBUS",waitBus:"Aguarde o ônibus nesta parada.",busArrived:"Você chegou à próxima parada.",busRoute:"LINHA ALAMEDA",busRide:"VIAGEM NO ÔNIBUS",stopCentral:"CENTRO",stopIndustrial:"DISTRITO INDUSTRIAL",stopSouth:"DISTRITO SUL",transit1:"Visite o ponto do distrito industrial",transit2:"Visite o ponto do distrito sul",transit3:"Volte ao ponto central e fale com Davi",
    civicJob:"Bruno oferece uma rota de inspeção dos serviços públicos.",transitJob:"Davi oferece uma conferência dos pontos de ônibus.",civicStep1:"Hospital conferido. Siga para o quartel de bombeiros.",civicStep2:"Quartel visitado. Atravesse a praça central.",civicStep3:"Praça conferida. Volte à prefeitura e fale com Bruno.",scheduleHint:"E • CONSULTAR LINHAS",scheduleInfo:"Linhas Alameda: Centro, Terminal Leste, Distrito Industrial e Distrito Sul. Consulte os pontos no minimapa.",civicComplete:"Rota de serviços públicos concluída • +$650",transitStep1:"Terminal conferido. Visite o ponto do distrito industrial.",transitStep2:"Ponto industrial conferido. Visite o ponto do distrito sul.",transitStep3:"Pontos conferidos. Volte ao ponto central e fale com Davi.",transitComplete:"Conferência de transporte concluída • +$850",lost0:"Consulte o registro de objetos perdidos no terminal",lost1:"Procure a mochila esquecida no ponto central",lost2:"Volte à delegacia e fale com Inês",lostPropertyJob:"Inês pediu ajuda para localizar uma mochila esquecida.",lostPropertyStep1:"Registro conferido. Agora procure a mochila no ponto central.",lostPropertyComplete:"Objeto perdido devolvido ao balcão • +$500",hydrant0:"Inspecione o hidrante do distrito industrial",hydrant1:"Confira o hidrante perto da praça central",hydrant2:"Verifique o hidrante na avenida leste",hydrant3:"Volte ao quartel e fale com Paulo",hydrantJob:"Paulo pediu uma inspeção preventiva de três hidrantes públicos.",hydrantStep1:"Primeiro ponto conferido. Siga para o próximo hidrante.",hydrantStep2:"Segundo ponto conferido. Verifique o último hidrante.",hydrantStep3:"Hidrantes verificados. Volte ao quartel.",hydrantComplete:"Inspeção preventiva concluída • +$700"
  },
  en: {
    start:"START GAME", resumeSave:"CONTINUE", newCampaign:"NEW GAME", confirmNewCampaign:"Start a new campaign? The current saved progress will be replaced.", options:"OPTIONS", home:"MAIN MENU", low:"Low", medium:"Medium", high:"High", ultra:"Ultra", continue:"RESUME", paused:"PAUSED", quality:"Graphics quality", volume:"Master volume", language:"Language",
    objective:"OBJECTIVE", money:"BALANCE", district:"ALAMEDA DOWNTOWN", weatherClear:"CLEAR", weatherRain:"RAIN", interact:"E • INTERACT", enter:"E • ENTER VEHICLE", exit:"E • EXIT VEHICLE", hornEnter:"Enter a vehicle to use the horn.",hornLabel:"HORN",sirenLabel:"SIREN",sirenEnter:"Enter a police car, ambulance or fire engine to use the siren.",gamepadControls:"GAMEPAD: LEFT STICK MOVE • RT ACCELERATE • LT BRAKE • RIGHT STICK CAMERA • A INTERACT • B CAMERA • X HORN • Y SIREN • START PAUSE",sirenOn:"Siren on.",sirenOff:"Siren off.",sirenUnavailable:"This vehicle has no siren.", cameraFirst:"FIRST-PERSON CAMERA", cameraThird:"THIRD-PERSON CAMERA",
    walk:"WASD • MOUSE LOOK • E INTERACT", mobile:"Use the controls • drag the right side to look",
    market:"24H MARKET", garage:"CENTRAL GARAGE", clothing:"URBAN ATELIER", fuelStation:"ALAMEDA FUEL", dealer:"ALAMEDA MOTORS", dealerDesc:"New, serviced vehicles ready for the road.",dealerVehicleDesc:"Serviced, full tank and ready to drive.", fuel:"Fuel", leave:"LEAVE STORE", facilityExit:"E • LEAVE BUILDING", facilityEnter:"E • ENTER BUILDING", facilityWelcome:"You entered", facilityGoodbye:"You left", hospitalName:"Alameda Hospital", cityHallName:"Alameda City Hall", fireStationName:"Fire Station", policeStationName:"Central Police Station", buy:"BUY", close:"CLOSE",
    snack:"Snack", dealerSedan:"Alameda Sedan",dealerSUV:"Alameda SUV",dealerHatch:"Alameda Hatchback",dealerPickup:"Alameda Pickup",dealerBike:"Alameda Motorcycle",vehiclePurchased:"Vehicle purchased. It is parked outside.",soldOut:"This vehicle has already been sold.", repair:"Vehicle service", paintBlue:"Metallic blue",paintRed:"Ruby red",paintSilver:"Silver",paintBlack:"Black", engineTune:"Engine tune", handlingTune:"Handling upgrade", engineDesc:"Improves acceleration and top speed. Up to 2 levels.", handlingDesc:"Improves grip and braking. Up to 2 levels.", maxUpgrade:"This upgrade is already at the maximum level.",parkVehicle:"Park a vehicle near the garage for service or tuning.", outfit:"New outfit", noMoney:"Not enough money.", bought:"Purchase complete.", repaired:"Vehicle serviced.",
    talk:"Talk to Joana at the garage", find:"Find the documents at the old depot", return:"Return to the garage and talk to Joana",
    done:"Chapter completed", titleline:"A living city. New stories. A new beginning.", pauseHint:"ESC • RESUME",
    story1:"Joana needs help finding the garage's missing documents.", story2:"The documents are at the old depot near the industrial district.", story3:"You found the documents. Return to the garage.", meetMateus:"Talk to Mateus at the market", inspectTerminal:"Visit the public terminal in the east district", visitSquare:"Visit the central square", returnMateus:"Return to the market and talk to Mateus",
    meetLia:"Talk to Lia at the hospital reception", cityHall:"Take the public notice to city hall", busStop:"Check the updated map at the bus stop", returnLia:"Return to the hospital and talk to Lia",
    meetDavi:"Talk to Davi at the bus stop", inspectDepot:"Check the schedule at the transport terminal", visitFireStation:"Deliver the report to the fire station", returnDavi:"Return to the bus stop and talk to Davi",
    chapter3:"The city is organizing a community health campaign. Help Lia coordinate public notices.", chapter4:"Davi is helping update transit routes. Check the public service stops.",
    civic0:"Visit the hospital entrance",civic1:"Stop by the fire station",civic2:"Cross the central square",civic3:"Return to city hall and talk to Bruno",
    transit0:"Check the transport terminal",boardBus:"BOARD THE BUS",waitBus:"Wait for the bus at this stop.",busArrived:"You have arrived at the next stop.",busRoute:"ALAMEDA BUS LINE",busRide:"BUS JOURNEY",stopCentral:"CITY CENTER",stopIndustrial:"INDUSTRIAL DISTRICT",stopSouth:"SOUTH DISTRICT",transit1:"Visit the industrial district stop",transit2:"Visit the south district stop",transit3:"Return to the central stop and talk to Davi",
    civicJob:"Bruno offers a public-service inspection route.",transitJob:"Davi offers a check of the city bus stops.",civicStep1:"Hospital checked. Continue to the fire station.",civicStep2:"Fire station visited. Cross the central square.",civicStep3:"Square checked. Return to city hall and talk to Bruno.",scheduleHint:"E • VIEW BUS ROUTES",scheduleInfo:"Alameda routes connect the city center, East Terminal, Industrial District and South District. Stops are marked on the minimap.",civicComplete:"Public-service route completed • +$650",transitStep1:"Terminal checked. Visit the industrial district stop.",transitStep2:"Industrial stop checked. Visit the south district stop.",transitStep3:"Stops checked. Return to the central stop and talk to Davi.",transitComplete:"Transit check completed • +$850",lost0:"Check the lost-property log at the terminal",lost1:"Look for the backpack at the central bus stop",lost2:"Return to the police station and talk to Ines",lostPropertyJob:"Ines asked for help locating a backpack left behind.",lostPropertyStep1:"The log is checked. Now look for the backpack at the central stop.",lostPropertyComplete:"Lost property returned to the front desk • +$500",hydrant0:"Inspect the hydrant in the industrial district",hydrant1:"Check the hydrant near the central square",hydrant2:"Inspect the hydrant on the east avenue",hydrant3:"Return to the fire station and talk to Paulo",hydrantJob:"Paulo requested a preventive check of three public fire hydrants.",hydrantStep1:"First hydrant checked. Continue to the next one.",hydrantStep2:"Second hydrant checked. Inspect the final hydrant.",hydrantStep3:"All hydrants checked. Return to the fire station.",hydrantComplete:"Preventive hydrant inspection completed • +$700"
  },
  es: {
    start:"INICIAR JUEGO", resumeSave:"CONTINUAR", newCampaign:"NUEVA CAMPAÑA", confirmNewCampaign:"¿Iniciar una nueva campaña? Se reemplazará el progreso guardado.", options:"OPCIONES", home:"MENÚ PRINCIPAL", low:"Baja", medium:"Media", high:"Alta", ultra:"Máxima", continue:"CONTINUAR", paused:"PAUSADO", quality:"Calidad gráfica", volume:"Volumen general", language:"Idioma",
    objective:"OBJETIVO", money:"SALDO", district:"CENTRO DE ALAMEDA", weatherClear:"DESPEJADO", weatherRain:"LLUVIA", interact:"E • INTERACTUAR", enter:"E • ENTRAR AL VEHÍCULO", exit:"E • SALIR DEL VEHÍCULO", hornEnter:"Entra en un vehículo para usar la bocina.",hornLabel:"BOCINA",sirenLabel:"SIRENA",sirenEnter:"Entra en un coche policial, ambulancia o camión de bomberos para usar la sirena.",gamepadControls:"MANDO: STICK IZQUIERDO MOVER • RT ACELERAR • LT FRENAR • STICK DERECHO CÁMARA • A INTERACTUAR • B CÁMARA • X BOCINA • Y SIRENA • START PAUSA",sirenOn:"Sirena encendida.",sirenOff:"Sirena apagada.",sirenUnavailable:"Este vehículo no tiene sirena.", cameraFirst:"CÁMARA EN PRIMERA PERSONA", cameraThird:"CÁMARA EN TERCERA PERSONA",
    walk:"WASD • RATÓN PARA MIRAR • E INTERACTUAR", mobile:"Usa los controles • arrastra el lado derecho para mirar",
    market:"MERCADO 24H", garage:"TALLER CENTRAL", clothing:"ATELIER URBANO", fuelStation:"GASOLINERA ALAMEDA", dealer:"CONCESIONARIO ALAMEDA", dealerDesc:"Vehículos nuevos y revisados, listos para circular.",dealerVehicleDesc:"Vehículo revisado, tanque lleno y listo para circular.", fuel:"Combustible", leave:"SALIR DE LA TIENDA", facilityExit:"E • SALIR DEL EDIFICIO", facilityEnter:"E • ENTRAR AL EDIFICIO", facilityWelcome:"Has entrado en", facilityGoodbye:"Has salido de", hospitalName:"Hospital Alameda", cityHallName:"Ayuntamiento de Alameda", fireStationName:"Parque de Bomberos", policeStationName:"Comisaría Central", buy:"COMPRAR", close:"CERRAR",
    snack:"Merienda", dealerSedan:"Sedán Alameda",dealerSUV:"SUV Alameda",dealerHatch:"Compacto Alameda",dealerPickup:"Camioneta Alameda",dealerBike:"Moto Alameda",vehiclePurchased:"Vehículo comprado. Está estacionado en el patio.",soldOut:"Este vehículo ya fue vendido.", repair:"Revisión del vehículo", paintBlue:"Azul metálico",paintRed:"Rojo rubí",paintSilver:"Plata",paintBlack:"Negro", engineTune:"Ajuste del motor", handlingTune:"Mejora de conducción", engineDesc:"Aumenta la aceleración y velocidad máxima. Hasta 2 niveles.", handlingDesc:"Mejora el agarre y el frenado. Hasta 2 niveles.", maxUpgrade:"Esta mejora ya está al nivel máximo.",parkVehicle:"Estaciona un vehículo cerca del taller para revisarlo o mejorarlo.", outfit:"Nuevo estilo", noMoney:"Saldo insuficiente.", bought:"Compra realizada.", repaired:"Vehículo revisado.",
    talk:"Habla con Joana en el taller", find:"Encuentra los documentos en el antiguo depósito", return:"Regresa al taller y habla con Joana",
    done:"Capítulo completado", titleline:"Una ciudad viva. Nuevas historias. Un nuevo comienzo.", pauseHint:"ESC • CONTINUAR",
    story1:"Joana necesita ayuda para encontrar los documentos perdidos del taller.", story2:"Los documentos están en el antiguo depósito, cerca de la zona industrial.", story3:"Encontraste los documentos. Regresa al taller.", meetMateus:"Habla con Mateus en el mercado", inspectTerminal:"Visita el terminal público del distrito este", visitSquare:"Pasa por la plaza central", returnMateus:"Regresa al mercado y habla con Mateus",
    meetLia:"Habla con Lia en la recepción del hospital", cityHall:"Lleva el aviso al ayuntamiento", busStop:"Revisa el nuevo mapa en la parada", returnLia:"Regresa al hospital y habla con Lia",
    meetDavi:"Habla con Davi en la parada de autobús", inspectDepot:"Consulta los horarios en la terminal", visitFireStation:"Lleva el informe al parque de bomberos", returnDavi:"Regresa a la parada y habla con Davi",
    chapter3:"La ciudad organiza una campaña comunitaria de salud. Ayuda a Lia con los avisos públicos.", chapter4:"Davi está actualizando las rutas de transporte. Revisa las paradas de servicio.",
    civic0:"Visita la entrada del hospital",civic1:"Pasa por el parque de bomberos",civic2:"Cruza la plaza central",civic3:"Regresa al ayuntamiento y habla con Bruno",
    transit0:"Consulta la terminal de transporte",boardBus:"SUBIR AL AUTOBÚS",waitBus:"Espera el autobús en esta parada.",busArrived:"Has llegado a la siguiente parada.",busRoute:"LÍNEA ALAMEDA",busRide:"VIAJE EN AUTOBÚS",stopCentral:"CENTRO",stopIndustrial:"DISTRITO INDUSTRIAL",stopSouth:"DISTRITO SUR",transit1:"Visita la parada del distrito industrial",transit2:"Visita la parada del distrito sur",transit3:"Regresa a la parada central y habla con Davi",
    civicJob:"Bruno propone una ruta de inspección de servicios públicos.",transitJob:"Davi propone revisar las paradas de autobús de la ciudad.",civicStep1:"Hospital revisado. Continúa al parque de bomberos.",civicStep2:"Parque de bomberos visitado. Cruza la plaza central.",civicStep3:"Plaza revisada. Regresa al ayuntamiento y habla con Bruno.",scheduleHint:"E • VER LÍNEAS",scheduleInfo:"Las líneas Alameda conectan el centro, la Terminal Este, el Distrito Industrial y el Distrito Sur. Las paradas aparecen en el minimapa.",civicComplete:"Ruta de servicios públicos completada • +$650",transitStep1:"Terminal revisada. Visita la parada del distrito industrial.",transitStep2:"Parada industrial revisada. Visita la parada del distrito sur.",transitStep3:"Paradas revisadas. Regresa a la parada central y habla con Davi.",transitComplete:"Revisión de transporte completada • +$850",lost0:"Consulta el registro de objetos perdidos en la terminal",lost1:"Busca la mochila en la parada central",lost2:"Regresa a la comisaría y habla con Inés",lostPropertyJob:"Inés pidió ayuda para localizar una mochila olvidada.",lostPropertyStep1:"Registro revisado. Ahora busca la mochila en la parada central.",lostPropertyComplete:"Objeto perdido devuelto a recepción • +$500",hydrant0:"Inspecciona el hidrante del distrito industrial",hydrant1:"Revisa el hidrante cerca de la plaza central",hydrant2:"Inspecciona el hidrante de la avenida este",hydrant3:"Regresa al parque de bomberos y habla con Paulo",hydrantJob:"Paulo pidió una revisión preventiva de tres hidrantes públicos.",hydrantStep1:"Primer hidrante revisado. Continúa al siguiente.",hydrantStep2:"Segundo hidrante revisado. Inspecciona el último.",hydrantStep3:"Todos los hidrantes revisados. Regresa al parque de bomberos.",hydrantComplete:"Inspección preventiva completada • +$700"
  }
};
const t = key => (I18N[settings.language] || I18N["pt-BR"])[key] || I18N["pt-BR"][key] || key;

app.innerHTML = [
  '<main id="title-screen" class="screen title-screen"><div class="title-backdrop"></div><div class="title-grain"></div><div class="title-content"><div class="studio">EST-ORI STUDIOS <span>APRESENTA</span></div><h1>GRAND<br><em>CRIMINAL 2</em></h1><div class="title-rule"></div><p id="title-line"></p><div id="asset-status" class="asset-loading" aria-live="polite">CARREGANDO MODELOS 3D...</div><button id="start" class="primary" disabled></button><button id="new-game" class="secondary hidden"></button><button id="options-open" class="secondary"></button><div class="platform-note">PC <i>•</i> MOBILE <i>•</i> OPEN WORLD</div></div><div class="title-footer">ALAMEDA CITY — OPEN WORLD PROJECT</div></main>',
  '<section id="options" class="overlay hidden"><div class="panel"><button id="options-close" class="close">×</button><div class="eyebrow">CONFIGURAÇÕES</div><h2>Opções</h2><label><span id="quality-label"></span><select id="quality"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option><option value="ultra">Máxima</option></select></label><label><span id="volume-label"></span><input id="volume" type="range" min="0" max="1" step=".05"></label><label><span id="language-label"></span><select id="language"><option value="pt-BR">Português</option><option value="en">English</option><option value="es">Español</option></select></label><p class="subtle">A qualidade máxima exige um computador mais potente. No celular, prefira média ou baixa.</p></div></section>',
  '<section id="hud" class="hidden"><div class="hud-brand">GRAND CRIMINAL <b>II</b><small id="district"></small><small id="game-clock"></small></div><div id="mission-card"><small id="mission-label"></small><strong id="mission-text"></strong><div id="mission-progress"></div></div><div id="money"></div><div id="energy"><span>VIGOR</span><i><b id="energy-fill"></b></i></div><canvas id="minimap" width="192" height="192" aria-label="Mapa da cidade"></canvas><div id="vehicle-gauge" class="hidden"><div><strong id="speed-value">000</strong><small>KM/H</small></div><b id="gear-value">N</b><span>VELOCIDADE</span><small id="bus-route" class="hidden"></small><i class="condition-meter"><b id="condition-fill"></b></i><i class="fuel-meter"><b id="fuel-fill"></b></i></div><div id="bus-passenger-info" class="hidden"><small></small><strong></strong></div><div id="context-hint"></div><button id="pause">Ⅱ</button></section>',
  '<section id="store-panel" class="overlay hidden"><div class="panel store-panel"><button id="store-close" class="close">×</button><div class="eyebrow" id="store-eyebrow">COMÉRCIO LOCAL</div><h2 id="store-title"></h2><p id="store-description"></p><div id="store-items"></div><div class="store-footer"><span id="store-balance"></span><button id="store-leave" class="secondary"></button></div></div></section>',
  '<section id="pause-screen" class="screen hidden"><div class="panel pause-panel"><div class="eyebrow">GRAND CRIMINAL II</div><h2 id="paused-title"></h2><button id="resume" class="primary"></button><button id="pause-options" class="secondary">OPÇÕES</button><button id="to-title" class="secondary">TELA INICIAL</button><small id="gamepad-controls"></small></div></section>',
  '<section id="mobile-controls" class="hidden"><div class="move-pad"><button data-key="KeyW" class="up">▲</button><div><button data-key="KeyA">◀</button><button data-key="KeyS">▼</button><button data-key="KeyD">▶</button></div></div><div class="action-pad"><button id="mobile-sprint" data-key="ShiftLeft">RUN</button><button id="mobile-camera">CAM</button><button id="mobile-interact">E</button><button id="mobile-brake">■</button></div><button id="mobile-horn" class="hidden">BUZINA</button><button id="mobile-siren" class="hidden">SIRENE</button></section>',
  '<section id="dialogue-panel" class="dialogue-panel hidden" role="dialog" aria-modal="true" aria-labelledby="dialogue-speaker"><div class="dialogue-card"><div class="dialogue-accent"></div><div class="dialogue-meta"><span id="dialogue-chapter">ALAMEDA CITY</span><span id="dialogue-counter">1 / 1</span></div><div class="dialogue-speaker-row"><div id="dialogue-avatar" class="dialogue-avatar">?</div><div><small>CONVERSA</small><h2 id="dialogue-speaker"></h2></div></div><p id="dialogue-line"></p><button id="dialogue-next" class="primary">CONTINUAR <span>↵</span></button><small class="dialogue-hint">E / ENTER</small></div></section>',
  '<div id="toast" class="hidden"></div>'
].join("");

const $ = selector => document.querySelector(selector);
const setText = (selector, value) => { const el = $(selector); if (el) el.textContent = value; };
setText("#start",hasSave?t("resumeSave"):t("start"));setText("#new-game",t("newCampaign"));$("#new-game").classList.toggle("hidden",!hasSave);setText("#options-open",t("options")); setText("#resume", t("continue"));
setText("#title-line", t("titleline")); setText("#quality-label", t("quality")); setText("#volume-label", t("volume")); setText("#language-label", t("language"));
$("#quality").value = settings.quality; $("#volume").value = settings.volume; $("#language").value = settings.language;

const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: "high-performance" });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aaeb8);
scene.fog = new THREE.FogExp2(0x9aaeb8, 0.00082);
scene.environmentIntensity = 0.82;
const skyLoader = new UltraHDRLoader();
const skyTextures = {};
let activeSkyName = "";
async function loadSkyCycle() {
  const skies = {
    day:"https://tevy.dev/skies/scattered-cumulus/v1/2k.jpg",
    dusk:"https://tevy.dev/skies/dusk/v1/2k.jpg",
    night:"https://tevy.dev/skies/moonlit-night/v1/2k.jpg"
  };
  const results = await Promise.all(Object.entries(skies).map(async ([name,url]) => {
    try {
      const texture = await skyLoader.loadAsync(url);
      texture.mapping = THREE.EquirectangularReflectionMapping;
      skyTextures[name] = texture;
    } catch (error) {
      console.warn("HDRI não carregou; usando céu alternativo.",name,error);
    }
  }));
  if(skyTextures.day){
    scene.background = skyTextures.day;
    scene.environment = skyTextures.day;
    activeSkyName = "day";
  }
}
loadSkyCycle();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1900);
const hemi = new THREE.HemisphereLight(0xddeaff, 0x39433f, 1.75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe7c9, 2.45);
sun.position.set(-260, 340, 180);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -260; sun.shadow.camera.right = 260;
sun.shadow.camera.top = 260; sun.shadow.camera.bottom = -260;
sun.shadow.bias = -0.00016;
scene.add(sun);

const mat = (color, roughness = 0.8, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  asphalt: mat(0x252b2d, 0.96), sidewalk: mat(0x969b98, 0.92), curb: mat(0xb8b7ad, 0.9),
  concrete: mat(0x777f81, 0.92), glass: mat(0x294958, 0.22, 0.48),
  darkGlass: mat(0x122731, 0.22, 0.5), metal: mat(0x394348, 0.36, 0.7),
  bark: mat(0x554536), leaves: mat(0x385746, 1), lamp: mat(0xffe6b3, 0.25, 0, { emissive: 0xffca80, emissiveIntensity: 1.1 }),
  skin: mat(0xb88468, 0.75), hair: mat(0x292321, 0.92), shirt: mat(0x263b45, 0.95), pants: mat(0x22282c, 0.95)
};
const box = (parent, w, h, d, material, x = 0, y = 0, z = 0) => {
  const key=[w,h,d].map(n=>Math.round(n*1000)).join(":");
  let geometry=boxGeometryCache.get(key);if(!geometry){geometry=new THREE.BoxGeometry(w,h,d);boxGeometryCache.set(key,geometry);}
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
const sphere = (parent, r, material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; parent.add(mesh); return mesh;
};
const cylinder = (parent, rTop, rBottom, h, material, x = 0, y = 0, z = 0, seg = 12) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; parent.add(mesh); return mesh;
};
const segment = (parent, a, b, radius, material) => {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const delta = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(0.05, delta.length() - radius * 2), 4, 8), material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  mesh.castShadow = true; parent.add(mesh); return mesh;
};
let randomSeed = 782341;
const rand = () => { randomSeed = (randomSeed * 1664525 + 1013904223) >>> 0; return randomSeed / 4294967296; };
const range = (a, b) => a + rand() * (b - a);

const boxGeometryCache=new Map();
function makeGroundTexture(color, speckle) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d"); ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const v = Math.floor(range(22, 66)); ctx.fillStyle = "rgba(" + v + "," + v + "," + v + "," + range(0.025, 0.13) + ")";
    ctx.fillRect(rand() * 512, rand() * 512, range(1, 3), range(1, 3));
  }
  for (let i = 0; i < 28; i++) {
    ctx.strokeStyle = "rgba(10,12,12,.13)"; ctx.lineWidth = range(1, 2);
    const x = rand() * 512, y = rand() * 512; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + range(-20, 20), y + range(4, 45)); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas); texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), mat(0x737873, 0.96));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.22; ground.receiveShadow = true; scene.add(ground);
const roadMaterial = mat(0xffffff, 0.98, 0, { map: makeGroundTexture("#292f31", true) });
const sidewalkNSMaterial = M.sidewalk.clone();
const sidewalkEWMaterial = M.sidewalk.clone();
const staticColliders = [];
const COLLIDER_GRID_CELL=64;
let staticColliderGrid=null;
function invalidateStaticColliderGrid(){staticColliderGrid=null;}
function addStaticCollider(collider){staticColliders.push(collider);invalidateStaticColliderGrid();return collider;}
function removeStaticCollider(collider){
  const index=staticColliders.indexOf(collider);
  if(index>=0){staticColliders.splice(index,1);invalidateStaticColliderGrid();}
}
function rebuildStaticColliderGrid(){
  const grid=new Map();
  for(const collider of staticColliders){
    const minX=Math.floor((collider.x-collider.hw)/COLLIDER_GRID_CELL);
    const maxX=Math.floor((collider.x+collider.hw)/COLLIDER_GRID_CELL);
    const minZ=Math.floor((collider.z-collider.hd)/COLLIDER_GRID_CELL);
    const maxZ=Math.floor((collider.z+collider.hd)/COLLIDER_GRID_CELL);
    for(let gx=minX;gx<=maxX;gx++)for(let gz=minZ;gz<=maxZ;gz++){
      const key=gx+":"+gz;
      let bucket=grid.get(key);if(!bucket){bucket=[];grid.set(key,bucket);}
      bucket.push(collider);
    }
  }
  staticColliderGrid=grid;
}
function getNearbyStaticColliders(x,z,range=16){
  if(!staticColliderGrid)rebuildStaticColliderGrid();
  const minX=Math.floor((x-range)/COLLIDER_GRID_CELL),maxX=Math.floor((x+range)/COLLIDER_GRID_CELL);
  const minZ=Math.floor((z-range)/COLLIDER_GRID_CELL),maxZ=Math.floor((z+range)/COLLIDER_GRID_CELL);
  const nearby=new Set();
  for(let gx=minX;gx<=maxX;gx++)for(let gz=minZ;gz<=maxZ;gz++){
    const bucket=staticColliderGrid.get(gx+":"+gz);
    if(bucket)for(const collider of bucket)nearby.add(collider);
  }
  return nearby;
}
const cameraOcclusionBoxes = [];
const buildingAnchors = [];
const parkGrassMaterial = mat(0x65745e, 0.98);
const ROAD = 20, GRID = 100, EXTENT = 700;
const TRANSIT_STOPS=[
  {id:"central",x:18,z:87},
  {id:"industrial",x:-185,z:187},
  {id:"south",x:215,z:-213}
];

function addGroundStrip(width,depth,x,z,material,y=-0.015){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),material);
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
function addBoxInstanceBatch(parent,geometry,material,entries){
  if(!entries.length)return null;
  const mesh=new THREE.InstancedMesh(geometry,material,entries.length);
  const dummy=new THREE.Object3D();
  for(let i=0;i<entries.length;i++){
    const e=entries[i];
    dummy.position.set(e.x,e.y,e.z);
    dummy.rotation.set(0,e.ry||0,0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i,dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
  mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);
  return mesh;
}
function addRoadsAndStreets() {
  const centreMarks=[],edgeMarks=[],zebraMarks=[];
  const centreGeometry=new THREE.BoxGeometry(5.8,0.022,0.13);
  const edgeGeometry=new THREE.BoxGeometry(12,0.018,0.11);
  const zebraGeometry=new THREE.BoxGeometry(ROAD-2,0.024,0.62);
  for(let i=-6;i<=6;i++){
    const road=i*GRID;
    addGroundStrip(ROAD,1450,road,0,roadMaterial,-0.105);
    addGroundStrip(1450,ROAD,0,road,roadMaterial,-0.1);
    for(const side of [-1,1]){
      const sideX=road+side*(ROAD/2+3),sideZ=road+side*(ROAD/2+3);
      if(Math.abs(i)<=2){
        for(let p=-96;p<=96;p+=72){
          sidewalkModuleAnchors.push({x:sideX,z:p,yaw:side>0?Math.PI:0});
          sidewalkModuleAnchors.push({x:p,z:sideZ,yaw:side>0?Math.PI/2:-Math.PI/2});
        }
      }
      addGroundStrip(6,1450,sideX,0,sidewalkNSMaterial,-0.012);
      addGroundStrip(1450,6,0,sideZ,sidewalkEWMaterial,-0.012);
      box(scene,0.24,0.24,1450,M.curb,road+side*(ROAD/2+6.15),0.06,0);
      box(scene,1450,0.24,0.24,M.curb,0,0.06,road+side*(ROAD/2+6.15));
      for(let p=-650;p<=650;p+=100){
        const x=road+side*(ROAD/2+3),z=p;
        if(rand()>0.28)addStreetFurniture(x,z);
        const hx=p,hz=road+side*(ROAD/2+3);
        if(rand()>0.66)addStreetFurniture(hx,hz);
      }
    }
    // Broken centre lines: one instanced draw call for every road in the city.
    for(let p=-680;p<=680;p+=15){
      centreMarks.push({x:road,y:0.018,z:p,ry:Math.PI/2});
      centreMarks.push({x:p,y:0.018,z:road,ry:0});
    }
    // Lane boundaries use a separate instanced batch.
    for(const side of [-1,1]){
      for(let p=-680;p<=680;p+=20){
        edgeMarks.push({x:road+side*7.6,y:0.018,z:p,ry:Math.PI/2});
        edgeMarks.push({x:p,y:0.018,z:road+side*7.6,ry:0});
      }
    }
    // Zebra crossings at every junction, with both road directions in one batch.
    for(let p=-600;p<=600;p+=100){
      for(let stripe=-3;stripe<=3;stripe++){
        const offset=p+10.4+stripe*1.08;
        zebraMarks.push({x:road,y:0.025,z:offset,ry:0});
        zebraMarks.push({x:offset,y:0.025,z:road,ry:Math.PI/2});
      }
    }
  }
  addBoxInstanceBatch(scene,centreGeometry,M.curb,centreMarks);
  addBoxInstanceBatch(scene,edgeGeometry,M.curb,edgeMarks);
  addBoxInstanceBatch(scene,zebraGeometry,M.curb,zebraMarks);
}
const dynamicStreetLights=[];
const streetLampAnchors=[];
const sidewalkModuleAnchors=[];
const streetTreeAnchors=[];
const parkTreeAnchors=[];
const trafficSignals=[];
const treeWindTime={value:0};
function createTrafficSignal(x,z,yaw,axis){
  const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=yaw;scene.add(group);
  const body=new THREE.Group();group.add(body);
  const poleMat=mat(0x3f484b,0.38,0.72);
  const housingMat=mat(0x151b1d,0.48,0.28);
  cylinder(body,0.085,0.11,3.25,poleMat,0,1.625,0,10);
  box(body,0.42,1.12,0.34,housingMat,0,3.05,0.04);
  const lampGroup=new THREE.Group();group.add(lampGroup);
  const red=mat(0x461b19,0.35,0,{emissive:0xff2118,emissiveIntensity:0.05});
  const amber=mat(0x4a3213,0.35,0,{emissive:0xffa11a,emissiveIntensity:0.04});
  const green=mat(0x163b25,0.35,0,{emissive:0x35ff75,emissiveIntensity:0.04});
  const redBulb=sphere(lampGroup,0.112,red,0,3.39,0.227);
  const amberBulb=sphere(lampGroup,0.112,amber,0,3.06,0.227);
  const greenBulb=sphere(lampGroup,0.112,green,0,2.73,0.227);
  trafficSignals.push({axis,red,amber,green,root:group,body,lampGroup,redBulb,amberBulb,greenBulb,x,z,yaw,modelLamps:{red:[],amber:[],green:[]}});
  addStaticCollider({x,z,hw:0.2,hd:0.2});
}
function trafficSignalState(axis,now){
  const phase=((now+1.5)%48+48)%48;
  if(axis==="x"){
    if(phase<18)return "green";
    if(phase<22)return "amber";
    return "red";
  }
  if(phase>=24&&phase<42)return "green";
  if(phase>=42&&phase<46)return "amber";
  return "red";
}
function updateTrafficSignals(now){
  for(const signal of trafficSignals){
    const state=trafficSignalState(signal.axis,now);
    const levels={
      red:state==="red"?1.5:0.035,
      amber:state==="amber"?1.45:0.035,
      green:state==="green"?1.45:0.035
    };
    signal.red.emissiveIntensity=levels.red;
    signal.amber.emissiveIntensity=levels.amber;
    signal.green.emissiveIntensity=levels.green;
    for(const key of ["red","amber","green"]){
      for(const material of signal.modelLamps[key]){
        if(material.emissive)material.emissiveIntensity=levels[key];
      }
    }
  }
}
function addStreetFurniture(x, z) {
  const pole = new THREE.Group(); pole.position.set(x, 0, z); scene.add(pole);
  streetLampAnchors.push({root:pole,x,z});
  cylinder(pole, 0.065, 0.09, 5.4, M.metal, 0, 2.7, 0, 8);
  box(pole,1.1,0.08,0.08,M.metal,0.45,5.25,0);
  sphere(pole, 0.16, M.lamp, 0.96, 5.1, 0);
  addStaticCollider({x,z,hw:0.18,hd:0.18});
  if(rand()>0.91){const light=new THREE.PointLight(0xffd6a2,0,34,2);light.position.set(x+0.96,5.0,z);scene.add(light);dynamicStreetLights.push(light);}
  if (rand() > 0.4) {
    const tx=x+range(-3,3),tz=z+range(-3,3),trunkH=2.3;
    const treeRoot=new THREE.Group();treeRoot.position.set(tx,0,tz);scene.add(treeRoot);
    cylinder(treeRoot,0.15,0.23,trunkH,M.bark,0,trunkH/2,0,8);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(range(1.7,2.9),1),M.leaves);
    crown.position.y=3.7;crown.castShadow=true;treeRoot.add(crown);
    streetTreeAnchors.push({root:treeRoot,x:tx,z:tz});
    addStaticCollider({x:tx,z:tz,hw:0.3,hd:0.3});
  }
}
const BUILDING_WINDOW_GEOMETRY = new THREE.BoxGeometry(1.15, 1.65, 0.06);
const BUILDING_WINDOW_MATERIALS = [mat(0x294958,0.22,0.35,{emissive:0xe0b97a,emissiveIntensity:0}),mat(0x1c3541,0.22,0.35,{emissive:0x829eaa,emissiveIntensity:0}),mat(0x536b73,0.22,0.35,{emissive:0x000000,emissiveIntensity:0})];
function makeFacadeTexture(){
  const canvas=document.createElement("canvas");canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext("2d");ctx.fillStyle="#9b9e99";ctx.fillRect(0,0,256,512);
  for(let i=0;i<18000;i++){
    const n=Math.floor(range(80,170));ctx.fillStyle="rgba("+n+","+n+","+n+","+range(.025,.12)+")";
    ctx.fillRect(rand()*256,rand()*512,range(1,3),range(1,4));
  }
  for(let y=0;y<512;y+=64){ctx.fillStyle="rgba(30,38,40,.09)";ctx.fillRect(0,y,256,2);}
  for(let x=0;x<256;x+=64){ctx.fillStyle="rgba(255,255,255,.06)";ctx.fillRect(x,0,2,512);}
  for(let i=0;i<24;i++){const x=rand()*256,y=rand()*512;ctx.strokeStyle="rgba(45,53,53,.09)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+range(-2,2),y+range(5,34));ctx.stroke();}
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
const BUILDING_FACADE_TEXTURE=makeFacadeTexture();
function makeFallbackBuilding(x, z, w, d, h, palette) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const colors = [0x727d80, 0x9a9b93, 0x5a686d, 0xa8a59a, 0x596873, 0x867c72];
  const facadeTexture = BUILDING_FACADE_TEXTURE.clone();
  facadeTexture.repeat.set(Math.max(2,w/8),Math.max(2,h/8));
  facadeTexture.needsUpdate = true;
  const shell = mat(colors[palette % colors.length], 0.9, 0.04,{map:facadeTexture,bumpMap:facadeTexture,bumpScale:0.018});
  box(g, w, h, d, shell, 0, h / 2, 0);
  box(g, w + 0.8, 0.7, d + 0.8, M.concrete, 0, 0.4, 0);
  const floors = Math.min(8, Math.max(2, Math.floor(h / 6.2)));
  const cols = Math.min(7, Math.max(2, Math.floor(w / 4.5)));
  const sideCols = Math.min(6, Math.max(2, Math.floor(d / 4.5)));
  const windowMaterial = BUILDING_WINDOW_MATERIALS[palette % BUILDING_WINDOW_MATERIALS.length];
  const windowMesh = new THREE.InstancedMesh(BUILDING_WINDOW_GEOMETRY, windowMaterial, floors * (cols + sideCols) * 2);
  const dummy = new THREE.Object3D(); let instance = 0;
  for (let f = 0; f < floors; f++) {
    const y = 3 + f * (h - 5) / floors;
    for (let c = 0; c < cols; c++) {
      const px = -w / 2 + 2 + c * (w - 4) / Math.max(1, cols - 1);
      dummy.rotation.set(0,0,0);
      dummy.position.set(px,y,-d/2-0.045);dummy.updateMatrix();windowMesh.setMatrixAt(instance++,dummy.matrix);
      dummy.position.set(px,y,d/2+0.045);dummy.updateMatrix();windowMesh.setMatrixAt(instance++,dummy.matrix);
    }
    for(let c=0;c<sideCols;c++){
      const pz=-d/2+2+c*(d-4)/Math.max(1,sideCols-1);
      dummy.rotation.set(0,Math.PI/2,0);
      dummy.position.set(-w/2-0.045,y,pz);dummy.updateMatrix();windowMesh.setMatrixAt(instance++,dummy.matrix);
      dummy.rotation.set(0,-Math.PI/2,0);
      dummy.position.set(w/2+0.045,y,pz);dummy.updateMatrix();windowMesh.setMatrixAt(instance++,dummy.matrix);
    }
    box(g, w + 0.15, 0.16, d + 0.15, M.concrete, 0, y - 1.85, 0);
  }
  windowMesh.instanceMatrix.needsUpdate = true; windowMesh.castShadow = false; windowMesh.receiveShadow = true; g.add(windowMesh);
  const storefrontGlass=mat(0x233e49,0.22,0.36);
  box(g,w*0.76,2.35,0.07,storefrontGlass,0,1.75,-d/2-0.06);
  box(g,w*0.76,2.35,0.07,storefrontGlass,0,1.75,d/2+0.06);
  box(g,w*0.76,0.18,0.16,M.metal,0,3.05,-d/2-0.08);
  box(g,w*0.76,0.18,0.16,M.metal,0,3.05,d/2+0.08);
  if (rand() > 0.35) {
    box(g, w * 0.26, 1.2, d * 0.28, M.metal, w * 0.18, h + 0.6, 0);
    cylinder(g, 0.45, 0.55, 1.5, M.concrete, -w * 0.2, h + 0.75, 0, 8);
  }
  return g;
}
function addCityBlocks() {
  addRoadsAndStreets();
  for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 6; gz++) {
    if ((gx === 0 && gz === 0) || (gx === 0 && gz === -1) || (gx === 2 && gz === -2) || (gx === 1 && gz === 0) || (gx === -2 && gz === 0) || (gx === -3 && gz === 2) || (gx === 3 && gz === -3) || (gx === -4 && gz === 3) || (gx === -3 && gz === -3) || (gx === 3 && gz === 3) || (gx === 4 && gz === -3) || (gx === 4 && gz === -5)) continue;
    const centerX = gx * GRID + GRID / 2, centerZ = gz * GRID + GRID / 2;
    const count = (Math.abs(gx) < 3 && Math.abs(gz) < 3) ? 1 : (rand() > 0.55 ? 2 : 1);
    for (let k = 0; k < count; k++) {
      const roll=rand();
      const central=Math.abs(gx)<3&&Math.abs(gz)<3;
      const kind=(gx===-3&&gz===-3&&k===0)?"fireStation":
        (gx===3&&gz===3&&k===0)?"policeStation":
        (gx===4&&gz===-3&&k===0)?"hospitalBuilding":
        (gx===4&&gz===1&&k===0)?"townHall":
        central&&roll>0.72?"tower":
        roll<0.15?"koreanVilla":
        roll<0.34?"mixedTenant":
        roll<0.52?"apartmentBlock":
        roll<0.67?"apartment":
        roll<0.83?"pencil":"fallback";
      const specialLandmark=kind==="fireStation"||kind==="policeStation"||kind==="hospitalBuilding";
      const x=specialLandmark?centerX:centerX+(k===0?-17:18)+range(-4,4);
      const z=specialLandmark?centerZ:centerZ+(k===0?13:-15)+range(-4,4);
      const dimensions={
        tower:[46.6,29.3,70.9],
        apartment:[42.2,18.5,63.2],
        pencil:[8.24,13.81,36.45],
        mixedTenant:[12.28,11.62,25.45],
        apartmentBlock:[30.24,17.3,22.32],
        koreanVilla:[12.59,11.9,15.67],
        townHall:[36,34,31.22],
        fireStation:[30.835,32,18.4],
        policeStation:[31.175,29.5,19.36],
        hospitalBuilding:[54,38.5,32.34]
      };
      const dims=dimensions[kind]||[range(22,36),range(20,34),range(18,62)];
      const [w,d,h]=dims;
      const fallback = makeFallbackBuilding(x, z, w, d, h, Math.floor(rand() * 6));
      const buildingCollider={x,z,hw:w/2+1,hd:d/2+1};
      buildingAnchors.push({x,z,kind,fallback,w,d,h,collider:buildingCollider,model:null,hasStorefront:kind==="fallback"&&rand()>0.38});
      addStaticCollider(buildingCollider);cameraOcclusionBoxes.push(buildingCollider);
    }
  }
  // Central public square with grass, planters, paths and seating.
  const park = new THREE.Group(); park.position.set(0, 0, 0); scene.add(park);
  box(park, 62, 0.18, 62, parkGrassMaterial, 0, -0.02, 0);
  box(park, 4, 0.09, 62, M.sidewalk, 0, 0.08, 0); box(park, 62, 0.09, 4, M.sidewalk, 0, 0.08, 0);
  for (let i = 0; i < 16; i++) {
    const x = range(-27, 27), z = range(-27, 27);
    if (Math.abs(x) < 4 || Math.abs(z) < 4) continue;
    const treeRoot=new THREE.Group();treeRoot.position.set(x,0,z);park.add(treeRoot);
    cylinder(treeRoot,0.18,0.28,2.4,M.bark,0,1.2,0,8);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(range(1.6,2.5),1),M.leaves);
    crown.position.y=3.5;crown.castShadow=true;treeRoot.add(crown);
    parkTreeAnchors.push({root:treeRoot,x,z});
    addStaticCollider({x,z,hw:0.32,hd:0.32});
  }
  for (let i = -2; i <= 2; i++) {
    const bench = new THREE.Group(); bench.position.set(i * 10, 0, 25); park.add(bench);
    box(bench, 2.2, 0.15, 0.65, mat(0x795d3f), 0, 0.55, 0);
    box(bench, 2.2, 0.65, 0.14, mat(0x795d3f), 0, 0.9, 0.25);
    for (const x of [-0.8, 0.8]) cylinder(bench, 0.05, 0.05, 0.5, M.metal, x, 0.25, 0, 8);
    addStaticCollider({x:i*10,z:25,hw:1.15,hd:0.55});
  }
}

addCityBlocks();

const facilityGroups=[];
function createFacilityInterior(kind){
  const anchor=buildingAnchors.find(item=>item.kind===kind);
  if(!anchor)return null;
  const title={
    hospitalBuilding:"Hospital Alameda",
    townHall:"Prefeitura de Alameda",
    fireStation:"Quartel de Bombeiros",
    policeStation:"Delegacia Central"
  }[kind]||"Serviço Público";
  const room=new THREE.Group();room.position.set(anchor.x,0,anchor.z);scene.add(room);room.visible=false;
  const width=34,depth=26,height=7;
  const plaster=mat(kind==="hospitalBuilding"?0xd1d8d5:kind==="townHall"?0xb9b9ac:0x707a7a,0.92);
  const floor=mat(kind==="hospitalBuilding"?0x8d9c9a:0x696f70,0.96);
  const trim=mat(0x39464a,0.58,0.28);
  const glass=mat(0x35505a,0.2,0.26);
  box(room,width,0.22,depth,floor,0,0.02,0);
  box(room,width,height,0.28,plaster,0,height/2,depth/2);
  box(room,0.28,height,depth,plaster,-width/2,height/2,0);
  box(room,0.28,height,depth,plaster,width/2,height/2,0);
  box(room,11,height,0.28,plaster,-11,height/2,-depth/2);
  box(room,11,height,0.28,plaster,11,height/2,-depth/2);
  box(room,width,0.28,depth,trim,0,height,0);
  box(room,8,0.15,0.32,M.concrete,0,0.08,-depth/2);
  const frontDoor=new THREE.Group();frontDoor.position.set(0,0,-depth/2+0.16);room.add(frontDoor);
  box(frontDoor,3.4,3.8,0.12,glass,-2.25,1.9,0);
  box(frontDoor,3.4,3.8,0.12,glass,2.25,1.9,0);
  box(frontDoor,0.12,3.8,0.18,trim,0,1.9,0);
  box(room,width-3,0.12,0.12,trim,0,4.2,-depth/2-0.07);
  for(const x of [-12,-4,4,12]){
    const lamp=new THREE.PointLight(kind==="hospitalBuilding"?0xe4f0eb:0xffdfae,7,18);
    lamp.position.set(x,5.8,0);room.add(lamp);
    const panel=box(room,2.4,0.08,1.2,mat(0xd8ded9,0.6),x,6.65,0);
  }
  box(room,8.6,0.18,2.2,trim,6,0.14,-6.5);
  box(room,8.2,1.25,1.8,plaster,6,0.85,-6.5);
  box(room,5.2,0.12,0.12,glass,6,1.58,-7.45);
  for(const x of [-10,-5,5,10]){
    box(room,2.1,0.18,0.8,trim,x,0.52,5.5);
    box(room,2.1,0.72,0.15,plaster,x,0.95,5.82);
  }
  if(kind==="hospitalBuilding"){
    for(const x of [-9,0,9]){
      box(room,3.5,0.22,6,mat(0xdce2df),x,0.5,2.8);
      box(room,3.5,0.1,1.3,mat(0x637f86),x,1.25,4.7);
      box(room,0.16,1.6,0.16,trim,x-1.45,1.0,2.8);
      box(room,0.16,1.6,0.16,trim,x+1.45,1.0,2.8);
    }
    for(const z of [-1,1,3])box(room,2.8,1.7,0.12,glass,12,1.0,z);
    setFacilitySign(room,"ATENDIMENTO • RECEPÇÃO",0,4.2,-12.9);
  }else if(kind==="townHall"){
    box(room,8,2.1,1.2,mat(0x46565b),0,1.1,4.7);
    box(room,12,2.3,0.18,glass,0,4.3,12.9);
    for(const x of [-8,-4,4,8])box(room,1.6,1.2,0.8,trim,x,0.7,-1);
    setFacilitySign(room,"PREFEITURA • SERVIÇO AO CIDADÃO",0,4.2,-12.9);
  }else if(kind==="fireStation"){
    box(room,17,4.9,0.18,trim,0,2.45,12.9);
    for(const x of [-6,0,6])box(room,4.6,4.4,0.12,mat(0x9aa8a7,0.4,0.3),x,2.35,12.75);
    for(const x of [-12,-8,8,12]){
      box(room,1.8,2.6,1.2,mat(0x4c5555),x,1.3,-1);
      box(room,1.7,0.1,1.25,trim,x,2.55,-1);
    }
    setFacilitySign(room,"CORPO DE BOMBEIROS",0,4.2,-12.9);
  }else{
    box(room,12,1.2,2.2,mat(0x59666a),0,0.8,5.8);
    box(room,8,3.1,0.16,glass,0,3.1,12.8);
    for(const x of [-10,-5,5,10])box(room,2.5,0.2,0.8,trim,x,0.5,-2.5);
    setFacilitySign(room,"ATENDIMENTO • DELEGACIA",0,4.2,-12.9);
  }
  const interiorColliders=[
    {x:anchor.x-width/2,z:anchor.z,hw:0.28,hd:depth/2},
    {x:anchor.x+width/2,z:anchor.z,hw:0.28,hd:depth/2},
    {x:anchor.x,z:anchor.z+depth/2,hw:width/2,hd:0.28},
    {x:anchor.x-11,z:anchor.z-depth/2,hw:5.5,hd:0.28},
    {x:anchor.x+11,z:anchor.z-depth/2,hw:5.5,hd:0.28},
    {x:anchor.x+6,z:anchor.z-6.5,hw:4.4,hd:1.2}
  ];
  const facility={
    id:kind==="hospitalBuilding"?"hospital":kind==="townHall"?"cityHall":kind==="fireStation"?"fireStation":"policeStation",
    kind,title,anchor,room,interiorColliders,
    entry:{x:anchor.x,z:anchor.z-anchor.d/2-7},
    spawn:{x:anchor.x-4,z:anchor.z-5}
  };
  facilityGroups.push(facility);return facility;
}
function setFacilitySign(parent,label,x,y,z){
  const board=box(parent,10,0.85,0.16,mat(0x35464a),x,y,z);
  const signText=mat(0xe8ddc4,0.8,0.04,{emissive:0x282318,emissiveIntensity:0.08});
  box(parent,8,0.12,0.035,signText,x,y,z-0.1);
  return board;
}
createFacilityInterior("hospitalBuilding");
createFacilityInterior("townHall");
createFacilityInterior("fireStation");
createFacilityInterior("policeStation");

const shopDefs = [
  { id:"market", title:"Mercado Alameda", type:"market", x:42, z:-42, color:0x537567 },
  { id:"garage", title:"Oficina Central", type:"garage", x:142, z:42, color:0x596a76 },
  { id:"clothing", title:"Ateliê Urbano", type:"clothing", x:-142, z:-42, color:0x765d68 },
  { id:"fuel", title:"Posto Alameda", type:"fuel", x:-350, z:350, color:0x626c68 },
  { id:"dealer", title:"Concessionária Alameda", type:"dealer", x:450, z:-450, color:0x4d6878 }
];
const shopGroups = [];
function makeShopShell(def) {
  const g = new THREE.Group(); g.position.set(def.x, 0, def.z); scene.add(g);
  box(g, 22, 6, 16, mat(def.color), 0, 3, 0);
  box(g, 18, 3.5, 0.16, M.glass, 0, 2.2, -8.1);
  box(g, 20, 0.4, 17, M.concrete, 0, 0.2, 0);
  box(g, 7.5, 0.8, 0.22, mat(0xe3d4b4, 0.65, 0.05, { emissive:0x46351f, emissiveIntensity:0.12 }), 0, 5.4, -8.2);
  const interior = new THREE.Group(); interior.position.copy(g.position); scene.add(interior); interior.visible = false;
  box(interior, 21, 0.2, 15, mat(0x707775), 0, 0.1, 0);
  box(interior,21,4.6,0.18,mat(0x7b807e),0,2.3,5.4);
  box(interior,7,4.6,0.18,mat(0x7b807e),-7,2.3,-5.4);
  box(interior,7,4.6,0.18,mat(0x7b807e),7,2.3,-5.4);
  box(interior,0.18,4.6,15,mat(0x7b807e),-10.5,2.3,0);
  box(interior,0.18,4.6,15,mat(0x7b807e),10.5,2.3,0);
  box(interior,7,0.2,0.3,M.concrete,0,0.1,-5.4);
  for (let z = -4; z <= 4; z += 2.6) {
    box(interior, 1, 2.1, 0.75, M.metal, -7.2, 1.25, z);
    box(interior, 1, 2.1, 0.75, M.metal, -4.2, 1.25, z);
    for (let y = 0.75; y < 2.2; y += 0.55) {
      box(interior, 1.3, 0.09, 0.82, M.curb, -7.2, y, z);
      box(interior, 1.3, 0.09, 0.82, M.curb, -4.2, y, z);
    }
  }
  box(interior, 3.2, 1.1, 1.2, mat(0x343f43), 5.8, 0.65, -4.2);
  for (let x = -5; x <= 5; x += 2) {
    const lamp = new THREE.PointLight(0xffdfaa, 12, 13); lamp.position.set(x, 3.7, 0); interior.add(lamp);
  }
  const sign = document.createElement("div"); sign.className = "world-label"; sign.textContent = def.title; app.appendChild(sign);
  let clerk=null;
  if(def.type!=="fuel"){
    const clerkActor=makeFallbackHumanoid(interior,def.type==="garage"?0x52616c:def.type==="clothing"?0x6c5062:0x506b5e,0xb88468);
    clerk=clerkActor.root;clerk.position.set(5.55,0,-3.2);clerk.rotation.y=Math.PI;
  }
  const exteriorColliders=def.type!=="fuel"?[
    {x:def.x-10.9,z:def.z,hw:0.4,hd:8.1},
    {x:def.x+10.9,z:def.z,hw:0.4,hd:8.1},
    {x:def.x,z:def.z+7.9,hw:10.9,hd:0.4},
    {x:def.x-7,z:def.z-7.9,hw:3.5,hd:0.4},
    {x:def.x+7,z:def.z-7.9,hw:3.5,hd:0.4}
  ]:[];
  for(const collider of exteriorColliders)addStaticCollider(collider);
  const interiorColliders=[
    {x:def.x-10.5,z:def.z,hw:0.22,hd:7.5},
    {x:def.x+10.5,z:def.z,hw:0.22,hd:7.5},
    {x:def.x,z:def.z+5.4,hw:10.5,hd:0.22},
    {x:def.x-7,z:def.z-5.4,hw:3.5,hd:0.22},
    {x:def.x+7,z:def.z-5.4,hw:3.5,hd:0.22},
    {x:def.x-7.2,z:def.z-4,hw:0.7,hd:0.5},
    {x:def.x-7.2,z:def.z-1.4,hw:0.7,hd:0.5},
    {x:def.x-7.2,z:def.z+1.2,hw:0.7,hd:0.5},
    {x:def.x-7.2,z:def.z+3.8,hw:0.7,hd:0.5},
    {x:def.x-4.2,z:def.z-4,hw:0.7,hd:0.5},
    {x:def.x-4.2,z:def.z-1.4,hw:0.7,hd:0.5},
    {x:def.x-4.2,z:def.z+1.2,hw:0.7,hd:0.5},
    {x:def.x-4.2,z:def.z+3.8,hw:0.7,hd:0.5},
    {x:def.x+5.6,z:def.z-4.2,hw:1.8,hd:0.7}
  ];
  shopGroups.push({ ...def, root:g, interior, sign, clerk, clerkMixer:null, exteriorColliders, interiorColliders, walkable:def.type!=="fuel" });
}
shopDefs.forEach(makeShopShell);
const worldLabelData = { market: $("#store-panel") };

function makeFallbackHumanoid(parent, clothingColor = 0x263b45, skinColor = 0xb88468) {
  const root = new THREE.Group(); parent.add(root);
  const shirt = mat(clothingColor, 0.88), pants = mat(0x22282c, 0.92), skin = mat(skinColor, 0.78);
  const shoe = mat(0x151a1c, 0.9), hair = mat(0x292321, 0.95);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.235, 0.46, 5, 12), shirt);
  torso.userData.clothing=true;torso.position.y = 1.19; torso.castShadow = true; root.add(torso);
  cylinder(root,0.09,0.1,0.14,skin,0,1.54,0,10);
  const head = sphere(root,0.215,skin,0,1.78,0.015); head.scale.set(0.88,1.08,0.91);
  const hairCap = sphere(root,0.219,hair,0,1.91,-0.005); hairCap.scale.set(0.9,0.55,0.94);
  sphere(root,0.036,skin,0.205,1.83,0.02);
  const eyeMat = mat(0x191b1d,0.35);
  sphere(root,0.021,eyeMat,-0.075,1.80,0.205); sphere(root,0.021,eyeMat,0.075,1.80,0.205);
  const nose = sphere(root,0.035,skin,0,1.735,0.21); nose.scale.set(0.65,0.9,0.7);
  const arms = [];
  for (const side of [-1,1]) {
    const pivot = new THREE.Group(); pivot.position.set(side*0.31,1.43,0); root.add(pivot);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085,0.34,4,9),shirt);
    upper.userData.clothing=true;upper.position.y=-0.23; upper.rotation.z=side*-0.08; upper.castShadow=true; pivot.add(upper);
    const hand = sphere(pivot,0.082,skin,0,-0.49,0.01);
    arms.push(pivot);
  }
  const legs = [];
  for (const side of [-1,1]) {
    const pivot = new THREE.Group(); pivot.position.set(side*0.125,0.84,0); root.add(pivot);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105,0.34,4,9),pants);
    thigh.position.y=-0.22; thigh.castShadow=true; pivot.add(thigh);
    const footwear = new THREE.Mesh(new THREE.CapsuleGeometry(0.085,0.17,3,8),shoe);
    footwear.rotation.x=Math.PI/2; footwear.position.set(0,-0.49,0.065); footwear.castShadow=true; pivot.add(footwear);
    legs.push(pivot);
  }
  return {root,arms,legs,torso,head};
}
const player = new THREE.Group(); scene.add(player); player.position.set(12, 0, 40);
const playerFallbackActor = makeFallbackHumanoid(player,0x263b45,0xb88468);
const playerFallback = playerFallbackActor.root;
const pLegs = playerFallbackActor.legs;
const pArms = playerFallbackActor.arms;
let playerActor = { mixer:null, actions:{}, current:"idle" };
const people = [], storyActors = [], vehicles = [];
let playerSpeed=0,cameraYaw=Number.isFinite(savedGame?.cameraYaw)?savedGame.cameraYaw:0,cameraPitch=0.13,vehicleCameraOffset=0;
let started=false,paused=false,insideStore=null,insideFacility=null,facilityReturnPosition=null,inVehicle=false,activeVehicle=null,busPassenger=null,busPassengerBoardStop=null,busPassengerExitStop=null,cameraMode=0;
let money=Number.isFinite(savedGame?.money)?Math.max(0,savedGame.money):350;
let energy=Number.isFinite(savedGame?.energy)?THREE.MathUtils.clamp(savedGame.energy,0,100):100;
let missionStage=Number.isInteger(savedGame?.missionStage)?Math.max(0,savedGame.missionStage):0;
let missionIndex=Number.isInteger(savedGame?.missionIndex)?THREE.MathUtils.clamp(savedGame.missionIndex,0,4):0;
let sideMission=savedGame?.sideMission&&["civicRoute","transitCheck","lostProperty","hydrantCheck"].includes(savedGame.sideMission.id)?{id:savedGame.sideMission.id,stage:THREE.MathUtils.clamp(Number(savedGame.sideMission.stage)||0,0,savedGame.sideMission.id==="lostProperty"?2:3)}:null;
let toastTime=0,footstepTime=0,saveTimer=0;
let dialogueOpen=false,dialogueLines=[],dialogueIndex=0,dialogueOnComplete=null;
if(savedGame?.player&&Number.isFinite(savedGame.player.x)&&Number.isFinite(savedGame.player.z)){
  player.position.set(savedGame.player.x,0,savedGame.player.z);
  if(Number.isFinite(savedGame.player.yaw))player.rotation.y=savedGame.player.yaw;
}
function saveGameState(){
  if(!started&&!hasSave)return;
  const safePosition=busPassenger&&busPassengerBoardStop?busPassengerBoardStop:
    insideFacility&&facilityReturnPosition?facilityReturnPosition:
    insideStore&&insideStore.returnPosition?insideStore.returnPosition:player.position;
  let px=safePosition.x,pz=safePosition.z;
  let vehicleState=null;
  if(inVehicle&&activeVehicle){
    lastUsedVehicleIndex=vehicles.indexOf(activeVehicle);
    const angle=activeVehicle.root.rotation.y;
    px=activeVehicle.root.position.x+Math.cos(angle)*2.6;
    pz=activeVehicle.root.position.z-Math.sin(angle)*2.6;
  }
  const vehicleRecord=(vehicle,index)=>({
    index,x:vehicle.root.position.x,z:vehicle.root.position.z,
    yaw:vehicle.root.rotation.y,fuel:vehicle.fuel,health:vehicle.health,
    upgrades:{...vehicle.upgrades},paintHex:vehicle.paintHex
  });
  const parkedVehicle=Number.isInteger(lastUsedVehicleIndex)?vehicles[lastUsedVehicleIndex]:null;
  if(parkedVehicle)vehicleState=vehicleRecord(parkedVehicle,lastUsedVehicleIndex);
  const persistentVehicles=vehicles
    .map((vehicle,index)=>!vehicle.ai&&!vehicle.forSale?vehicleRecord(vehicle,index):null)
    .filter(Boolean);
  const state={
    version:1,money,energy,missionIndex,missionStage,sideMission,cameraYaw,
    lastUsedVehicleIndex,
    player:{x:px,z:pz,yaw:player.rotation.y},
    vehicle:vehicleState,vehicles:persistentVehicles,savedAt:Date.now()
  };
  try{
    localStorage.setItem("gc2-save",JSON.stringify(state));
    savedGame=state;hasSave=true;
    const startButton=$("#start");if(startButton&&!started)setText("#start",t("resumeSave"));
  }catch(error){console.warn("Não foi possível salvar a campanha.",error);}
}
const missionMarker = new THREE.Group();
const markerRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.13, 10, 32), mat(0xf0bd57, 0.32, 0.2, { emissive:0x9f661e, emissiveIntensity:0.65 }));
markerRing.rotation.x = Math.PI / 2; markerRing.position.y = 0.22; missionMarker.add(markerRing);
const markerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.75, 7.2, 12, 1, true), new THREE.MeshBasicMaterial({ color:0xffc75e, transparent:true, opacity:0.18, side:THREE.DoubleSide }));
markerBeam.position.y = 3.6; missionMarker.add(markerBeam); scene.add(missionMarker);

function addCapsuleBetween(parent,start,end,radius,material){
  const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end);
  const delta=b.clone().sub(a),length=delta.length();
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(radius,Math.max(0.02,length-radius*2),4,8),material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  mesh.castShadow=true;parent.add(mesh);return mesh;
}
function makeSeatedDriver(parent,bike=false,seatSide=-0.4,clothingColor=null,skinHex=0xb88468,hairHex=0x292321){
  const driver=new THREE.Group();driver.name="seated-driver";parent.add(driver);
  const x=bike?0:seatSide,baseY=bike?0.72:0.68,front=0.18;
  const shirt=mat(clothingColor??(bike?0x32434b:0x3a4a52),0.9);
  const trousers=mat(0x22292c,0.95),skin=mat(skinHex,0.82),hair=mat(hairHex,0.95);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.22,0.36,4,10),shirt);
  torso.position.set(x,baseY+0.24,front);torso.rotation.x=-0.2;torso.castShadow=true;driver.add(torso);
  cylinder(driver,0.065,0.075,0.12,skin,x,baseY+0.52,front+0.035,10);
  const headRoot=new THREE.Group();headRoot.position.set(x,baseY+0.62,front+0.06);driver.add(headRoot);
  const head=sphere(headRoot,0.145,skin,0,0,0);head.scale.set(0.93,1.07,0.94);
  if(bike){
    const helmet=mat(0x26333a,0.36,0.42);
    const helmetShell=sphere(headRoot,0.165,helmet,0,0.065,-0.012);helmetShell.scale.set(1.04,0.88,1.1);
    const visor=box(headRoot,0.19,0.055,0.025,mat(0x17242a,0.14,0.56),0,-0.01,0.135);
    visor.rotation.x=-0.08;
    box(headRoot,0.21,0.025,0.035,mat(0x161c20,0.38,0.32),0,-0.06,0.13);
  }else{
    const hairCap=sphere(headRoot,0.15,hair,0,0.09,-0.005);hairCap.scale.set(1,0.58,1.02);
    const eyes=mat(0x191b1d,0.42);
    sphere(headRoot,0.014,eyes,-0.052,0.015,0.134);
    sphere(headRoot,0.014,eyes,0.052,0.015,0.134);
    sphere(headRoot,0.023,skin,0,-0.025,0.145);
    sphere(headRoot,0.025,skin,-0.145,-0.01,0);
    sphere(headRoot,0.025,skin,0.145,-0.01,0);
    if((hairHex%5)===1){
      const beard=sphere(headRoot,0.11,mat(hairHex,0.95),0,-0.105,0.075);
      beard.scale.set(0.82,0.45,0.62);
    }
  }
  const makeArm=(side)=>{
    const pivot=new THREE.Group();pivot.position.set(x+side*0.13,baseY+0.28,front);driver.add(pivot);
    const elbow=[side*0.075,-0.075,0.16],wrist=[side*0.105,-0.17,0.35];
    addCapsuleBetween(pivot,[0,0,0],elbow,0.066,shirt);
    sphere(pivot,0.073,shirt,elbow[0],elbow[1],elbow[2]);
    addCapsuleBetween(pivot,elbow,wrist,0.057,shirt);
    sphere(pivot,0.058,skin,wrist[0],wrist[1],wrist[2]);
    return pivot;
  };
  const armL=makeArm(-1),armR=makeArm(1);
  const hipY=baseY+0.04,kneeY=baseY-0.12,ankleY=baseY-0.25;
  addCapsuleBetween(driver,[x-0.12,hipY,front-0.015],[x-0.16,kneeY,front+0.27],0.09,trousers);
  addCapsuleBetween(driver,[x-0.16,kneeY,front+0.27],[x-0.16,ankleY,front+0.12],0.072,trousers);
  addCapsuleBetween(driver,[x+0.12,hipY,front-0.015],[x+0.16,kneeY,front+0.27],0.09,trousers);
  addCapsuleBetween(driver,[x+0.16,kneeY,front+0.27],[x+0.16,ankleY,front+0.12],0.072,trousers);
  if(!bike&&Math.abs(seatSide+0.4)<0.02){
    const belt=mat(0x171e21,0.82,0.18);
    addCapsuleBetween(driver,[x-0.17,baseY+0.4,front+0.06],[x+0.12,baseY-0.05,front+0.02],0.025,belt);
  }
  driver.userData.steeringArms=true;
  driver.userData.armL=armL;driver.userData.armR=armR;driver.userData.head=headRoot;
  return driver;
}
const VEHICLE_PAINT_COLORS={paintBlue:0x28658d,paintRed:0x9c3034,paintSilver:0xb8c1c5,paintBlack:0x20282d};
function applyVehiclePaint(vehicle,color){
  if(!vehicle||!Number.isFinite(color))return;
  vehicle.paintHex=color;
  for(const material of vehicle.paintMaterials||[])if(material?.color)material.color.setHex(color);
}
function applyVehicleUpgrades(vehicle){
  if(!vehicle?.baseStats)return;
  const engine=THREE.MathUtils.clamp(Number(vehicle.upgrades?.engine)||0,0,2);
  const handling=THREE.MathUtils.clamp(Number(vehicle.upgrades?.handling)||0,0,2);
  vehicle.upgrades={engine,handling};
  vehicle.maxForwardSpeed=vehicle.baseStats.maxForwardSpeed*(1+engine*0.075);
  vehicle.engineAcceleration=vehicle.baseStats.engineAcceleration*(1+engine*0.18);
  vehicle.lateralGrip=vehicle.baseStats.lateralGrip*(1+handling*0.2);
  vehicle.brakeAcceleration=vehicle.baseStats.brakeAcceleration*(1+handling*0.14);
}
function makeVehicle(kind, x, z, angle, ai = false, axis = "x", dir = 1, variant = "sedan") {
  const root = new THREE.Group(); scene.add(root); root.position.set(x, 0, z); root.rotation.y = angle;
  const chassis = new THREE.Group(); root.add(chassis);
  const fallback = new THREE.Group(); chassis.add(fallback);
  const paint = mat([0x273e4b,0x8a3430,0x9fa7a7,0x22262a,0x8a744f,0x3f6558][vehicles.length % 6], 0.26, 0.58);
  const isBike=kind==="bike",isBus=kind==="bus";
  const bodyW=isBike?0.65:isBus?2.49:2.05;
  const bodyL=isBike?2:isBus?11:variant==="fireTruck"?10.53:variant==="ambulance"?7.29:variant==="deliveryVan"?5.95:variant==="police"?5.22:variant==="pickup"?5.3:variant==="minivan"?5.15:variant==="hatchback"?4.1:variant==="suv"?4.65:variant==="taxi"?4.7:4.91;
  if (kind === "bike") {
    const wheelMat = mat(0x111416, 0.95);
    for (const zz of [-0.74, 0.74]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 18), wheelMat);
      wheel.rotation.y = Math.PI / 2; wheel.position.set(0, 0.35, zz); fallback.add(wheel);
    }
    box(fallback, 0.32, 0.34, 1.05, paint, 0, 0.75, 0);
    box(fallback, 0.42, 0.15, 0.5, M.darkGlass, 0, 1.0, -0.1);
  } else if(isBus){
    box(fallback,bodyW,2.55,bodyL,paint,0,1.48,0);
    box(fallback,2.48,0.9,1.25,M.darkGlass,0,2.28,5.25);
    box(fallback,2.45,0.78,0.12,M.darkGlass,0,2.0,-5.96);
    const glass=mat(0x29434d,0.2,0.34);
    for(const side of [-1,1]){
      for(let z=-4.4;z<=3.7;z+=1.55)box(fallback,0.055,0.84,1.25,glass,side*1.34,1.95,z);
      box(fallback,0.06,1.85,0.95,glass,side*1.34,1.35,0.5);
    }
    const busSeatMat=mat(0x43545a,0.88);
    for(const row of [-3.7,-1.7,0.3,2.3]){
      for(const side of [-1,1]){
        box(fallback,0.5,0.14,0.52,busSeatMat,side*0.72,0.82,row);
        box(fallback,0.5,0.58,0.14,busSeatMat,side*0.72,1.12,row-0.22);
      }
    }
    const wheelMat=mat(0x101315,0.98);
    for(const side of [-1,1])for(const z of [-3.9,3.85]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.48,0.48,0.28,18),wheelMat);
      wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.28,0.48,z);fallback.add(wheel);
    }
    box(fallback,2.2,0.1,10.8,M.concrete,0,2.78,0);
    box(fallback,2.7,0.12,0.2,M.lamp,0,1.65,5.98);
    const busTailMat=mat(0x641e1b,0.35,0.08,{emissive:0xff2118,emissiveIntensity:0.18});
    box(fallback,2.7,0.12,0.2,busTailMat,0,1.65,-5.98);
    const busDoorFrame=mat(0x263237,0.42,0.58),busDoorGlass=mat(0x18343d,0.18,0.38,{transparent:true,opacity:0.72});
    box(fallback,0.08,2.05,0.08,busDoorFrame,1.36,1.32,3.62);
    box(fallback,0.08,2.05,0.08,busDoorFrame,1.36,1.32,4.7);
    box(fallback,0.08,0.08,1.12,busDoorFrame,1.36,2.33,4.16);
    const busDoorPanels=[
      {mesh:box(fallback,0.065,1.94,0.52,busDoorGlass,1.36,1.32,3.91),closedZ:3.91,offset:-0.4},
      {mesh:box(fallback,0.065,1.94,0.52,busDoorGlass,1.36,1.32,4.43),closedZ:4.43,offset:0.4}
    ];
    fallback.userData.busDoorPanels=busDoorPanels;
    fallback.userData.brakeLights=[busTailMat];
  } else {
    box(fallback,bodyW,0.68,bodyL,paint,0,0.64,0);
    box(fallback,1.7,0.62,2.4,M.darkGlass,0,1.22,-0.05);
    const wheelMat=mat(0x101315,0.98);
    for(const xx of [-0.98,0.98])for(const zz of [-1.45,1.45]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.36,0.22,16),wheelMat);
      wheel.rotation.z=Math.PI/2;wheel.position.set(xx,0.36,zz);fallback.add(wheel);
    }
    const brakeLights=[];
    for(const xx of [-0.7,0.7]){
      box(fallback,0.35,0.18,0.08,M.lamp,xx,0.68,2.42);
      const tailMat=mat(0x641e1b,0.35,0.08,{emissive:0xff2118,emissiveIntensity:0.18});
      const tail=box(fallback,0.35,0.16,0.08,tailMat,xx,0.7,-2.42);
      brakeLights.push(tailMat);
    }
    fallback.userData.brakeLights=brakeLights;
  }
  const driver = makeSeatedDriver(chassis, isBike);driver.visible=ai;
  if(isBus)driver.position.z=4.75;
  const passengers=[];
  if(isBus){
    const clothing=[0x536b75,0x6b5a4a,0x4b6655,0x66546b,0x8a6b4d,0x3f5867,0x71645a,0x496568];
    const skins=[0xb88468,0x9b6b4f,0xd2a17f,0x80543e,0xc28c70,0x6f4938,0xb9795d,0xdab08f];
    const hairColors=[0x292321,0x1f252a,0x564031,0x8c7650,0x332b2a,0x17191b,0x75543b,0x403d3a];
    let passengerIndex=0;
    for(const row of [-3.7,-1.7,0.3,2.3]){
      for(const side of [-1,1]){
        const index=passengerIndex++;
        const passenger=makeSeatedDriver(chassis,false,side*0.72,clothing[index%clothing.length],skins[index%skins.length],hairColors[index%hairColors.length]);
        passenger.scale.setScalar(0.82);
        passenger.position.z=row;
        passenger.userData.headYaw=Math.sin(index*1.7)*0.12;
        passengers.push(passenger);
      }
    }
  }
  const car = {
    root,chassis,kind,variant,fallback,driver,passengers,ai,axis,dir,
    brakeLights:fallback.userData.brakeLights||[],headlights:[],wipers:[],emergency:["police","ambulance","fireTruck"].includes(variant),sirenActive:false,sirenAudio:null,sirenLights:[],paintMaterials:[paint],paintHex:paint.color.getHex(),turnIndicatorLights:{left:[],right:[]},turnSignal:"off",turnSignalHold:0,
    speed:ai?(isBus?range(6,9):range(7,12)):0,
    aiCruiseSpeed:ai?(isBus?range(8,11):range(9,14)):0,
    velocity:new THREE.Vector3(),steeringAngle:0,
    wheelBase:isBike?1.32:isBus?6.1:variant==="fireTruck"?5.7:variant==="ambulance"?4.1:variant==="deliveryVan"?3.45:variant==="police"?2.9:variant==="pickup"?3.25:2.72,
    maxForwardSpeed:isBike?24:isBus?27:variant==="fireTruck"?25:variant==="ambulance"?31:variant==="deliveryVan"?30:variant==="police"?38:42,
    maxReverseSpeed:isBike?5.5:isBus?4.5:9,
    engineAcceleration:isBike?5.0:isBus?2.4:variant==="fireTruck"?2.5:variant==="ambulance"?3.2:variant==="deliveryVan"?2.9:3.5,
    reverseAcceleration:isBike?2.8:isBus?1.3:2.1,
    brakeAcceleration:isBike?10.5:isBus?8.2:9.2,
    rollingResistance:0.48,airDrag:0.017,
    lateralGrip:isBike?5.5:isBus?6.2:8.5,
    halfW:isBike?0.56:isBus?1.34:variant==="fireTruck"?1.68:variant==="ambulance"?1.34:variant==="deliveryVan"?1.3:1.18,
    halfL:isBike?1.28:isBus?5.6:variant==="fireTruck"?5.45:variant==="ambulance"?3.78:variant==="deliveryVan"?3.1:variant==="police"?2.72:variant==="pickup"?2.8:variant==="minivan"?2.72:variant==="hatchback"?2.1:variant==="suv"?2.45:2.55,
    wheelRadius:isBike?0.34:isBus?0.48:0.36,
    health:100,fuel:100,wheels:[],wheelSpin:0,damageFx:null,sprayFx:null,damageVisualHealth:100,steeringParts:[],steeringWheel:null,steeringWheelRest:null,parked:!ai,model:null,doors:[],busDoorNodes:[],busDoorPanels:fallback.userData.busDoorPanels||[],busDoorOpen:0,driverDoor:null,driverDoorRest:null,doorAngle:0,doorTarget:0,doorCloseTimer:0
  };
  car.baseStats={
    maxForwardSpeed:car.maxForwardSpeed,engineAcceleration:car.engineAcceleration,
    lateralGrip:car.lateralGrip,brakeAcceleration:car.brakeAcceleration
  };
  car.upgrades={engine:0,handling:0};
  applyVehicleUpgrades(car);
  for(const side of [-1,1]){
    const direction=side<0?"left":"right";
    for(const z of [bodyL*0.43,-bodyL*0.43]){
      const indicatorMat=mat(0x5b3815,0.36,0.05,{emissive:0xff9a24,emissiveIntensity:0.025});
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.09,0.12),indicatorMat);
      lamp.position.set(side*(bodyW*0.48),isBus?1.28:0.69,z);
      lamp.castShadow=false;car.chassis.add(lamp);
      car.turnIndicatorLights[direction].push(indicatorMat);
    }
  }
  if(kind!=="bike"){
    const count=isBus?1:2;
    for(let i=0;i<count;i++){
      const side=count===1?0:(i===0?-1:1);
      const pivot=new THREE.Group();
      pivot.position.set(side*(isBus?0.62:0.38),isBus?2.52:1.48,isBus?bodyL*0.475:bodyL*0.385);
      chassis.add(pivot);
      const bladeLength=isBus?1.55:1.08;
      box(pivot,bladeLength,0.035,0.055,mat(0x1c2327,0.62,0.22),side*bladeLength*0.32,0,0);
      sphere(pivot,0.055,mat(0x20282c,0.52,0.3),0,0,0);
      car.wipers.push({pivot,side:side||1});
    }
  }
  if(car.emergency){
    const roofY=variant==="fireTruck"?3.55:variant==="ambulance"?2.88:1.43;
    box(car.chassis,1.38,0.1,0.34,mat(0x181e22,0.42,0.48),0,roofY-0.06,0);
    const red=mat(0x4b1118,0.28,0.02,{emissive:0xff1938,emissiveIntensity:0.035});
    const blue=mat(0x10234d,0.28,0.02,{emissive:0x1d6cff,emissiveIntensity:0.035});
    box(car.chassis,0.59,0.18,0.32,red,-0.37,roofY+0.055,0);
    box(car.chassis,0.59,0.18,0.32,blue,0.37,roofY+0.055,0);
    car.sirenLights.push({red,blue});
  }
  root.userData.vehicle = car; vehicles.push(car); return car;
}
function addTraffic() {
  const lanes = [-500,-300,-100,100,300,500];
  for (let i = 0; i < (isMobile ? 18 : 30); i++) {
    const axis = i % 2 ? "x" : "z", lane = lanes[Math.floor(i / 2) % lanes.length] + (i % 4 < 2 ? -4.5 : 4.5);
    const dir = i % 4 < 2 ? 1 : -1;
    const pos = rand() < 0.58 ? range(-260,260) : range(-620,620);
    const variant=i%17===0?"deliveryVan":i%13===0?"minivan":i%11===0?"suv":i%9===0?"pickup":i%7===0?"hatchback":i%4===0?"taxi":"sedan";
    makeVehicle("car", axis === "x" ? pos : lane, axis === "x" ? lane : pos,
      axis === "x" ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI),
      true, axis, dir, variant);
  }
  for (let i = 0; i < 3; i++) makeVehicle("bike", range(-90,90), range(170,280), Math.PI / 2, true, "x", 1);
  const cityBus=makeVehicle("bus",-240,104.5,Math.PI/2,true,"x",1,"bus");
  cityBus.routeBus=true;
  cityBus.routePointIndex=0;
  cityBus.busDwell=0;
  cityBus.aiCruiseSpeed=11.2;
  cityBus.routePoints=[
    {x:18,z:104.5,stopId:"central"},
    {x:-204.5,z:104.5},
    {x:-197,z:195,stopId:"industrial"},
    {x:-204.5,z:-204.5},
    {x:204.5,z:-204.5,stopId:"south"},
    {x:204.5,z:104.5},
    {x:18,z:104.5,stopId:"central"}
  ];
  makeVehicle("car",-420,-204.5,Math.PI/2,true,"x",1,"ambulance");
  makeVehicle("car",365,4.5,Math.PI/2,true,"x",1,"fireTruck");
  makeVehicle("car",120,-104.5,Math.PI/2,true,"x",1,"police");
  makeVehicle("car",-250,-220,0,false,"z",1,"fireTruck");
  makeVehicle("car",350,378,Math.PI,false,"z",1,"police");
  makeVehicle("car",490,-250,Math.PI/2,false,"x",1,"ambulance");
  // Vehicles intentionally parked at reachable curbside spaces.
  makeVehicle("car", 17, 42, Math.PI / 2, false);
  makeVehicle("car", 151, 47, -Math.PI / 2, false);
  makeVehicle("bike", -150, -42, Math.PI, false);
}
addTraffic();
const dealerShop=shopGroups.find(shop=>shop.type==="dealer");
if(dealerShop){
  const stock=[
    {id:"dealerHatch",variant:"hatchback",kind:"car",nameKey:"dealerHatch",price:2600,x:430},
    {id:"dealerSedan",variant:"sedan",kind:"car",nameKey:"dealerSedan",price:3400,x:440},
    {id:"dealerSUV",variant:"suv",kind:"car",nameKey:"dealerSUV",price:5200,x:450},
    {id:"dealerPickup",variant:"pickup",kind:"car",nameKey:"dealerPickup",price:4600,x:460},
    {id:"dealerBike",variant:"bike",kind:"bike",nameKey:"dealerBike",price:1800,x:470}
  ];
  dealerShop.displayVehicles=stock.map((offer,index)=>{
    const vehicle=makeVehicle(offer.kind,offer.x,-476,Math.PI,false,"z",1,offer.variant);
    vehicle.forSale=true;vehicle.owned=false;vehicle.ai=false;vehicle.parked=true;
    vehicle.saleId=offer.id;vehicle.salePrice=offer.price;vehicle.saleNameKey=offer.nameKey;
    vehicle.fuel=100;vehicle.health=100;
    return vehicle;
  });
  box(scene,58,0.16,31,M.concrete,450,-0.085,-477);
  for(const x of [424,435,445,455,465,476])box(scene,0.12,0.018,22,M.curb,x,0.012,-477);
  box(scene,51,0.025,0.14,M.curb,450,0.012,-488);
  box(scene,51,0.025,0.14,M.curb,450,0.012,-466);
}
const savedVehicleRecords=Array.isArray(savedGame?.vehicles)&&savedGame.vehicles.length
  ?savedGame.vehicles:(savedGame?.vehicle?[savedGame.vehicle]:[]);
for(const record of savedVehicleRecords){
  if(!record||!Number.isInteger(record.index))continue;
  const savedVehicle=vehicles[record.index];
  if(!savedVehicle||!Number.isFinite(record.x)||!Number.isFinite(record.z))continue;
  savedVehicle.root.position.set(record.x,0,record.z);
  savedVehicle.root.rotation.y=Number.isFinite(record.yaw)?record.yaw:0;
  savedVehicle.speed=0;savedVehicle.velocity.set(0,0,0);
  savedVehicle.fuel=Number.isFinite(record.fuel)?THREE.MathUtils.clamp(record.fuel,0,100):100;
  savedVehicle.health=Number.isFinite(record.health)?THREE.MathUtils.clamp(record.health,0,100):100;
  if(Number.isFinite(record.paintHex))applyVehiclePaint(savedVehicle,record.paintHex);
  savedVehicle.upgrades={
    engine:THREE.MathUtils.clamp(Number(record.upgrades?.engine)||0,0,2),
    handling:THREE.MathUtils.clamp(Number(record.upgrades?.handling)||0,0,2)
  };
  applyVehicleUpgrades(savedVehicle);
  savedVehicle.ai=false;savedVehicle.forSale=false;savedVehicle.owned=true;savedVehicle.parked=true;savedVehicle.driver.visible=false;
}
if(Number.isInteger(lastUsedVehicleIndex)&&vehicles[lastUsedVehicleIndex]&&!vehicles[lastUsedVehicleIndex].ai){
  lastUsedVehicleIndex=lastUsedVehicleIndex;
}else if(savedVehicleRecords.length){
  lastUsedVehicleIndex=savedVehicleRecords[savedVehicleRecords.length-1].index;
}

function createFallbackPerson(parent, x, z, color = 0x536b73) {
  const actor = makeFallbackHumanoid(parent,color,0xb88468);
  const group = actor.root; group.position.set(x,0,z);
  return { group, mixer:null, actions:{}, current:"idle", legs:actor.legs, arms:actor.arms, phase:rand()*6, speed:range(0.4,0.85), route:[], umbrellaPreference:rand()>0.32, umbrella:null };
}
function createStoreInteriors() {
  for (const shop of shopGroups) {
    shop.counter = box(shop.interior, 3.4, 1.0, 1.0, mat(0x4c504d), 5.6, 0.65, -4.2);
    if (shop.type === "garage") {
      box(shop.interior, 5.8, 0.16, 2.5, M.metal, -2.4, 0.2, 1.3);
      for (const x of [-4.4,-0.4]) for (const z of [0.3,2.3]) cylinder(shop.interior,0.12,0.12,0.6,M.metal,x,0.3,z,8);
      box(shop.interior, 2.4, 1.8, 1.1, mat(0x47565d), 7, 0.95, 2.9);
      for (let i=0;i<3;i++) box(shop.interior,0.45,0.8,0.45,mat(0x9c865f),-8,0.5,i*1.5-1.5);
    } else if(shop.type==="dealer"){
      box(shop.interior,18,0.14,4,M.darkGlass,0,0.32,1.5);
      for(const x of [-7,0,7]){
        box(shop.interior,0.14,3.3,0.14,M.metal,x,1.85,-4.4);
        box(shop.interior,4.2,0.12,0.18,mat(0x9fb9c1,0.35,0.5),x,3.45,-4.4);
      }
      for(const x of [-7,0,7]){
        const pedestal=box(shop.interior,2.2,0.2,1.2,mat(0x323b40,0.42,0.45),x,0.22,-0.2);
        pedestal.castShadow=false;
      }
      box(shop.interior,6.4,0.16,1.2,mat(0x37464d),5.7,0.2,3.4);
      box(shop.interior,3.8,1.1,0.1,mat(0x1d303a),0,3.2,-5.28);
      box(shop.interior,3.1,0.12,0.12,mat(0xb0c7ce,0.28,0.35),0,3.25,-5.2);
    } else if (shop.type === "clothing") {
      for (let i=0;i<4;i++) {
        cylinder(shop.interior,0.045,0.045,3.2,M.metal,-7+i*4,2.4,2.8,8);
        for (let j=0;j<4;j++) box(shop.interior,0.58,0.95,0.18,mat([0x334b60,0x78544a,0x737a63,0xa19a84][(i+j)%4]),-8.3+i*4+j*0.35,1.35,2.8);
      }
      box(shop.interior,3.3,0.8,0.9,M.metal,5,0.5,-3.8);
    } else {
      for (let i=0;i<5;i++) {
        const product = mat([0xd2a45b,0x7d9b80,0x9a6e64,0xbac2bd][i%4],0.55,0.05);
        box(shop.interior,0.48,0.35,0.4,product,-7.2,2.6,-4.2+i*1.6);
        box(shop.interior,0.48,0.35,0.4,product,-4.2,1.9,-4.2+i*1.6);
      }
    }
  }
}
createStoreInteriors();

const depotGroup=new THREE.Group();depotGroup.position.set(-252,0,246);scene.add(depotGroup);
box(depotGroup,34,8,24,mat(0x626b6c,0.88),0,4,0);
box(depotGroup,36,0.65,26,mat(0x41494a),0,8.2,0);
box(depotGroup,12,4.2,0.18,mat(0x252d31),0,2.35,-12.1);
for(let y=0.5;y<4;y+=0.55)box(depotGroup,11.8,0.06,0.22,mat(0x687174),0,y,-12.25);
box(depotGroup,8,0.5,0.3,mat(0xc1a16c,0.55,0.1,{emissive:0x47351c,emissiveIntensity:0.22}),0,7.0,-12.4);
for(const x of [-12,12]){box(depotGroup,1.2,1.6,1.2,M.metal,x,8.8,6);cylinder(depotGroup,0.45,0.45,1.2,M.concrete,x,9.5,-5,10);}
addStaticCollider({x:-252,z:246,hw:17.2,hd:12.2});
const terminalGroup=new THREE.Group();terminalGroup.position.set(350,0,-250);scene.add(terminalGroup);
box(terminalGroup,0.9,1.25,0.72,mat(0x343f43),0,0.63,0);
const terminalScreen=box(terminalGroup,0.72,0.68,0.08,mat(0x153a48,0.2,0.2,{emissive:0x12506b,emissiveIntensity:0.85}),0,1.25,-0.38);terminalScreen.rotation.x=-0.12;
box(terminalGroup,1.3,0.12,1.1,M.concrete,0,0.06,0);
addStaticCollider({x:350,z:-250,hw:0.75,hd:0.7});
const lostPropertyBag=new THREE.Group();lostPropertyBag.position.set(20,0,86.5);scene.add(lostPropertyBag);
const bagFabric=mat(0x283f50,0.94),bagTrim=mat(0x9b8663,0.72,0.08),bagMetal=mat(0x232b2e,0.48,0.62);
box(lostPropertyBag,0.82,0.38,0.46,bagFabric,0,0.28,0);
box(lostPropertyBag,0.72,0.075,0.42,mat(0x38576b,0.92),0,0.49,0);
box(lostPropertyBag,0.16,0.11,0.035,bagTrim,0,0.51,-0.239);
for(const side of [-1,1]){
  const strap=new THREE.Mesh(new THREE.TorusGeometry(0.19,0.035,7,16,Math.PI),bagMetal);
  strap.rotation.z=Math.PI/2;strap.position.set(side*0.19,0.61,0);lostPropertyBag.add(strap);
}
lostPropertyBag.visible=sideMission?.id==="lostProperty"&&sideMission.stage===1;
const lostBagCollider={x:20,z:86.5,hw:0.46,hd:0.27};
if(lostPropertyBag.visible)addStaticCollider(lostBagCollider);
function addStoryPerson(id, name, x, z, color) {
  const fallback = createFallbackPerson(scene,x,z,color); fallback.group.userData.storyId=id;
  const label = document.createElement("div"); label.className="npc-label"; label.textContent=name; app.appendChild(label);
  const actor = { id,name,group:fallback.group, label, mixer:null, actions:{}, current:"idle", phase:rand()*3, color };
  storyActors.push(actor); return actor;
}
addStoryPerson("joana","JOANA • OFICINA",142,28,0x805a49);
addStoryPerson("rafael","RAFAEL • DEPÓSITO",-238,220,0x3d6171);
addStoryPerson("mateus","MATEUS • MERCADO",42,-56,0x4b6974);
const liaActor=addStoryPerson("lia","LIA • HOSPITAL",444,-254,0x527a83);
const daviActor=addStoryPerson("davi","DAVI • TRANSPORTE",18,76,0x745f48);
const cityHallActor=addStoryPerson("bruno","BRUNO • PREFEITURA",444,146,0x516b72);
const fireStationActor=addStoryPerson("paulo","PAULO • BOMBEIROS",-256,-254,0x5d6950);
const policeStationActor=addStoryPerson("ines","INES • DELEGACIA",344,346,0x6a5b6e);
for(const actor of [liaActor,cityHallActor,fireStationActor,policeStationActor])actor.group.visible=false;

function addPedestrian(x,z,routeIndex,walkAxis="z"){
  const fallback=createFallbackPerson(scene,x,z,[0x465e70,0x66594e,0x536b58,0x6c596a][routeIndex%4]);
  const p={...fallback,phase:rand()*6,speed:range(1.0,1.38),target:null,stopTimer:range(0.4,2.2),walkAxis,blockedTimer:0};
  const direction=routeIndex%4<2?1:-1;
  const start=walkAxis==="z"?z:x;
  const span1=range(18,27)*direction,span2=range(38,54)*direction,span3=range(18,27)*direction;
  const sideA=range(-0.55,0.55),sideB=range(-0.65,0.65);
  const point=(along,side)=>{
    return walkAxis==="z"
      ?new THREE.Vector3(x+side,0,along)
      :new THREE.Vector3(along,0,z+side);
  };
  const way=[
    point(start,0),
    point(start+span1,sideA),
    point(start+span2,sideB),
    point(start+span3,-sideA)
  ];
  p.route=way;p.routeIndex=0;p.target=way[1];
  people.push(p);
}
for(let i=0;i<(isMobile?24:64);i++){
  const road=Math.round(range(-6,6))*GRID,side=rand()>0.5?1:-1;
  const along=rand()<0.68?range(-300,300):range(-620,620);
  if(i%2===0)addPedestrian(road+side*(ROAD/2+3.2),along,i,"z");
  else addPedestrian(along,road+side*(ROAD/2+3.2),i,"x");
}
function addCrossingPedestrian(startX,startZ,endX,endZ,routeIndex,signalAxis="z"){
  const fallback=createFallbackPerson(scene,startX,startZ,[0x526478,0x745c4d,0x4f6c60,0x69566b][routeIndex%4]);
  const target=new THREE.Vector3(endX,0,endZ);
  const p={
    ...fallback,phase:rand()*6,speed:range(1.05,1.32),
    target,route:[target],routeIndex:0,stopTimer:0,blockedTimer:0,
    crossing:true,crossingWait:true,crossingSignalAxis:signalAxis
  };
  people.push(p);
}
for(let i=0;i<(isMobile?2:4);i++){
  const angle=(i/Math.max(1,isMobile?2:4))*Math.PI*2;
  addPedestrian(Math.cos(angle)*18,Math.sin(angle)*18,100+i,"x");
}
const crossings=[
  [87,10.4,113,10.4,"z"],[113,110.4,87,110.4,"z"],[87,-89.6,113,-89.6,"z"],
  [-87,110.4,-113,110.4,"z"],[-113,10.4,-87,10.4,"z"],[113,-89.6,87,-89.6,"z"],
  [187,210.4,213,210.4,"z"],[-187,-189.6,-213,-189.6,"z"],
  [87,-189.6,113,-189.6,"z"],[-113,210.4,-87,210.4,"z"],
  [187,10.4,213,10.4,"z"],[-213,-89.6,-187,-89.6,"z"],
  [10.4,87,10.4,113,"x"],[-189.6,-113,-189.6,-87,"x"],
  [210.4,187,210.4,213,"x"],[-89.6,-213,-89.6,-187,"x"]
];
for(let i=0;i<(isMobile?6:16);i++){
  const [startX,startZ,endX,endZ,axis]=crossings[i];
  addCrossingPedestrian(startX,startZ,endX,endZ,200+i,axis);
}

const ASSETS = {
  walker:"https://tevy.dev/models/casual-walker/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  hero:"https://tevy.dev/models/casual-walker/v1/lod" + (isMobile ? "1" : "0") + ".glb",
  woman:"https://tevy.dev/models/hiker/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  womanHero:"https://tevy.dev/models/hiker/v1/lod" + (isMobile ? "1" : "0") + ".glb",
  worker:"https://tevy.dev/models/road-worker/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  workerHero:"https://tevy.dev/models/road-worker/v1/lod" + (isMobile ? "1" : "0") + ".glb",
  dogWalker:"https://tevy.dev/models/dog-walker/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  cyclist:"https://tevy.dev/models/cyclist/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  tower:"https://tevy.dev/models/office-tower/v2/lod" + (isMobile ? "2" : "1") + ".glb",
  storefront:"https://tevy.dev/models/storefront-module/v2/lod1.glb",
  mixedTenant:"https://tevy.dev/models/mixed-tenant-block/v1/lod1.glb",
  apartmentBlock:"https://tevy.dev/models/apartment-block/v2/lod1.glb",
  koreanVilla:"https://tevy.dev/models/korean-villa-block/v1/lod1.glb",
  townHall:"https://tevy.dev/models/town-hall/v1/lod2.glb",
  fireStation:"https://tevy.dev/models/fire-station/v1/lod2.glb",
  policeStation:"https://tevy.dev/models/police-station/v1/lod2.glb",
  hospitalBuilding:"https://tevy.dev/models/hospital-building/v2/lod2.glb",
  bollard:"https://tevy.dev/models/black-steel-street-bollard/v1/lod2.glb",
  parkingSign:"https://tevy.dev/models/parking-sign/v1/lod2.glb",
  noParkingSign:"https://tevy.dev/models/no-parking-sign/v1/lod2.glb",
  apartment:"https://tevy.dev/models/korean-apartment-tower/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  streetTree:"https://tevy.dev/models/plane-tree/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  parkTree:"https://tevy.dev/models/cherry-blossom-tree/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  pencil:"https://tevy.dev/models/pencil-building/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  shop:"https://tevy.dev/models/supermarket-shell/v2/lod1.glb",
  sedan:"https://tevy.dev/models/family-sedan/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  suv:"https://tevy.dev/models/suv/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  hatchback:"https://tevy.dev/models/hatchback/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  minivan:"https://tevy.dev/models/family-minivan/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  pickup:"https://tevy.dev/models/pickup-truck/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  taxi:"https://tevy.dev/models/city-taxi/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  bike:"https://tevy.dev/models/sport-motorcycle/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  police:"https://tevy.dev/models/police-car/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  ambulance:"https://tevy.dev/models/ambulance/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  fireTruck:"https://tevy.dev/models/fire-engine/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  deliveryVan:"https://tevy.dev/models/delivery-van/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  wasteBin:"https://tevy.dev/models/waste-bin/v1/lod2.glb",
  bus:"https://tevy.dev/models/non-step-city-bus/v1/lod2.glb",
  fuelStation:"https://tevy.dev/models/fuel-station/v2/lod2.glb",
  cityLamp:"https://tevy.dev/models/city-street-lamp/v1/lod2.glb",
  trafficLight:"https://tevy.dev/models/traffic-light/v1/lod2.glb",
  horizontalSignal:"https://tevy.dev/models/horizontal-traffic-signal/v1/lod" + (isMobile ? "2" : "1") + ".glb",
  sidewalkFence:"https://tevy.dev/models/city-sidewalk-guard-fence-12-m/v1/lod2.glb",
  stopSign:"https://tevy.dev/models/stop-sign/v1/lod2.glb",
  streetBin:"https://tevy.dev/models/city-litter-bin/v1/lod2.glb",
  planter:"https://tevy.dev/models/concrete-planter/v1/lod2.glb",
  bench:"https://tevy.dev/models/park-bench/v1/lod2.glb",
  hydrant:"https://tevy.dev/models/fire-hydrant/v1/lod2.glb",
  busShelter:"https://tevy.dev/models/glass-bus-shelter/v1/lod2.glb"
};
const ktx2Loader = new KTX2Loader()
  .setTranscoderPath("https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/")
  .detectSupport(renderer);
const gltfLoader = new GLTFLoader()
  .setKTX2Loader(ktx2Loader)
  .setMeshoptDecoder(MeshoptDecoder);
const loadedModels = {};
async function loadGLB(url) {
  return gltfLoader.loadAsync(url);
}
function prepModel(root) {
  root.traverse(o=>{ if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} });
}
function applyTreeWind(root){
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry?.attributes?._wind)return;
    const source=Array.isArray(object.material)?object.material:[object.material];
    const materials=source.map(original=>{
      const material=original.clone();
      const previousCompile=material.onBeforeCompile;
      material.onBeforeCompile=(shader,renderer)=>{
        if(previousCompile)previousCompile(shader,renderer);
        shader.uniforms.gc2WindTime=treeWindTime;
        shader.vertexShader=shader.vertexShader
          .replace("#include <common>","#include <common>\nattribute vec4 _wind;\nuniform float gc2WindTime;")
          .replace("#include <begin_vertex>","#include <begin_vertex>\nfloat gc2Phase=_wind.g*6.2832;\nfloat gc2Sway=_wind.r*0.105*sin(gc2WindTime*1.35+gc2Phase);\nfloat gc2Flutter=_wind.b*0.018*sin(gc2WindTime*8.5+gc2Phase*7.0);\ntransformed.x+=gc2Sway+gc2Flutter;\ntransformed.z+=0.6*gc2Sway-gc2Flutter;");
      };
      const previousKey=material.customProgramCacheKey.bind(material);
      material.customProgramCacheKey=()=>previousKey()+"|gc2-tree-wind-v1";
      material.needsUpdate=true;
      return material;
    });
    object.material=Array.isArray(object.material)?materials:materials[0];
  });
}
function attachCharacter(parent, gltf, scale = 1) {
  const model = cloneSkeleton(gltf.scene); model.scale.setScalar(scale); prepModel(model); parent.add(model);
  const mixer = new THREE.AnimationMixer(model), actions = {};
  for(const clip of gltf.animations || []) {
    const name = clip.name.toLowerCase();
    const key = name.includes("walk") ? "walk" : name.includes("idle") ? "idle" : name.includes("look") ? "look" : name.includes("wave") ? "wave" : name;
    actions[key] = mixer.clipAction(clip);
  }
  const actor = { model,mixer,actions,current:"idle" };
  const initial = actions.idle || actions.walk || Object.values(actions)[0];
  if(initial){initial.play();actor.current=initial===actions.walk?"walk":"idle";}
  return actor;
}
function faceDirectionSmooth(group,targetYaw,dt,response=8){
  const delta=THREE.MathUtils.euclideanModulo(targetYaw-group.rotation.y+Math.PI,Math.PI*2)-Math.PI;
  group.rotation.y+=delta*(1-Math.exp(-response*dt));
}
function setActorWalkRate(actor,worldSpeed){
  const walk=actor?.actions?.walk;
  if(walk)walk.timeScale=THREE.MathUtils.clamp(worldSpeed/1.3,0.72,1.85);
}
function playActor(actor, key) {
  if(!actor || !actor.actions) return;
  const action = actor.actions[key] || actor.actions.idle || actor.actions.walk;
  if(!action || actor.current === key) return;
  action.reset().fadeIn(0.25).play();
  const previous = actor.actions[actor.current]; if(previous && previous!==action) previous.fadeOut(0.22);
  actor.current = key;
}
function replaceWithCharacter(target, gltf, scale, actorRef) {
  const holder = target.group || target;
  holder.children.slice().forEach(child=>{ if(child.userData.keepFallback!==true) holder.remove(child); });
  const actor = attachCharacter(holder,gltf,scale);
  if(actorRef){actorRef.mixer=actor.mixer;actorRef.actions=actor.actions;actorRef.current=actor.current;actorRef.model=actor.model;}
  return actor;
}
function fitModelToDimensions(root, target) {
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  if (size.x < 0.001 || size.y < 0.001 || size.z < 0.001) return;
  // Preserve the source model's proportions: never stretch buildings or vehicles per axis.
  const scaleFactor = Math.min(target.x / size.x, target.y / size.y, target.z / size.z);
  root.scale.setScalar(scaleFactor);
  root.position.set(-center.x * scaleFactor, -bounds.min.y * scaleFactor, -center.z * scaleFactor);
  root.updateMatrixWorld(true);
}
function applyBuildingModel(anchor, gltf) {
  const clone = gltf.scene.clone(true); prepModel(clone);
  fitModelToDimensions(clone, new THREE.Vector3(anchor.w, anchor.h, anchor.d));
  clone.position.add(new THREE.Vector3(anchor.x, 0, anchor.z));
  scene.add(clone);anchor.model=clone;clone.visible=!(insideFacility&&insideFacility.anchor===anchor);anchor.fallback.visible=false;
}
function applyVehicleModel(vehicle, gltf) {
  const clone = gltf.scene.clone(true); prepModel(clone);
  const target = vehicle.kind === "bike"
    ? new THREE.Vector3(0.7,1.09,2.05)
    : vehicle.kind === "bus"
      ? new THREE.Vector3(2.49,3.05,11.0)
      : vehicle.variant === "fireTruck"
        ? new THREE.Vector3(3.21,3.68,10.53)
        : vehicle.variant === "ambulance"
          ? new THREE.Vector3(2.55,3.01,7.29)
          : vehicle.variant === "deliveryVan"
            ? new THREE.Vector3(2.46,2.55,5.95)
            : vehicle.variant === "police"
              ? new THREE.Vector3(2.13,1.6,5.22)
              : vehicle.variant === "pickup"
                ? new THREE.Vector3(2.21,1.82,5.3)
                : vehicle.variant === "suv"
                  ? new THREE.Vector3(2.14,1.7,4.65)
                  : vehicle.variant === "hatchback"
                    ? new THREE.Vector3(2.03,1.47,4.1)
                    : vehicle.variant === "minivan"
                      ? new THREE.Vector3(2.25,1.74,5.15)
                      : vehicle.variant === "taxi"
                        ? new THREE.Vector3(1.75,1.73,4.7)
                        : new THREE.Vector3(2.1,1.45,4.91);
  fitModelToDimensions(clone, target);
  vehicle.chassis.add(clone); vehicle.model=clone; vehicle.fallback.visible=false;
  clone.traverse(o=>{
    const n=o.name.toLowerCase();
    if(n.includes("wiper")){for(const fallbackWiper of vehicle.wipers)if(fallbackWiper.pivot)fallbackWiper.pivot.visible=false;vehicle.wipers.push({node:o,rest:o.quaternion.clone(),side:/left|_l/.test(n)?-1:1});}
    if(n.startsWith("wheel_")&&!n.includes("steering_wheel")){
      vehicle.wheels.push({node:o,rest:o.quaternion.clone(),front:/wheel_fl|wheel_fr/.test(n)});
    }
    if(n.includes("steering_wheel")){
      vehicle.steeringWheel=o;vehicle.steeringWheelRest=o.quaternion.clone();
    }
    if(n.includes("steer_fl")||n.includes("steer_fr")||n.includes("fork")){
      vehicle.steeringParts.push({node:o,rest:o.quaternion.clone()});
    }
    if(n.includes("door")){
      const door={node:o,rest:o.quaternion.clone(),position:o.position.clone(),sign:/_fl|_rl|left/.test(n)?1:-1};
      vehicle.doors.push(door);
      if(vehicle.kind==="bus")vehicle.busDoorNodes.push(door);
      if(vehicle.kind!=="bus"&&/door_fl|driver_door|door_front_left/.test(n)&&!vehicle.driverDoor){
        vehicle.driverDoor=o;vehicle.driverDoorRest=o.quaternion.clone();
      }
    }
    if(o.isMesh&&o.material){
      const sourceMaterials=Array.isArray(o.material)?o.material:[o.material];
      const localMaterials=sourceMaterials.map(material=>material.clone());
      o.material=Array.isArray(o.material)?localMaterials:localMaterials[0];
      for(const material of localMaterials){
        const label=(o.name+" "+(material.name||"")).toLowerCase();
        if(/glass|window|windshield|windscreen/.test(label)){
          material.transparent=true;material.opacity=Math.min(material.opacity??1,0.62);
          material.depthWrite=false;material.roughness=Math.min(material.roughness??0.35,0.22);
          material.needsUpdate=true;
        }
        if(/brake|tail.?light|rear.?light/.test(label)){
          material.emissive=material.emissive||new THREE.Color(0xff2118);
          material.emissive.setHex(0xff2118);material.emissiveIntensity=0.18;
          vehicle.brakeLights.push(material);
        }
        if(/paint|body|exterior|car.?shell|vehicle.?shell/.test(label)){
          vehicle.paintMaterials.push(material);
          if(Number.isFinite(vehicle.paintHex))material.color.setHex(vehicle.paintHex);
        }
      }
    }
  });
}
function addImportedSidewalkModules(){
  if(loadedModels.sidewalkFence){
    for(const section of sidewalkModuleAnchors){
      const clone=loadedModels.sidewalkFence.scene.clone(true);
      prepModel(clone);
      fitModelToDimensions(clone,new THREE.Vector3(6,0.98,12));
      clone.position.set(section.x,0.02,section.z);
      clone.rotation.y=section.yaw;
      scene.add(clone);
    }
  }
}
function addImportedSignalModels(){
  if(!loadedModels.horizontalSignal)return;
  for(let i=0;i<trafficSignals.length;i+=4){
    const signal=trafficSignals[i];
    const model=loadedModels.horizontalSignal.scene.clone(true);prepModel(model);
    fitModelToDimensions(model,new THREE.Vector3(5.21,6.06,0.66));
    model.position.set(signal.x,0,signal.z);
    model.rotation.y=signal.yaw;
    model.traverse(object=>{
      if(!object.isMesh||!object.material)return;
      const source=Array.isArray(object.material)?object.material:[object.material];
      const cloned=source.map(original=>{
        const material=original.clone();
        const name=(object.name+" "+(material.name||"")).toLowerCase();
        if(/red/.test(name))signal.modelLamps.red.push(material);
        else if(/amber|yellow/.test(name))signal.modelLamps.amber.push(material);
        else if(/green/.test(name))signal.modelLamps.green.push(material);
        if(/lamp|signal|light/.test(name))material.emissiveIntensity=Math.min(material.emissiveIntensity||0.25,0.25);
        return material;
      });
      object.material=Array.isArray(object.material)?cloned:cloned[0];
    });
    scene.add(model);
    signal.body.visible=false;
    signal.lampGroup.position.y=0;
    signal.redBulb.position.set(-0.43,5.38,0.42);
    signal.amberBulb.position.set(0,5.38,0.42);
    signal.greenBulb.position.set(0.43,5.38,0.42);
  }
}
function addFallbackBusShelter(x,z,yaw=0){
  const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=yaw;scene.add(group);
  const steel=mat(0x3f5054,0.45,0.7);
  const glass=mat(0x8ba5a6,0.22,0.24,{transparent:true,opacity:0.42});
  const roof=mat(0x303b40,0.32,0.62);
  box(group,5.1,0.18,1.95,roof,0,2.45,0);
  for(const side of [-2.35,2.35]){
    for(const depth of [-0.78,0.78]){
      box(group,0.12,2.4,0.12,steel,side,1.2,depth);
    }
    box(group,0.08,1.9,1.35,glass,side,1.18,0);
  }
  box(group,4.5,1.65,0.08,glass,0,1.25,0.86);
  box(group,3.6,0.14,0.55,steel,0,0.62,-0.38);
  box(group,3.6,0.62,0.12,steel,0,0.95,-0.62);
  box(group,1.05,1.2,0.12,steel,1.85,1.85,-0.8);
  box(group,0.9,0.88,0.04,mat(0xacc3bf,0.55,0.04),1.85,1.92,-0.89);
  box(group,3.3,0.08,0.09,mat(0xe0d0ac,0.65,0.04),0,2.54,0);
  return group;
}
function addFallbackHydrant(x,z){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const red=mat(0xa52d27,0.38,0.45),dark=mat(0x30383a,0.48,0.72),metal=mat(0xb7b8ac,0.3,0.78);
  cylinder(group,0.2,0.22,0.12,dark,0,0.06,0,12);
  cylinder(group,0.16,0.19,0.48,red,0,0.34,0,12);
  cylinder(group,0.17,0.15,0.12,red,0,0.64,0,12);
  cylinder(group,0.12,0.15,0.22,red,0,0.79,0,12);
  cylinder(group,0.095,0.11,0.12,metal,0,0.96,0,12);
  for(const side of [-1,1]){
    cylinder(group,0.08,0.1,0.16,red,side*0.18,0.39,0,10);
    cylinder(group,0.064,0.064,0.045,metal,side*0.18,0.39,0,10).rotation.z=Math.PI/2;
    cylinder(group,0.085,0.085,0.045,metal,side*0.18,0.39,0,10).rotation.z=Math.PI/2;
  }
  addStaticCollider({x,z,hw:0.22,hd:0.22});
  return group;
}
function addImportedStreetProps(){
  if(loadedModels.stopSign){
    const stops=[[-52,113,Math.PI/2],[148,-113,-Math.PI/2],[-248,-13,0],[352,113,Math.PI],[ -452,-113,0],[452,213,Math.PI/2]];
    for(const [x,z,yaw] of stops){
      const sign=loadedModels.stopSign.scene.clone(true);prepModel(sign);
      fitModelToDimensions(sign,new THREE.Vector3(0.9,2.95,0.09));
      sign.position.set(x,0,z);sign.rotation.y=yaw;scene.add(sign);
      addStaticCollider({x,z,hw:0.12,hd:0.12});
    }
  }
  if(loadedModels.streetBin){
    const bins=[[-16,-66],[16,-166],[-16,134],[16,234],[-116,-16],[84,16],[184,-16],[284,16]];
    for(const [x,z] of bins){
      const bin=loadedModels.streetBin.scene.clone(true);prepModel(bin);
      fitModelToDimensions(bin,new THREE.Vector3(0.63,1.08,0.68));
      bin.position.set(x,0,z);scene.add(bin);
      addStaticCollider({x,z,hw:0.3,hd:0.32});
    }
  }
  const place=(key,target,position,yaw=0,collider=null)=>{
    const source=loadedModels[key];if(!source)return null;
    const clone=source.scene.clone(true);prepModel(clone);fitModelToDimensions(clone,target);
    clone.position.add(new THREE.Vector3(position.x,0,position.z));clone.rotation.y=yaw;scene.add(clone);
    if(collider)addStaticCollider({x:position.x,z:position.z,hw:collider.hw,hd:collider.hd});
    return clone;
  };
  const lamps=streetLampAnchors.filter((a,i)=>i%13===0&&Math.abs(a.x)<360&&Math.abs(a.z)<360);
  for(const a of lamps){
    if(loadedModels.cityLamp){
      a.root.visible=false;
      place("cityLamp",new THREE.Vector3(0.47,9.12,3.42),{x:a.x,z:a.z},0,{hw:0.24,hd:0.24});
    }
  }
  const junctions=isMobile?[-100,0,100]:[-200,-100,0,100,200];
  for(const ix of junctions)for(const iz of junctions){
    createTrafficSignal(ix-13,iz-13,Math.PI/2,"x");
    createTrafficSignal(ix+13,iz+13,-Math.PI/2,"x");
    createTrafficSignal(ix-13,iz+13,0,"z");
    createTrafficSignal(ix+13,iz-13,Math.PI,"z");
  }
  addImportedSignalModels();
  const planters=[[-25,-25],[-25,25],[25,-25],[25,25],[-25,0],[25,0],[0,-25],[0,25]];
  for(const [x,z] of planters)place("planter",new THREE.Vector3(2,1.25,1),{x,z},rand()*Math.PI*2,{hw:1,hd:0.55});
  const benches=[[-20,-25],[-10,-25],[0,-25],[10,-25],[20,-25]];
  for(const [x,z] of benches)place("bench",new THREE.Vector3(1.8,0.92,0.68),{x,z},Math.PI,{hw:0.95,hd:0.38});
  const hydrants=[[-13,-190],[13,-90],[-13,110],[13,210],[-113,-13],[87,13],[213,-13],[313,13]];
  for(const [x,z] of hydrants){
    if(loadedModels.hydrant)place("hydrant",new THREE.Vector3(0.39,0.83,0.36),{x,z},0,{hw:0.22,hd:0.2});
    else addFallbackHydrant(x,z);
  }
  for(const stop of TRANSIT_STOPS){
    const yaw=stop.id==="central"?0:Math.PI/2;
    if(loadedModels.busShelter)place("busShelter",new THREE.Vector3(4.64,2.5,1.66),{x:stop.x,z:stop.z},yaw,{hw:2.35,hd:0.9});
    else addFallbackBusShelter(stop.x,stop.z,yaw);
  }
  const binSpots=[];
  for(let x=-560;x<=560;x+=80){
    for(const z of [-14,14])binSpots.push([x,z]);
  }
  for(let z=-560;z<=560;z+=80){
    for(const x of [-14,14])binSpots.push([x,z]);
  }
  for(let i=0;i<binSpots.length;i++){
    const [x,z]=binSpots[i];
    if(i%3===0)place("wasteBin",new THREE.Vector3(0.43,1.24,0.5),{x:x+(i%2?2:-2),z},0,{hw:0.22,hd:0.25});
  }
  const bollards=[];
  for(let i=-3;i<=3;i++){
    bollards.push([i*8,-33],[i*8,33],[-33,i*8],[33,i*8]);
  }
  for(const [x,z] of bollards)place("bollard",new THREE.Vector3(0.19,1.01,0.19),{x,z},0,{hw:0.13,hd:0.13});
  const parkingSigns=[[-8,56,Math.PI],[24,56,Math.PI],[-184,14,0],[216,-14,Math.PI],[416,14,0]];
  for(const [x,z,yaw] of parkingSigns)place("parkingSign",new THREE.Vector3(0.6,2.65,0.09),{x,z},yaw,{hw:0.12,hd:0.12});
  const restrictionSigns=[[-216,14,0],[316,-14,Math.PI]];
  for(const [x,z,yaw] of restrictionSigns)place("noParkingSign",new THREE.Vector3(0.6,2.9,0.09),{x,z},yaw,{hw:0.12,hd:0.12});
}
async function loadPbrSurface(slug, tileMeters, material, repeatX = 1, repeatY = 1) {
  const base = "https://tevy.dev/materials/" + slug + "/v1/";
  const [color, normal, orm] = await Promise.all([
    ktx2Loader.loadAsync(base + "color-1k.ktx2"),
    ktx2Loader.loadAsync(base + "normal-1k.ktx2"),
    ktx2Loader.loadAsync(base + "orm-1k.ktx2")
  ]);
  for (const texture of [color,normal,orm]) {
    texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(repeatX,repeatY);texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  }
  color.colorSpace=THREE.SRGBColorSpace;
  material.map=color;material.normalMap=normal;material.roughnessMap=orm;material.metalnessMap=orm;
  material.color.setHex(0xffffff);material.needsUpdate=true;
  console.info("Material PBR carregado:",slug,"escala",tileMeters,"m");
}
async function loadWorldMaterials() {
  const jobs = [
    loadPbrSurface("asphalt",4,roadMaterial,ROAD/4,1450/4),
    loadPbrSurface("paving-slabs",2,sidewalkNSMaterial,3,725),
    loadPbrSurface("paving-slabs",2,sidewalkEWMaterial,725,3),
    loadPbrSurface("worn-concrete",2,ground.material,750,750),
    loadPbrSurface("astroturf-runoff",2,parkGrassMaterial,31,31)
  ];
  const results=await Promise.allSettled(jobs);
  results.forEach((result,index)=>{
    if(result.status==="rejected")console.warn("Material PBR não carregou; mantendo alternativa procedural.",index,result.reason);
  });
}
loadWorldMaterials();

const modelPromises = new Map();
const attemptedAssets = new Set();
async function loadAssetKey(key) {
  if (attemptedAssets.has(key)) return loadedModels[key] || null;
  attemptedAssets.add(key);
  const url = ASSETS[key];
  if (!url) return null;
  let promise = modelPromises.get(url);
  if (!promise) {
    promise = loadGLB(url).then(gltf => {
      prepModel(gltf.scene);
      return gltf;
    });
    modelPromises.set(url,promise);
  }
  try {
    loadedModels[key] = await promise;
    return loadedModels[key];
  } catch (error) {
    console.warn("Asset externo indisponível:",key,error);
    loadedModels[key] = null;
    return null;
  }
}
function applyCharacterAssets() {
  const walker=loadedModels.walker||loadedModels.hero, woman=loadedModels.woman||walker, worker=loadedModels.worker||walker;
  const dogWalker=loadedModels.dogWalker||walker,cyclist=loadedModels.cyclist||woman;
  const hero=loadedModels.hero||walker,womanHero=loadedModels.womanHero||woman,workerHero=loadedModels.workerHero||worker;
  for(const shop of shopGroups){
    if(!shop.clerk)continue;
    const clerkModel=shop.type==="garage"?worker:woman||walker;
    if(clerkModel){
      shop.clerk.children.slice().forEach(child=>shop.clerk.remove(child));
      const actor=attachCharacter(shop.clerk,clerkModel,0.98);
      shop.clerkMixer=actor.mixer;
    }
  }
  if(walker){
    player.children.slice().forEach(c=>{ if(c!==playerFallback) player.remove(c); });
    playerFallback.visible=false;
    playerActor=attachCharacter(player,hero,1);
    for(let i=0;i<people.length;i++){
      const p=people[i];p.group.children.slice().forEach(c=>p.group.remove(c));
      const pedestrianModel=i%11===0?cyclist:i%9===0?dogWalker:i%4===0?woman:i%5===0?worker:walker;
      const actor=attachCharacter(p.group,pedestrianModel,0.98);
      p.mixer=actor.mixer;p.actions=actor.actions;p.current=actor.current;
    }
    for(let i=0;i<storyActors.length;i++){
      const target=storyActors[i],modelGltf=(i===0?womanHero:i===1?workerHero:hero);
      target.group.children.slice().forEach(c=>target.group.remove(c));
      const actor=attachCharacter(target.group,modelGltf,1);
      target.mixer=actor.mixer;target.actions=actor.actions;target.current=actor.current;
    }
  }
}
async function loadAssetQueue(keys,concurrency,onProgress){
  let cursor=0,completed=0;
  const total=keys.length;
  const worker=async()=>{
    while(cursor<total){
      const key=keys[cursor++];
      await loadAssetKey(key);
      completed++;
      if(onProgress)onProgress(completed,total,key);
    }
  };
  const workers=Array.from({length:Math.min(concurrency,total)},()=>worker());
  await Promise.all(workers);
}
async function loadProductionAssets() {
  let startUnlocked=false;
  const unlockStart=(message)=>{
    if(startUnlocked)return;
    startUnlocked=true;
    $("#start").disabled=false;
    setText("#asset-status",message);
  };
  const fallbackUnlock=setTimeout(()=>{
    unlockStart("CENÁRIO ALTERNATIVO DISPONÍVEL • MODELOS 3D AINDA CARREGANDO");
  },14000);

  // Prioritize the playable character and story cast. The title screen stays up
  // until the essential actor models arrive or the fallback timeout is reached.
  const characterKeys=["walker","hero","woman","womanHero","worker","workerHero","dogWalker","cyclist"];
  await loadAssetQueue(characterKeys,isMobile?2:3,(done,total)=>{
    setText("#asset-status","CARREGANDO PERSONAGENS • "+done+"/"+total);
  });
  applyCharacterAssets();
  clearTimeout(fallbackUnlock);
  unlockStart(loadedModels.walker||loadedModels.hero
    ?"PERSONAGENS PRONTOS • CARREGANDO A CIDADE"
    :"MODELOS ALTERNATIVOS DISPONÍVEIS • CONTINUE PARA JOGAR");

  // Stream the remaining city, store, prop and vehicle assets without blocking play.
  const priority=["tower","apartment","mixedTenant","apartmentBlock","koreanVilla","pencil","streetTree","parkTree","sedan","suv","hatchback","taxi","bike","police","ambulance","fireTruck","deliveryVan","shop","storefront","hospitalBuilding","fireStation","policeStation","townHall","bus","fuelStation","cityLamp","horizontalSignal","trafficLight","stopSign","sidewalkFence","busShelter","hydrant","bench","planter","streetBin","wasteBin","bollard","parkingSign","noParkingSign"];
  const remaining=Object.keys(ASSETS).filter(key=>!attemptedAssets.has(key));
  remaining.sort((a,b)=>{
    const ai=priority.indexOf(a),bi=priority.indexOf(b);
    return (ai<0?999:ai)-(bi<0?999:bi);
  });
  await loadAssetQueue(remaining,isMobile?2:4,(done,total,key)=>{
    if(done%3===0||done===total)setText("#asset-status","CIDADE "+Math.round(done/total*100)+"% • "+key.toUpperCase());
  });

  for(const anchor of buildingAnchors){
    const model=loadedModels[anchor.kind]||null;
    if(model)applyBuildingModel(anchor,model);
    if(anchor.hasStorefront&&loadedModels.storefront){
      anchor.storefrontModels=[];
      const width=12,spacing=12;
      const count=Math.max(1,Math.floor(anchor.w/spacing));
      for(let i=0;i<count;i++){
        const offset=(i-(count-1)/2)*spacing;
        const shopfront=loadedModels.storefront.scene.clone(true);prepModel(shopfront);
        fitModelToDimensions(shopfront,new THREE.Vector3(12,6,2.71));
        shopfront.position.set(anchor.x+offset,0,anchor.z-anchor.d/2-1.28);
        scene.add(shopfront);anchor.storefrontModels.push(shopfront);
      }
    }
  }
  const fuelShop=shopGroups.find(shop=>shop.type==="fuel");
  if(loadedModels.fuelStation&&fuelShop){
    const canopy=loadedModels.fuelStation.scene.clone(true);prepModel(canopy);
    fitModelToDimensions(canopy,new THREE.Vector3(16.2,5.85,12.95));
    canopy.position.add(new THREE.Vector3(fuelShop.x,0,fuelShop.z));
    scene.add(canopy);fuelShop.externalModel=canopy;fuelShop.root.visible=false;
  }
  if(loadedModels.shop){
    const shop=shopGroups.find(s=>s.type==="market");
    const clone=loadedModels.shop.scene.clone(true);prepModel(clone);fitModelToDimensions(clone,new THREE.Vector3(22,6,16));clone.position.add(new THREE.Vector3(shop.x,0,shop.z));scene.add(clone);
    shop.externalModel=clone;shop.root.visible=false;
  }
  for(let i=0;i<vehicles.length;i++){
    const v=vehicles[i];
    const asset=v.kind==="bike"?loadedModels.bike:v.kind==="bus"?loadedModels.bus:loadedModels[v.variant]||loadedModels.sedan;
    if(asset)applyVehicleModel(v,asset);
  }
  for(const anchor of streetTreeAnchors){
    if(loadedModels.streetTree){
      const tree=loadedModels.streetTree.scene.clone(true);prepModel(tree);applyTreeWind(tree);
      fitModelToDimensions(tree,new THREE.Vector3(7.2,8,7.2));
      tree.position.set(anchor.x,0,anchor.z);scene.add(tree);anchor.model=tree;anchor.root.visible=false;
    }
  }
  for(const anchor of parkTreeAnchors){
    if(loadedModels.parkTree){
      const tree=loadedModels.parkTree.scene.clone(true);prepModel(tree);applyTreeWind(tree);
      fitModelToDimensions(tree,new THREE.Vector3(7,5.2,7));
      tree.position.set(anchor.x,0,anchor.z);scene.add(tree);anchor.model=tree;anchor.root.visible=false;
    } else if(loadedModels.streetTree){
      const tree=loadedModels.streetTree.scene.clone(true);prepModel(tree);applyTreeWind(tree);
      fitModelToDimensions(tree,new THREE.Vector3(7.2,8,7.2));
      tree.position.set(anchor.x,0,anchor.z);scene.add(tree);anchor.root.visible=false;
    }
  }
  addImportedSidewalkModules();
  addImportedStreetProps();
  console.info("Carregamento de modelos concluído. Fallbacks permanecem ativos para assets indisponíveis.");
}
loadProductionAssets();

function localPointToVehicle(x,z,vehicle) {
  const dx=x-vehicle.root.position.x,dz=z-vehicle.root.position.z,a=vehicle.root.rotation.y;
  return {x:dx*Math.cos(a)-dz*Math.sin(a),z:dx*Math.sin(a)+dz*Math.cos(a)};
}
function circleOverlapsVehicle(x,z,r,vehicle) {
  const p=localPointToVehicle(x,z,vehicle);
  const qx=THREE.MathUtils.clamp(p.x,-vehicle.halfW,vehicle.halfW);
  const qz=THREE.MathUtils.clamp(p.z,-vehicle.halfL,vehicle.halfL);
  return (p.x-qx)*(p.x-qx)+(p.z-qz)*(p.z-qz)<r*r;
}
function obbOverlapsAabb(cx,cz,halfX,halfZ,yaw,boxCollider) {
  const c=Math.cos(yaw),sn=Math.sin(yaw);
  const localX={x:c,z:-sn},localZ={x:sn,z:c};
  const axes=[{x:1,z:0},{x:0,z:1},localX,localZ];
  for(const axis of axes){
    const ra=halfX*Math.abs(axis.x*localX.x+axis.z*localX.z)+halfZ*Math.abs(axis.x*localZ.x+axis.z*localZ.z);
    const rb=boxCollider.hw*Math.abs(axis.x)+boxCollider.hd*Math.abs(axis.z);
    const distance=Math.abs((cx-boxCollider.x)*axis.x+(cz-boxCollider.z)*axis.z);
    if(distance>ra+rb)return false;
  }
  return true;
}
function obbOverlapsObb(a,b) {
  const ca=Math.cos(a.yaw),sa=Math.sin(a.yaw),cb=Math.cos(b.yaw),sb=Math.sin(b.yaw);
  const ax={x:ca,z:-sa},az={x:sa,z:ca},bx={x:cb,z:-sb},bz={x:sb,z:cb};
  const dx=a.x-b.x,dz=a.z-b.z;
  for(const axis of [ax,az,bx,bz]){
    const ra=a.halfW*Math.abs(axis.x*ax.x+axis.z*ax.z)+a.halfL*Math.abs(axis.x*az.x+axis.z*az.z);
    const rb=b.halfW*Math.abs(axis.x*bx.x+axis.z*bx.z)+b.halfL*Math.abs(axis.x*bz.x+axis.z*bz.z);
    if(Math.abs(dx*axis.x+dz*axis.z)>ra+rb)return false;
  }
  return true;
}
function canPlayerMove(x,z,ignoreActor=null) {
  if(Math.abs(x)>EXTENT-12||Math.abs(z)>EXTENT-12)return false;
  const r=0.42;
  for(const c of getNearbyStaticColliders(x,z,5)){
    if(x+r>c.x-c.hw&&x-r<c.x+c.hw&&z+r>c.z-c.hd&&z-r<c.z+c.hd)return false;
  }
  for(const v of vehicles){ if(v===activeVehicle)continue; if(circleOverlapsVehicle(x,z,r,v))return false; }
  for(const p of people){if(p.group===ignoreActor)continue;const q=p.group.position;if(Math.hypot(x-q.x,z-q.z)<r+0.34)return false;}
  for(const p of storyActors){if(p.group===ignoreActor)continue;const q=p.group.position;if(Math.hypot(x-q.x,z-q.z)<r+0.4)return false;}
  if(ignoreActor&&!inVehicle&&!insideStore&&player.visible&&Math.hypot(x-player.position.x,z-player.position.z)<0.82)return false;
  return true;
}
function canVehicleMove(vehicle,x,z) {
  if(Math.abs(x)>EXTENT-12||Math.abs(z)>EXTENT-12)return false;
  const candidate={x,z,yaw:vehicle.root.rotation.y,halfW:vehicle.halfW+0.12,halfL:vehicle.halfL+0.18};
  for(const c of getNearbyStaticColliders(x,z,Math.max(14,candidate.halfL+candidate.halfW+4))){
    if(obbOverlapsAabb(candidate.x,candidate.z,candidate.halfW,candidate.halfL,candidate.yaw,c))return false;
  }
  for(const other of vehicles){
    if(other===vehicle)continue;
    const obstacle={x:other.root.position.x,z:other.root.position.z,yaw:other.root.rotation.y,halfW:other.halfW,halfL:other.halfL};
    if(obbOverlapsObb(candidate,obstacle))return false;
  }
  const candidateProbe={root:{position:{x:candidate.x,y:0,z:candidate.z},rotation:{y:candidate.yaw}},halfW:candidate.halfW,halfL:candidate.halfL};
  for(const actor of [...people,...storyActors]){
    if(circleOverlapsVehicle(actor.group.position.x,actor.group.position.z,0.38,candidateProbe))return false;
  }
  if(!inVehicle&&!insideStore&&player.visible&&circleOverlapsVehicle(player.position.x,player.position.z,0.48,candidateProbe))return false;
  return true;
}
function nearestVehicle(maxDistance=6) {
  let found=null,best=maxDistance;
  for(const v of vehicles){if(v.forSale)continue;const d=Math.hypot(v.root.position.x-player.position.x,v.root.position.z-player.position.z);if(d<best){best=d;found=v;}}
  return found;
}
function nearestTransitStop(maxDistance=6){
  let found=null,best=maxDistance;
  for(const stop of TRANSIT_STOPS){
    const distance=Math.hypot(stop.x-player.position.x,stop.z-player.position.z);
    if(distance<best){best=distance;found=stop;}
  }
  return found;
}
function findOpenBusAtStop(stop){
  if(!stop)return null;
  return vehicles.find(vehicle=>vehicle.kind==="bus"&&vehicle.routeBus&&vehicle.busDwell>0.2
    &&vehicle.busDoorOpen>0.5&&vehicle.currentStopId===stop.id
    &&Math.hypot(vehicle.root.position.x-stop.x,vehicle.root.position.z-stop.z)<22)||null;
}
function nextBusStop(vehicle){
  if(!vehicle?.routePoints)return null;
  const points=vehicle.routePoints;
  for(let offset=0;offset<points.length;offset++){
    const point=points[(vehicle.routePointIndex+offset)%points.length];
    if(point.stopId&&point.stopId!==vehicle.currentStopId)return point.stopId;
  }
  return null;
}
function leaveBusPassengerAtStop(vehicle,stopId){
  if(!vehicle||busPassenger!==vehicle)return;
  const stop=TRANSIT_STOPS.find(item=>item.id===stopId);
  if(!stop)return;
  busPassenger=null;busPassengerExitStop=null;busPassengerBoardStop=null;
  player.visible=true;
  player.position.set(stop.x+2.8,0,stop.z+2.4);
  playerSpeed=0;
  toast(t("busArrived"));saveGameState();
}
function boardCityBus(stop){
  const bus=findOpenBusAtStop(stop);
  if(!bus){toast(t("waitBus"));return false;}
  busPassenger=bus;
  busPassengerBoardStop=new THREE.Vector3(stop.x,0,stop.z);
  busPassengerExitStop=nextBusStop(bus);
  player.visible=false;playerSpeed=0;
  player.position.copy(bus.root.position);
  toast(t("boardBus"));
  saveGameState();
  return true;
}
function nearestShop() {
  let found=null,best=6.5;
  for(const shop of shopGroups){
    const entranceZ=shop.z-8.4;
    const d=Math.hypot(shop.x-player.position.x,entranceZ-player.position.z);
    if(d<best){best=d;found=shop;}
  }
  return found;
}
function nearestStoryActor(maxDistance=5) {
  let found=null,best=maxDistance;
  for(const a of storyActors){
    if(!a.group.visible)continue;
    const d=Math.hypot(a.group.position.x-player.position.x,a.group.position.z-player.position.z);
    if(d<best){best=d;found=a;}
  }
  return found;
}
function facilityDisplayName(facility){
  const keys={hospital:"hospitalName",cityHall:"cityHallName",fireStation:"fireStationName",policeStation:"policeStationName"};
  return t(keys[facility.id]||"cityHallName");
}
function nearestFacility(maxDistance=7.5){
  let found=null,best=maxDistance;
  for(const facility of facilityGroups){
    const d=Math.hypot(player.position.x-facility.entry.x,player.position.z-facility.entry.z);
    if(d<best){best=d;found=facility;}
  }
  return found;
}
function setFacilityStaffVisible(facility,visible){
  const staffId=facility.id==="hospital"?"lia":facility.id==="cityHall"?"bruno":facility.id==="fireStation"?"paulo":"ines";
  const staff=storyActors.find(actor=>actor.id===staffId);
  if(staff)staff.group.visible=visible;
}
function enterFacility(facility){
  if(insideStore||insideFacility||inVehicle)return;
  const anchor=facility.anchor;
  facilityReturnPosition=player.position.clone();
  removeStaticCollider(anchor.collider);
  const exteriorCameraIndex=cameraOcclusionBoxes.indexOf(anchor.collider);
  if(exteriorCameraIndex>=0)cameraOcclusionBoxes.splice(exteriorCameraIndex,1);
  if(anchor.model)anchor.model.visible=false;
  anchor.fallback.visible=false;
  facility.room.visible=true;
  for(const collider of facility.interiorColliders){addStaticCollider(collider);cameraOcclusionBoxes.push(collider);}
  insideFacility=facility;
  player.position.set(facility.spawn.x,0,facility.spawn.z);
  setFacilityStaffVisible(facility,true);
  if(facility.id==="cityHall"&&missionIndex===2&&missionStage===1)progressMission("marker");
  if(facility.id==="fireStation"&&missionIndex===3&&missionStage===2)progressMission("marker");
  if(sideMission?.id==="civicRoute"&&sideMission.stage===0&&facility.id==="hospital")progressMission("marker");
  if(sideMission?.id==="civicRoute"&&sideMission.stage===1&&facility.id==="fireStation")progressMission("marker");
  toast(t("facilityWelcome")+" "+facilityDisplayName(facility)+". "+t("facilityExit"));
  saveGameState();
}
function leaveFacility(){
  if(!insideFacility)return;
  const facility=insideFacility,anchor=facility.anchor;
  facility.room.visible=false;
  for(const collider of facility.interiorColliders){
    removeStaticCollider(collider);
    const cameraIndex=cameraOcclusionBoxes.indexOf(collider);if(cameraIndex>=0)cameraOcclusionBoxes.splice(cameraIndex,1);
  }
  addStaticCollider(anchor.collider);cameraOcclusionBoxes.push(anchor.collider);
  if(anchor.model)anchor.model.visible=true;else anchor.fallback.visible=true;
  setFacilityStaffVisible(facility,false);
  player.visible=true;
  player.position.copy(facilityReturnPosition||new THREE.Vector3(facility.entry.x,0,facility.entry.z));
  insideFacility=null;facilityReturnPosition=null;
  toast(t("facilityGoodbye")+" "+facilityDisplayName(facility)+".");
  saveGameState();
}
function missionTarget() {
  if(missionIndex>=4&&sideMission){
    if(sideMission.id==="civicRoute"){
      if(sideMission.stage===0)return new THREE.Vector3(450,0,-276);
      if(sideMission.stage===1)return new THREE.Vector3(-250,0,-273);
      if(sideMission.stage===2)return new THREE.Vector3(0,0,0);
      if(sideMission.stage===3)return insideFacility?.id==="cityHall"
        ?storyActors.find(a=>a.id==="bruno")?.group.position||new THREE.Vector3(444,0,146)
        :new THREE.Vector3(450,0,126);
    }
    if(sideMission.id==="transitCheck"){
      if(sideMission.stage===0)return new THREE.Vector3(350,0,-250);
      if(sideMission.stage===1)return new THREE.Vector3(-185,0,187);
      if(sideMission.stage===2)return new THREE.Vector3(215,0,-213);
      if(sideMission.stage===3)return new THREE.Vector3(18,0,76);
    }
    if(sideMission.id==="lostProperty"){
      if(sideMission.stage===0)return new THREE.Vector3(350,0,-250);
      if(sideMission.stage===1)return new THREE.Vector3(18,0,87);
      const police=facilityGroups.find(facility=>facility.id==="policeStation");
      return insideFacility?.id==="policeStation"
        ?storyActors.find(actor=>actor.id==="ines")?.group.position||new THREE.Vector3(344,0,346)
        :police?.entry||new THREE.Vector3(350,0,317);
    }
    if(sideMission.id==="hydrantCheck"){
      if(sideMission.stage===0)return new THREE.Vector3(-13,0,-190);
      if(sideMission.stage===1)return new THREE.Vector3(13,0,110);
      if(sideMission.stage===2)return new THREE.Vector3(213,0,-13);
      const fire=facilityGroups.find(facility=>facility.id==="fireStation");
      return insideFacility?.id==="fireStation"
        ?storyActors.find(actor=>actor.id==="paulo")?.group.position||new THREE.Vector3(-256,0,-254)
        :fire?.entry||new THREE.Vector3(-250,0,-273);
    }
  }
  if(missionIndex===0){
    if(missionStage===0)return new THREE.Vector3(142,0,28);
    if(missionStage===1)return new THREE.Vector3(-238,0,220);
    if(missionStage===2)return new THREE.Vector3(142,0,28);
  }
  if(missionIndex===1){
    if(missionStage===0)return new THREE.Vector3(42,0,-56);
    if(missionStage===1)return new THREE.Vector3(350,0,-250);
    if(missionStage===2)return new THREE.Vector3(0,0,0);
    if(missionStage===3)return new THREE.Vector3(42,0,-56);
  }
  if(missionIndex===2){
    if(missionStage===0)return insideFacility?.id==="hospital"?storyActors.find(a=>a.id==="lia")?.group.position||new THREE.Vector3(444,0,-254):new THREE.Vector3(450,0,-276);
    if(missionStage===1)return new THREE.Vector3(450,0,122);
    if(missionStage===2)return new THREE.Vector3(18,0,76);
    if(missionStage===3)return insideFacility?.id==="hospital"?storyActors.find(a=>a.id==="lia")?.group.position||new THREE.Vector3(444,0,-254):new THREE.Vector3(450,0,-276);
  }
  if(missionIndex===3){
    if(missionStage===0)return new THREE.Vector3(18,0,76);
    if(missionStage===1)return new THREE.Vector3(350,0,-250);
    if(missionStage===2)return new THREE.Vector3(-250,0,-280);
    if(missionStage===3)return new THREE.Vector3(18,0,76);
  }
  return null;
}
function objectiveText() {
  if(missionIndex>=4&&sideMission){
    const route=sideMission.id==="civicRoute"?["civic0","civic1","civic2","civic3"]:sideMission.id==="transitCheck"?["transit0","transit1","transit2","transit3"]:sideMission.id==="lostProperty"?["lost0","lost1","lost2"]:["hydrant0","hydrant1","hydrant2","hydrant3"];
    return t(route[sideMission.stage]||"done");
  }
  if(missionIndex>=4)return t("done");
  if(missionIndex===0)return [t("talk"),t("find"),t("return")][missionStage];
  if(missionIndex===1)return [t("meetMateus"),t("inspectTerminal"),t("visitSquare"),t("returnMateus")][missionStage];
  if(missionIndex===2)return [t("meetLia"),t("cityHall"),t("busStop"),t("returnLia")][missionStage];
  return [t("meetDavi"),t("inspectDepot"),t("visitFireStation"),t("returnDavi")][missionStage];
}
function updateMissionUI() {
  setText("#mission-label",t("objective"));setText("#mission-text",objectiveText());
  const steps=missionIndex>=4&&sideMission?(sideMission.id==="lostProperty"?3:4):([3,4,4,4][Math.min(missionIndex,3)]||4);
  const activeStage=missionIndex>=4&&sideMission?sideMission.stage:missionStage;
  const width=missionIndex>=4&&!sideMission?100:((activeStage+1)/steps)*100;
  $("#mission-progress").style.width=width+"%";
  if(started)saveGameState();
}
function toast(message) {
  setText("#toast",message);$("#toast").classList.remove("hidden");toastTime=2.8;
}
function updateMoney() { setText("#money",t("money")+"  $"+money.toLocaleString("en-US"));setText("#energy-fill","");$("#energy-fill").style.width=energy+"%"; }
function updateHUD() {
  setText("#district",t("district"));updateMoney();updateMissionUI();
}
function progressMission(actorOrMarker) {
  if(missionIndex>=4&&sideMission){
    if(sideMission.id==="civicRoute"){
      if(sideMission.stage<3&&actorOrMarker==="marker"){
        sideMission.stage++;
        toast(t("civicStep"+sideMission.stage));
        updateMissionUI();return;
      }
      if(sideMission.stage===3&&actorOrMarker?.id==="bruno"){
        sideMission=null;money+=650;updateHUD();
        toast(t("civicComplete"));
        if(insideFacility?.id==="cityHall")leaveFacility();
        return;
      }
    }else if(sideMission.id==="transitCheck"){
      if(sideMission.stage<3&&actorOrMarker==="marker"){
        sideMission.stage++;
        toast(t("transitStep"+sideMission.stage));
        updateMissionUI();return;
      }
      if(sideMission.stage===3&&actorOrMarker?.id==="davi"){
        sideMission=null;money+=850;updateHUD();
        toast(t("transitComplete"));return;
      }
    }
    else if(sideMission.id==="lostProperty"){
      if(sideMission.stage<2&&actorOrMarker==="marker"){
        sideMission.stage++;
        if(sideMission.stage===1){
          lostPropertyBag.visible=true;addStaticCollider(lostBagCollider);
        }else{
          lostPropertyBag.visible=false;removeStaticCollider(lostBagCollider);
        }
        toast(sideMission.stage===1?t("lostPropertyStep1"):t("lost2"));
        updateMissionUI();return;
      }
      if(sideMission.stage===2&&actorOrMarker?.id==="ines"){
        sideMission=null;lostPropertyBag.visible=false;removeStaticCollider(lostBagCollider);money+=500;updateHUD();toast(t("lostPropertyComplete"));
        if(insideFacility?.id==="policeStation")leaveFacility();
        return;
      }
    }
    else if(sideMission.id==="hydrantCheck"){
      if(sideMission.stage<3&&actorOrMarker==="marker"){
        sideMission.stage++;
        toast(t("hydrantStep"+sideMission.stage));
        updateMissionUI();return;
      }
      if(sideMission.stage===3&&actorOrMarker?.id==="paulo"){
        sideMission=null;money+=700;updateHUD();toast(t("hydrantComplete"));
        if(insideFacility?.id==="fireStation")leaveFacility();
        return;
      }
    }
    return;
  }
  if(missionIndex===0){
    if(missionStage===0&&actorOrMarker&&actorOrMarker.id==="joana"){missionStage=1;toast(t("story1"));updateMissionUI();}
    else if(missionStage===1&&actorOrMarker&&actorOrMarker.id==="rafael"){missionStage=2;toast(t("story3"));updateMissionUI();}
    else if(missionStage===2&&actorOrMarker&&actorOrMarker.id==="joana"){missionIndex=1;missionStage=0;money+=700;toast("Capítulo 1 concluído • +$700");updateHUD();}
  } else if(missionIndex===1){
    if(missionStage===0&&actorOrMarker&&actorOrMarker.id==="mateus"){missionStage=1;toast("Mateus pediu para verificar os registros públicos.");updateMissionUI();}
    else if(missionStage===1&&actorOrMarker==="marker"){missionStage=2;toast("Terminal verificado. Passe pela praça central.");updateMissionUI();}
    else if(missionStage===2&&actorOrMarker==="marker"){missionStage=3;toast("Última etapa: volte ao mercado.");updateMissionUI();}
    else if(missionStage===3&&actorOrMarker&&actorOrMarker.id==="mateus"){missionIndex=2;missionStage=0;money+=950;toast("Capítulo 2 concluído • +$950");updateHUD();}
  } else if(missionIndex===2){
    if(missionStage===0&&actorOrMarker&&actorOrMarker.id==="lia"){missionStage=1;toast(t("chapter3"));updateMissionUI();}
    else if(missionStage===1&&actorOrMarker==="marker"){missionStage=2;toast("Comunicado entregue. Confira o mapa atualizado no ponto de ônibus.");updateMissionUI();}
    else if(missionStage===2&&actorOrMarker==="marker"){missionStage=3;toast("Mapa conferido. Volte ao hospital.");updateMissionUI();}
    else if(missionStage===3&&actorOrMarker&&actorOrMarker.id==="lia"){missionIndex=3;missionStage=0;money+=1200;toast("Capítulo 3 concluído • +$1.200");updateHUD();}
  } else if(missionIndex===3){
    if(missionStage===0&&actorOrMarker&&actorOrMarker.id==="davi"){missionStage=1;toast(t("chapter4"));updateMissionUI();}
    else if(missionStage===1&&actorOrMarker==="marker"){missionStage=2;toast("Horários conferidos. Leve o relatório ao quartel de bombeiros.");updateMissionUI();}
    else if(missionStage===2&&actorOrMarker==="marker"){missionStage=3;toast("Relatório entregue. Volte ao ponto de ônibus.");updateMissionUI();}
    else if(missionStage===3&&actorOrMarker&&actorOrMarker.id==="davi"){missionIndex=4;missionStage=0;money+=1500;toast("Capítulo 4 concluído • campanha principal finalizada • +$1.500");updateHUD();}
  }
}
function enterShop(shop) {
  shop.returnPosition=null;
  if(shop.type==="fuel"){
    const vehicle=inVehicle&&activeVehicle?activeVehicle:vehicles
      .filter(v=>!v.ai&&v.parked&&Math.hypot(v.root.position.x-shop.x,v.root.position.z-shop.z)<16)
      .sort((a,b)=>Math.hypot(a.root.position.x-shop.x,a.root.position.z-shop.z)-Math.hypot(b.root.position.x-shop.x,b.root.position.z-shop.z))[0];
    if(!vehicle){toast("Estacione um veículo junto às bombas.");return;}
    shop.serviceVehicle=vehicle;
    if(inVehicle&&activeVehicle){
      const a=activeVehicle.root.rotation.y;
      shop.returnPosition=new THREE.Vector3(
        activeVehicle.root.position.x+Math.cos(a)*2.55,0,
        activeVehicle.root.position.z-Math.sin(a)*2.55
      );
      stopVehicleSiren(activeVehicle);activeVehicle.speed=0;activeVehicle.parked=true;activeVehicle.driver.visible=false;
      inVehicle=false;activeVehicle=null;player.visible=true;
    }
  }
  insideStore=shop;
  if(!shop.returnPosition)shop.returnPosition=player.position.clone();
  if(shop.walkable){
    for(const collider of shop.exteriorColliders){
      removeStaticCollider(collider);
    }
    for(const collider of shop.interiorColliders)addStaticCollider(collider);
    player.position.set(shop.x,0,shop.z-3.2);
    player.visible=true;
  }else{
    player.visible=false;
  }
  shop.interior.visible=true;shop.root.visible=false;if(shop.externalModel)shop.externalModel.visible=false;
  $("#store-panel").classList.remove("hidden");renderShop(shop);
}
function leaveShop() {
  if(!insideStore)return;
  const leaving=insideStore;
  leaving.interior.visible=false;
  leaving.root.visible=!leaving.externalModel;
  if(leaving.externalModel)leaving.externalModel.visible=true;
  if(leaving.walkable){
    for(const collider of leaving.interiorColliders){
      removeStaticCollider(collider);
    }
    for(const collider of leaving.exteriorColliders)addStaticCollider(collider);
  }
  player.visible=true;player.position.copy(leaving.returnPosition||new THREE.Vector3(leaving.x,0,leaving.z-12));
  $("#store-panel").classList.add("hidden");insideStore=null;
}
function renderShop(shop) {
  const name=shop.type==="market"?t("market"):shop.type==="garage"?t("garage"):shop.type==="fuel"?t("fuelStation"):shop.type==="dealer"?t("dealer"):t("clothing");
  setText("#store-title",name);
  const description=shop.type==="garage"?t("parkVehicle"):shop.type==="fuel"?"Abastecimento para veículos estacionados nas bombas.":shop.type==="dealer"?t("dealerDesc"):"Produtos e serviços locais para sua jornada.";
  setText("#store-description",description);
  const nearbyGarageVehicle=shop.type==="garage"?vehicles
    .filter(v=>!v.ai&&v.parked&&Math.hypot(v.root.position.x-shop.x,v.root.position.z-shop.z)<18)
    .sort((a,b)=>Math.hypot(a.root.position.x-shop.x,a.root.position.z-shop.z)-Math.hypot(b.root.position.x-shop.x,b.root.position.z-shop.z))[0]:null;
  const engineLevel=nearbyGarageVehicle?.upgrades?.engine||0,handlingLevel=nearbyGarageVehicle?.upgrades?.handling||0;
  if(shop.type==="dealer"){
    const offers=(shop.displayVehicles||[]).map(vehicle=>({
      id:vehicle.saleId,
      name:t(vehicle.saleNameKey),
      price:vehicle.salePrice,
      desc:vehicle.forSale?t("dealerVehicleDesc"):t("soldOut"),
      available:vehicle.forSale
    }));
    $("#store-items").innerHTML=offers.map(item=>'<div class="store-item"><div><strong>'+item.name+'</strong><small>'+item.desc+'</small></div><button data-buy="'+item.id+'" '+(item.available?"":"disabled")+'>$'+item.price+' • '+t("buy")+'</button></div>').join("");
    setText("#store-balance",t("money")+"  $"+money);
    document.querySelectorAll("[data-buy]").forEach(btn=>btn.addEventListener("click",()=>buyStoreItem(btn.dataset.buy,shop)));
    return;
  }
  const items=shop.type==="market"
    ? [{id:"snack",name:t("snack"),price:15,desc:"Recupere energia."}]
    : shop.type==="garage"
      ? [{id:"repair",name:t("repair"),price:80,desc:"Restaura a condição do veículo atual."},{id:"engine",name:t("engineTune")+" ("+engineLevel+"/2)",price:450,desc:t("engineDesc")},{id:"handling",name:t("handlingTune")+" ("+handlingLevel+"/2)",price:350,desc:t("handlingDesc")},{id:"paintBlue",name:t("paintBlue"),price:220,desc:"Pintura externa do veículo."},{id:"paintRed",name:t("paintRed"),price:220,desc:"Pintura externa do veículo."},{id:"paintSilver",name:t("paintSilver"),price:220,desc:"Pintura externa do veículo."},{id:"paintBlack",name:t("paintBlack"),price:220,desc:"Pintura externa do veículo."}]
      : shop.type==="fuel"
        ? [{id:"fuel",name:t("fuel"),price:75,desc:"Complete o tanque do veículo estacionado no posto."}]
        : [{id:"outfit",name:t("outfit"),price:90,desc:"Mude o visual do personagem."}];
  $("#store-items").innerHTML=items.map(it=>'<div class="store-item"><div><strong>'+it.name+'</strong><small>'+it.desc+'</small></div><button data-buy="'+it.id+'">$'+it.price+' • '+t("buy")+'</button></div>').join("");
  setText("#store-balance",t("money")+"  $"+money);
  document.querySelectorAll("[data-buy]").forEach(btn=>btn.addEventListener("click",()=>buyStoreItem(btn.dataset.buy,shop)));
}
function buyStoreItem(id,shop) {
  if(shop.type==="dealer"){
    const vehicle=(shop.displayVehicles||[]).find(item=>item.saleId===id&&item.forSale);
    if(!vehicle){toast(t("soldOut"));renderShop(shop);return;}
    if(money<vehicle.salePrice){toast(t("noMoney"));return;}
    money-=vehicle.salePrice;
    vehicle.forSale=false;vehicle.owned=true;vehicle.ai=false;vehicle.parked=true;
    vehicle.speed=0;vehicle.velocity.set(0,0,0);vehicle.fuel=100;vehicle.health=100;
    vehicle.upgrades={engine:0,handling:0};applyVehicleUpgrades(vehicle);
    lastUsedVehicleIndex=vehicles.indexOf(vehicle);
    toast(t("vehiclePurchased"));
    updateHUD();saveGameState();renderShop(shop);return;
  }
  const prices={snack:15,repair:80,engine:450,handling:350,paintBlue:220,paintRed:220,paintSilver:220,paintBlack:220,outfit:90,fuel:75},price=prices[id]||99999;
  if(money<price){toast(t("noMoney"));return;}
  let serviceVehicle=null;
  if(["repair","engine","handling","paintBlue","paintRed","paintSilver","paintBlack"].includes(id)){
    serviceVehicle=vehicles.filter(v=>!v.ai&&v.parked&&Math.hypot(v.root.position.x-shop.x,v.root.position.z-shop.z)<18)
      .sort((a,b)=>Math.hypot(a.root.position.x-shop.x,a.root.position.z-shop.z)-Math.hypot(b.root.position.x-shop.x,b.root.position.z-shop.z))[0];
    if(!serviceVehicle){toast("Estacione um veículo perto da oficina.");return;}
    if((id==="engine"&&(serviceVehicle.upgrades.engine||0)>=2)||(id==="handling"&&(serviceVehicle.upgrades.handling||0)>=2)){
      toast(t("maxUpgrade"));return;
    }
  }
  if(id==="fuel"){
    serviceVehicle=shop.serviceVehicle;
    if(!serviceVehicle||Math.hypot(serviceVehicle.root.position.x-shop.x,serviceVehicle.root.position.z-shop.z)>=16){
      toast("Estacione um veículo junto às bombas.");return;
    }
  }
  money-=price;
  if(serviceVehicle)lastUsedVehicleIndex=vehicles.indexOf(serviceVehicle);
  if(id==="repair"){serviceVehicle.health=100;toast(t("repaired"));}
  else if(id==="engine"){
    serviceVehicle.upgrades.engine=Math.min(2,(serviceVehicle.upgrades.engine||0)+1);
    applyVehicleUpgrades(serviceVehicle);toast(t("bought")+" • "+t("engineTune")+" "+serviceVehicle.upgrades.engine+"/2");
  }else if(id==="handling"){
    serviceVehicle.upgrades.handling=Math.min(2,(serviceVehicle.upgrades.handling||0)+1);
    applyVehicleUpgrades(serviceVehicle);toast(t("bought")+" • "+t("handlingTune")+" "+serviceVehicle.upgrades.handling+"/2");
  }else if(VEHICLE_PAINT_COLORS[id]){
    applyVehiclePaint(serviceVehicle,VEHICLE_PAINT_COLORS[id]);
    toast(t("bought")+" • "+t(id));
  }
  else if(id==="fuel"){serviceVehicle.fuel=100;toast("Tanque abastecido.");shop.serviceVehicle=serviceVehicle;}
  else if(id==="snack"){energy=Math.min(100,energy+45);toast(t("bought")+" • energia "+Math.round(energy)+"%");}
  else if(id==="outfit"){
    const tint=rand()>0.5?0x344e66:0x675248;M.shirt.color.setHex(tint);
    playerFallback.traverse(o=>{if(o.isMesh&&o.userData.clothing&&o.material){o.material.color.setHex(tint);}});
    if(playerActor.model)playerActor.model.traverse(o=>{if(o.isMesh&&o.material){const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){if(m.color&&/shirt|hood|top|jacket|cloth/i.test(o.name+" "+m.name))m.color.setHex(tint);}}});
    toast(t("bought"));
  }
  updateMoney();saveGameState();renderShop(shop);
}
function canInteractWithFacilityStaff(actor){
  if(!actor||!insideFacility)return false;
  if(missionIndex===2&&insideFacility.id==="hospital"&&["lia"].includes(actor.id)&&[0,3].includes(missionStage))return true;
  if(missionIndex>=4){
    if(sideMission?.id==="civicRoute"&&sideMission.stage===3&&insideFacility.id==="cityHall"&&actor.id==="bruno")return true;
    if(sideMission?.id==="lostProperty"&&sideMission.stage===2&&insideFacility.id==="policeStation"&&actor.id==="ines")return true;
    if(sideMission?.id==="hydrantCheck"&&sideMission.stage===3&&insideFacility.id==="fireStation"&&actor.id==="paulo")return true;
    if(sideMission)return false;
    if(insideFacility.id==="hospital"&&actor.id==="lia")return true;
    if(insideFacility.id==="cityHall"&&actor.id==="bruno")return true;
    if(insideFacility.id==="fireStation"&&actor.id==="paulo")return true;
    if(insideFacility.id==="policeStation"&&actor.id==="ines")return true;
  }
  return false;
}
function storyDialogueFor(actor){
  const language=settings.language==="en"?"en":settings.language==="es"?"es":"pt";
  const side=Boolean(sideMission);
  const lines={
    pt:{
      joanaStart:["Você chegou na hora certa. Sou Joana, responsável pela oficina.","Estamos reorganizando o estoque, mas os documentos do inventário desapareceram.","Rafael estava conferindo o depósito antigo. Converse com ele e veja se encontrou alguma pista."],
      joanaReturn:["Você encontrou os documentos! Agora conseguimos conferir o estoque e retomar o trabalho.","Obrigada pela ajuda. A oficina vai voltar a funcionar normalmente."],
      joanaOther:["A oficina está aberta. Quando precisar revisar seu veículo, fale com a equipe."],
      rafael:["Encontrei uma pasta no depósito, perto das prateleiras do fundo.","Parece ser exatamente o que Joana estava procurando. Leve os documentos de volta para a oficina."],
      mateusStart:["Oi! Sou Mateus, trabalho no Mercado Alameda.","A prefeitura publicou novos registros sobre os serviços do bairro.","Confira o terminal público e depois passe pela praça. Assim teremos uma visão melhor da região."],
      mateusReturn:["Ótimo trabalho. Os registros foram conferidos e a praça está incluída no levantamento.","Vou encaminhar tudo para a equipe responsável. Obrigado por participar."],
      mateusOther:["Os avisos do mercado ficam no quadro perto da entrada. Tenha um bom dia!"],
      liaStart:["Olá, sou Lia, da equipe de atendimento do Hospital Alameda.","Estamos organizando uma campanha comunitária de saúde.","Leve o comunicado à prefeitura e confira o mapa atualizado no ponto de ônibus. Depois volte para me contar."],
      liaReturn:["As informações chegaram aos bairros. Isso vai ajudar a comunidade a encontrar os serviços certos.","Obrigada por conferir cada ponto."],
      liaService:["Bem-vindo ao atendimento do hospital. Posso ajudar a recuperar seu vigor.","Seu atendimento foi concluído. Cuide-se!"],
      daviStart:["Oi, sou Davi. Estou ajudando a atualizar as linhas de transporte de Alameda.","Precisamos conferir os registros do terminal e entregar um relatório ao quartel de bombeiros.","Depois volte aqui para validarmos os pontos."],
      daviReturn:["Tudo conferido. Com os horários atualizados, os moradores terão informações melhores para planejar seus trajetos.","Valeu pela ajuda!"],
      daviOther:["Os horários ficam disponíveis nos pontos sinalizados. Consulte o mapa para encontrar cada parada."],
      brunoStart:["Sou Bruno, da prefeitura. Estamos fazendo uma revisão dos serviços públicos.","Visite o hospital, o quartel e a praça central. Depois volte para registrarmos a inspeção."],
      brunoRouteComplete:["Você conferiu os principais serviços públicos. A prefeitura já pode registrar a inspeção.","Muito obrigado por ajudar a manter as informações da cidade atualizadas."],
      brunoRepeat:["A prefeitura mantém avisos e informações sobre os serviços municipais. Obrigado pela visita."],
      daviSideStart:["Estamos revisando os pontos de ônibus de Alameda.","Confira o terminal, visite as paradas dos distritos industrial e sul e depois volte aqui.","O mapa marca cada parada para ajudar no percurso."],
      daviSideComplete:["Todos os pontos foram conferidos e as informações de transporte estão atualizadas.","Obrigado por ajudar quem depende dos ônibus da cidade."],
      pauloJob:["Sou Paulo, do quartel de bombeiros. Estamos fazendo uma inspeção preventiva dos hidrantes públicos.","Confira os três pontos marcados no mapa e volte ao quartel para entregar a lista."],pauloComplete:["Os três hidrantes foram conferidos. A equipe já pode atualizar o registro de manutenção.","Obrigado por ajudar a manter os equipamentos públicos em boas condições."],paulo:["Sou Paulo, do quartel de bombeiros. A equipe mantém ações de prevenção e apoio à comunidade.","O prédio está aberto para informações sobre os serviços da cidade."],
      inesLostStart:["Olá, sou Inês, da Delegacia Central. Recebemos um registro de uma mochila esquecida no terminal.","Confira o registro e procure a mochila no ponto central. Quando encontrar, traga-a de volta para mim."],
      inesLostComplete:["Você encontrou a mochila! Vou registrar a devolução para que a pessoa responsável possa recuperá-la.","Obrigado por ajudar no atendimento de objetos perdidos."],
      ines:["Sou Inês, da Delegacia Central. O balcão de atendimento orienta moradores sobre documentos e objetos perdidos.","Posso explicar onde procurar os serviços municipais."]
    },
    en:{
      joanaStart:["You arrived just in time. I'm Joana, and I run the garage.","We're reorganizing the inventory, but the records have gone missing.","Rafael was checking the old depot. Talk to him and see whether he found a clue."],
      joanaReturn:["You found the records! Now we can check the inventory and get the garage back on track.","Thank you for helping. We can get back to work."],
      joanaOther:["The garage is open. Talk to the team whenever your vehicle needs service."],
      rafael:["I found a folder at the old depot, near the back shelves.","It looks like what Joana was searching for. Take the records back to the garage."],
      mateusStart:["Hi! I'm Mateus. I work at Alameda Market.","The city has published new records about neighborhood services.","Check the public terminal and then visit the square so we can complete the review."],
      mateusReturn:["Great work. The records are checked and the square is included in the review.","I'll send everything to the team. Thanks for taking part."],
      mateusOther:["Market notices are posted on the board near the entrance. Have a good day!"],
      liaStart:["Hello, I'm Lia from Alameda Hospital's reception team.","We're organizing a community health campaign.","Take the notice to city hall, check the updated map at the bus stop, and come back to tell me."],
      liaReturn:["The information has reached the neighborhoods. That will help residents find the right services.","Thank you for checking every location."],
      liaService:["Welcome to the hospital. I can help restore your energy.","Your check-up is complete. Take care!"],
      daviStart:["Hi, I'm Davi. I'm helping update Alameda's public transport routes.","We need to check the terminal records and deliver a report to the fire station.","Come back here afterwards so we can validate the stops."],
      daviReturn:["Everything is checked. Updated schedules will make it easier for residents to plan their trips.","Thanks for your help!"],
      daviOther:["Schedules are posted at marked stops. Check the map to find them."],
      brunoStart:["I'm Bruno from city hall. We're reviewing public services.","Visit the hospital, the fire station and the central square. Then return so we can record the inspection."],
      brunoRouteComplete:["You've checked the main public services. City hall can now record the inspection.","Thanks for helping keep the city's service information up to date."],
      brunoRepeat:["City hall provides notices and information about municipal services. Thanks for stopping by."],
      daviSideStart:["We're reviewing Alameda's bus stops.","Check the terminal, visit the industrial and south district stops, then come back here.","The minimap marks each stop to help you plan the route."],
      daviSideComplete:["All stops have been checked and the transit information is up to date.","Thanks for helping the people who rely on the city's buses."],
      pauloJob:["I am Paulo from the fire station. We are carrying out a preventive check of public fire hydrants.","Check the three marked locations, then return here with the list."],pauloComplete:["All three hydrants have been checked. The team can now update the maintenance record.","Thanks for helping keep public equipment in good condition."],paulo:["I'm Paulo from the fire station. Our team supports prevention and community services.","You can ask here about the city's public services."],
      inesLostStart:["Hello, I'm Ines at the central police station. We received a report about a backpack left at the terminal.","Check the record and look for the backpack at the central stop. Bring it back here when you find it."],
      inesLostComplete:["You found the backpack! I'll record its return so its owner can collect it.","Thank you for helping with the lost-property desk."],
      ines:["I'm Ines from the central police station. The front desk helps residents with documents and lost property.","I can point you toward the right municipal service."]
    },
    es:{
      joanaStart:["Llegaste justo a tiempo. Soy Joana y estoy a cargo del taller.","Estamos reorganizando el inventario, pero los documentos han desaparecido.","Rafael estaba revisando el antiguo depósito. Habla con él para ver si encontró alguna pista."],
      joanaReturn:["¡Encontraste los documentos! Ahora podemos revisar el inventario y retomar el trabajo.","Gracias por ayudar. El taller podrá volver a funcionar."],
      joanaOther:["El taller está abierto. Habla con el equipo cuando necesites revisar tu vehículo."],
      rafael:["Encontré una carpeta en el antiguo depósito, cerca de las estanterías del fondo.","Parece ser lo que Joana buscaba. Lleva los documentos de vuelta al taller."],
      mateusStart:["¡Hola! Soy Mateus y trabajo en el Mercado Alameda.","La ciudad publicó nuevos registros sobre los servicios del barrio.","Consulta el terminal público y luego visita la plaza para completar la revisión."],
      mateusReturn:["Buen trabajo. Los registros están revisados y la plaza está incluida en el informe.","Enviaré todo al equipo. Gracias por participar."],
      mateusOther:["Los avisos del mercado están en el panel junto a la entrada. ¡Buen día!"],
      liaStart:["Hola, soy Lia, del equipo de atención del Hospital Alameda.","Estamos organizando una campaña comunitaria de salud.","Lleva el aviso al ayuntamiento, consulta el mapa actualizado en la parada y vuelve para contarme."],
      liaReturn:["La información llegó a los barrios. Eso ayudará a los vecinos a encontrar los servicios adecuados.","Gracias por revisar cada lugar."],
      liaService:["Bienvenido al hospital. Puedo ayudarte a recuperar energía.","La atención ha terminado. ¡Cuídate!"],
      daviStart:["Hola, soy Davi. Estoy ayudando a actualizar las rutas de transporte de Alameda.","Tenemos que revisar los registros de la terminal y llevar un informe al parque de bomberos.","Después vuelve aquí para validar las paradas."],
      daviReturn:["Todo está revisado. Los horarios actualizados ayudarán a planificar los viajes.","¡Gracias por tu ayuda!"],
      daviOther:["Los horarios están disponibles en las paradas señalizadas. Consulta el mapa."],
      brunoStart:["Soy Bruno, del ayuntamiento. Estamos revisando los servicios públicos.","Visita el hospital, el parque de bomberos y la plaza central. Después vuelve para registrar la inspección."],
      brunoRouteComplete:["Has revisado los principales servicios públicos. El ayuntamiento ya puede registrar la inspección.","Gracias por ayudar a mantener actualizada la información de la ciudad."],
      brunoRepeat:["El ayuntamiento ofrece avisos e información sobre los servicios municipales. Gracias por venir."],
      daviSideStart:["Estamos revisando las paradas de autobús de Alameda.","Consulta la terminal, visita las paradas de los distritos industrial y sur y luego vuelve aquí.","El minimapa señala cada parada para ayudarte con el recorrido."],
      daviSideComplete:["Todas las paradas están revisadas y la información de transporte está actualizada.","Gracias por ayudar a quienes utilizan los autobuses de la ciudad."],
      pauloJob:["Soy Paulo, del parque de bomberos. Estamos realizando una revisión preventiva de los hidrantes públicos.","Revisa los tres puntos marcados en el mapa y regresa aquí con la lista."],pauloComplete:["Los tres hidrantes han sido revisados. El equipo puede actualizar el registro de mantenimiento.","Gracias por ayudar a mantener los equipos públicos en buenas condiciones."],paulo:["Soy Paulo, del parque de bomberos. Nuestro equipo apoya acciones de prevención y servicios comunitarios.","Aquí puedes consultar información sobre los servicios de la ciudad."],
      inesLostStart:["Hola, soy Inés de la comisaría central. Recibimos un aviso sobre una mochila olvidada en la terminal.","Consulta el registro y busca la mochila en la parada central. Cuando la encuentres, tráela aquí."],
      inesLostComplete:["¡Encontraste la mochila! Registraré la devolución para que su dueño pueda recogerla.","Gracias por ayudar en la oficina de objetos perdidos."],
      ines:["Soy Inés, de la comisaría central. Recepción orienta a los vecinos sobre documentos y objetos perdidos.","Puedo indicarte dónde buscar el servicio adecuado."]
    }
  }[language];
  if(actor.id==="joana"){
    if(missionIndex===0&&missionStage===0)return lines.joanaStart;
    if(missionIndex===0&&missionStage===2)return lines.joanaReturn;
    return lines.joanaOther;
  }
  if(actor.id==="rafael")return lines.rafael;
  if(actor.id==="mateus"){
    if(missionIndex===1&&missionStage===0)return lines.mateusStart;
    if(missionIndex===1&&missionStage===3)return lines.mateusReturn;
    return lines.mateusOther;
  }
  if(actor.id==="lia"){
    if(missionIndex===2&&missionStage===0)return lines.liaStart;
    if(missionIndex===2&&missionStage===3)return lines.liaReturn;
    return lines.liaService;
  }
  if(actor.id==="davi"){
    if(missionIndex===3&&missionStage===0)return lines.daviStart;
    if(missionIndex===3&&missionStage===3)return lines.daviReturn;
    if(missionIndex>=4&&sideMission?.id==="transitCheck"&&sideMission.stage===3)return lines.daviSideComplete;
    if(missionIndex>=4&&!side)return lines.daviSideStart;
    return lines.daviOther;
  }
  if(actor.id==="bruno"){
    if(missionIndex>=4&&sideMission?.id==="civicRoute"&&sideMission.stage===3)return lines.brunoRouteComplete;
    if(missionIndex>=4&&!side)return lines.brunoStart;
    return lines.brunoRepeat;
  }
  if(actor.id==="paulo"){
    if(missionIndex>=4&&sideMission?.id==="hydrantCheck"&&sideMission.stage===3)return lines.pauloComplete;
    if(missionIndex>=4&&!side)return lines.pauloJob;
    return lines.paulo;
  }
  if(actor.id==="ines"){
    if(missionIndex>=4&&sideMission?.id==="lostProperty"&&sideMission.stage===2)return lines.inesLostComplete;
    if(missionIndex>=4&&!side)return lines.inesLostStart;
    return lines.ines;
  }
  return [actor.name];
}
function openDialogue(actor,lines,onComplete){
  if(dialogueOpen)return;
  dialogueLines=(Array.isArray(lines)?lines:[String(lines)]).filter(Boolean);
  if(!dialogueLines.length)return;
  dialogueIndex=0;dialogueOnComplete=onComplete;dialogueOpen=true;
  setText("#dialogue-speaker",actor?.name?.split(" • ")[0]||actor?.name||"ALAMEDA CITY");
  setText("#dialogue-chapter","GRAND CRIMINAL II");
  const avatar=$("#dialogue-avatar");if(avatar)avatar.textContent=(actor?.name||"A").trim().charAt(0).toUpperCase();
  $("#dialogue-panel").classList.remove("hidden");
  document.exitPointerLock?.();
  renderDialogueLine();
}
function renderDialogueLine(){
  setText("#dialogue-line",dialogueLines[dialogueIndex]||"");
  setText("#dialogue-counter",(dialogueIndex+1)+" / "+dialogueLines.length);
  setText("#dialogue-next",dialogueIndex===dialogueLines.length-1?(settings.language==="en"?"FINISH":settings.language==="es"?"FINALIZAR":"FINALIZAR"):(settings.language==="en"?"CONTINUE":settings.language==="es"?"CONTINUAR":"CONTINUAR"));
}
function closeDialogue(){
  if(!dialogueOpen)return;
  dialogueOpen=false;$("#dialogue-panel").classList.add("hidden");
  const callback=dialogueOnComplete;dialogueOnComplete=null;dialogueLines=[];
  if(callback)callback();
}
function advanceDialogue(){
  if(!dialogueOpen)return;
  if(dialogueIndex<dialogueLines.length-1){dialogueIndex++;renderDialogueLine();}
  else closeDialogue();
}
function interactWithStoryActor(actor){
  if(!actor)return;
  const complete=()=>{
    if(missionIndex>=4&&sideMission){progressMission(actor);return;}
    if(missionIndex>=4&&actor.id==="bruno"){
      sideMission={id:"civicRoute",stage:0};toast(t("civicJob"));updateMissionUI();return;
    }
    if(missionIndex>=4&&actor.id==="davi"){
      sideMission={id:"transitCheck",stage:0};toast(t("transitJob"));updateMissionUI();return;
    }
    if(missionIndex>=4&&actor.id==="ines"){
      sideMission={id:"lostProperty",stage:0};toast(t("lostPropertyJob"));updateMissionUI();return;
    }
    if(missionIndex>=4&&actor.id==="paulo"){
      sideMission={id:"hydrantCheck",stage:0};toast(t("hydrantJob"));updateMissionUI();return;
    }
    if(missionIndex>=4&&actor.id==="lia"){
      energy=100;updateMoney();toast("Atendimento no hospital concluído. Vigor restaurado.");saveGameState();return;
    }
    progressMission(actor);
  };
  openDialogue(actor,storyDialogueFor(actor),complete);
}
function ensureVehicleHeadlights(vehicle){
  if(!vehicle||vehicle.headlights.length)return;
  const frontZ=Math.max(1.8,vehicle.halfL*0.9);
  const headY=vehicle.kind==="bike"?0.94:vehicle.kind==="bus"?2.05:vehicle.variant==="fireTruck"?2.05:vehicle.variant==="ambulance"?1.18:0.72;
  const sides=vehicle.kind==="bike"?[0]:[-1,1];
  for(const side of sides){
    const headlight=new THREE.SpotLight(0xffedcf,0,52,vehicle.kind==="bike"?0.38:0.3,0.56,2);
    const target=new THREE.Object3D();
    headlight.position.set(side*(vehicle.kind==="bike"?0:vehicle.kind==="bus"?0.93:0.68),headY,frontZ);
    target.position.set(side*0.55,headY*0.35,frontZ+24);
    headlight.target=target;headlight.castShadow=false;
    vehicle.chassis.add(headlight);vehicle.chassis.add(target);
    headlight.userData.gc2Target=target;
    vehicle.headlights.push(headlight);
  }
}
function clearVehicleHeadlights(vehicle){
  if(!vehicle)return;
  for(const lamp of vehicle.headlights){
    vehicle.chassis.remove(lamp);
    if(lamp.userData.gc2Target)vehicle.chassis.remove(lamp.userData.gc2Target);
  }
  vehicle.headlights.length=0;
}
function interact() {
  if(dialogueOpen){advanceDialogue();return;}
  if(busPassenger){
    if(busPassenger.busDoorOpen>0.55&&busPassenger.busDwell>0.25){leaveBusPassengerAtStop(busPassenger,busPassenger.currentStopId);return;}
    toast(t("waitBus"));return;
  }
  if(insideStore){leaveShop();return;}
  if(insideFacility){
    const staff=nearestStoryActor(5);
    if(staff&&canInteractWithFacilityStaff(staff)){interactWithStoryActor(staff);return;}
    leaveFacility();return;
  }
  if(inVehicle&&activeVehicle){
    const fuelStation=shopGroups.find(shop=>shop.type==="fuel");
    if(fuelStation){
      const fuelDistance=Math.hypot(activeVehicle.root.position.x-fuelStation.x,activeVehicle.root.position.z-fuelStation.z);
      if(fuelDistance<18){
        if(Math.abs(activeVehicle.speed)>1.2){toast("Pare o veículo junto às bombas para abastecer.");return;}
        enterShop(fuelStation);return;
      }
    }
    inVehicle=false;stopVehicleSiren(activeVehicle);activeVehicle.speed=0;activeVehicle.velocity.set(0,0,0);activeVehicle.parked=true;activeVehicle.driver.visible=false;
    activeVehicle.turnSignal="off";activeVehicle.turnSignalHold=0;
    for(const side of ["left","right"])for(const material of activeVehicle.turnIndicatorLights[side])material.emissiveIntensity=0.025;
    for(const lamp of activeVehicle.headlights)lamp.intensity=0;
    activeVehicle.doorTarget=1;activeVehicle.doorCloseTimer=0.85;player.visible=true;
    const a=activeVehicle.root.rotation.y;
    player.position.set(activeVehicle.root.position.x+Math.cos(a)*2.6,0,activeVehicle.root.position.z-Math.sin(a)*2.6);
    activeVehicle=null;toast(t("exit"));saveGameState();return;
  }
  const vehicle=nearestVehicle(5.5);
  if(vehicle){
    inVehicle=true;activeVehicle=vehicle;lastUsedVehicleIndex=vehicles.indexOf(vehicle);vehicle.ai=false;vehicle.parked=false;vehicle.speed=0;vehicle.velocity.set(0,0,0);vehicle.driver.visible=cameraMode===0;
    ensureVehicleHeadlights(vehicle);
    vehicle.doorTarget=1;vehicle.doorCloseTimer=0.85;startVehicleSound(vehicle);
    player.visible=false;player.position.copy(vehicle.root.position);toast("Veículo ocupado.");return;
  }
  const boardingStop=nearestTransitStop(7.5);
  if(boardingStop){boardCityBus(boardingStop);return;}
  const facility=nearestFacility();
  if(facility){enterFacility(facility);return;}
  const shop=nearestShop();
  const target=missionTarget();
  const markerDistance=target?Math.hypot(player.position.x-target.x,player.position.z-target.z):Infinity;
  const markerStage=(missionIndex===1&&[1,2].includes(missionStage))
    ||(missionIndex===2&&[1,2].includes(missionStage))
    ||(missionIndex===3&&[1,2].includes(missionStage))
    ||(missionIndex>=4&&sideMission?.id==="civicRoute"&&sideMission.stage===2)
    ||(missionIndex>=4&&sideMission?.id==="transitCheck"&&[0,1,2].includes(sideMission.stage))
    ||(missionIndex>=4&&sideMission?.id==="lostProperty"&&[0,1].includes(sideMission.stage))
    ||(missionIndex>=4&&sideMission?.id==="hydrantCheck"&&[0,1,2].includes(sideMission.stage));
  if(markerStage&&markerDistance<7){progressMission("marker");return;}
  const actor=nearestStoryActor(5);
  if(actor){interactWithStoryActor(actor);return;}
  if(shop){enterShop(shop);return;}
  const transitStop=nearestTransitStop();
  if(transitStop){toast(t("scheduleInfo"));return;}
  if(target&&markerDistance<7){progressMission("marker");return;}
  toast(t("interact"));
}

let audio = null;
let realSfx = null;
const SOUND_ASSETS = {
  carDrive:"https://sfxmint.com/dl/mechanical-engine-87.mp3",
  carIdle:"https://sfxmint.com/dl/mechanical-engine-88.mp3",
  carStart:"https://sfxmint.com/dl/mechanical-engine-93.mp3",
  bikeIdle:"https://sfxmint.com/dl/motorcycle-idle-07.mp3",
  bikeStart:"https://sfxmint.com/dl/motorcycle-start-09.mp3",
  busIdle:"https://sfxmint.com/dl/car-engine-start-12.mp3",
  footsteps:"https://sfxmint.com/dl/footsteps-concrete-45.mp3"
};
function makeSample(url,loop=false){
  const sample=new Audio(url);
  sample.preload="auto";sample.loop=loop;sample.volume=0;sample._gc2Failed=false;sample._gc2Gain=0;
  sample.addEventListener("error",()=>{sample._gc2Failed=true;}, {once:true});
  return sample;
}
function initRealSfx(){
  if(realSfx)return;
  realSfx={
    carDrive:makeSample(SOUND_ASSETS.carDrive,true),
    carIdle:makeSample(SOUND_ASSETS.carIdle,true),
    carStart:makeSample(SOUND_ASSETS.carStart,false),
    bikeIdle:makeSample(SOUND_ASSETS.bikeIdle,true),
    bikeStart:makeSample(SOUND_ASSETS.bikeStart,false),
    busIdle:makeSample(SOUND_ASSETS.busIdle,true),
    footsteps:makeSample(SOUND_ASSETS.footsteps,true),
    currentEngine:null
  };
}
function playSample(sample,rate=1,volume=1){
  if(!sample)return;
  sample.playbackRate=THREE.MathUtils.clamp(rate,0.68,1.55);
  sample._gc2Gain=THREE.MathUtils.clamp(volume,0,1);
  sample.volume=THREE.MathUtils.clamp(settings.volume*sample._gc2Gain,0,1);
  if(sample.paused)sample.play().catch(()=>{});
}
function stopSample(sample,reset=false){
  if(!sample)return;
  sample.pause();
  if(reset){try{sample.currentTime=0;}catch{}}
}
function startVehicleSound(vehicle){
  if(!realSfx||!vehicle)return;
  const start=vehicle.kind==="bike"?realSfx.bikeStart:realSfx.carStart;
  for(const sample of [realSfx.carDrive,realSfx.carIdle,realSfx.bikeIdle,realSfx.busIdle])stopSample(sample,true);
  realSfx.currentEngine=null;
  stopSample(start,true);playSample(start,1,0.75);
}
function initAudio() {
  if(audio)return;
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  const ctx=new Ctx(),master=ctx.createGain();master.gain.value=settings.volume;master.connect(ctx.destination);
  const engineFilter=ctx.createBiquadFilter();engineFilter.type="lowpass";engineFilter.frequency.value=360;engineFilter.connect(master);
  const engine1=ctx.createOscillator(),engine2=ctx.createOscillator(),engineGain=ctx.createGain();
  engine1.type="sawtooth";engine2.type="triangle";engine1.frequency.value=48;engine2.frequency.value=24;
  engineGain.gain.value=0;engine1.connect(engineGain);engine2.connect(engineGain);engineGain.connect(engineFilter);engine1.start();engine2.start();
  const ambienceBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=ambienceBuffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*0.12;
  const ambience=ctx.createBufferSource();ambience.buffer=ambienceBuffer;ambience.loop=true;
  const ambienceFilter=ctx.createBiquadFilter();ambienceFilter.type="lowpass";ambienceFilter.frequency.value=260;
  const ambienceGain=ctx.createGain();ambienceGain.gain.value=0.012;ambience.connect(ambienceFilter);ambienceFilter.connect(ambienceGain);ambienceGain.connect(master);ambience.start();
  const rainBuffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),rainData=rainBuffer.getChannelData(0);
  for(let i=0;i<rainData.length;i++)rainData[i]=(Math.random()*2-1)*0.23;
  const rainSource=ctx.createBufferSource();rainSource.buffer=rainBuffer;rainSource.loop=true;
  const rainFilter=ctx.createBiquadFilter();rainFilter.type="lowpass";rainFilter.frequency.value=850;
  const rainGain=ctx.createGain();rainGain.gain.value=0;
  rainSource.connect(rainFilter);rainFilter.connect(rainGain);rainGain.connect(master);rainSource.start();
  audio={ctx,master,engine1,engine2,engineGain,ambienceGain,rainGain};
  initRealSfx();
}
function playFootstep() {
  if(!audio)return;
  if(realSfx&&!realSfx.footsteps._gc2Failed){
    const sample=realSfx.footsteps;
    playSample(sample,THREE.MathUtils.clamp(playerSpeed/1.35,0.72,1.48),0.42);
    return;
  }
  const {ctx,master}=audio;
  const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*0.075),ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const src=ctx.createBufferSource();src.buffer=buffer;
  const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=180+rand()*100;
  const gain=ctx.createGain();gain.gain.setValueAtTime(0.045,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.075);
  src.connect(filter);filter.connect(gain);gain.connect(master);src.start();
}
function stopFootsteps(){
  if(realSfx)stopSample(realSfx.footsteps,true);
}
function updateEngineSound(speed,proximity=0,vehicle=null){
  if(!audio)return;
  const s=Math.abs(speed),{ctx,engine1,engine2,engineGain}=audio;
  engine1.frequency.setTargetAtTime(39+s*3.4,ctx.currentTime,0.08);
  engine2.frequency.setTargetAtTime(19+s*1.7,ctx.currentTime,0.08);
  engineGain.gain.setTargetAtTime(Math.min(0.038,0.004+s*0.0007)*proximity,ctx.currentTime,0.16);
  if(!realSfx)return;
  const selected=vehicle?.kind==="bike"?realSfx.bikeIdle:vehicle?.kind==="bus"?realSfx.busIdle:(s<1.4?realSfx.carIdle:realSfx.carDrive);
  for(const sample of [realSfx.carDrive,realSfx.carIdle,realSfx.bikeIdle,realSfx.busIdle]){
    if(sample!==selected)stopSample(sample);
  }
  if(proximity<=0.005||!selected){stopSample(selected);realSfx.currentEngine=null;return;}
  if(selected._gc2Failed){stopSample(selected);realSfx.currentEngine=null;return;}
  const playback=vehicle?.kind==="bike"?0.78+s/28:vehicle?.kind==="bus"?0.82+s/40:0.82+s/54;
  playSample(selected,playback,Math.min(0.74,proximity*(vehicle===activeVehicle?0.68:0.34)));
  realSfx.currentEngine=selected;
}
function playVehicleHorn(){
  if(!started||paused||!inVehicle||!activeVehicle){toast(t("hornEnter"));return;}
  initAudio();
  const ctx=audio?.ctx;if(!ctx)return;
  if(ctx.state==="suspended")ctx.resume();
  const now=ctx.currentTime,output=ctx.createGain();
  const level=activeVehicle.kind==="bike"?0.065:0.095;
  output.gain.setValueAtTime(0.0001,now);
  output.gain.exponentialRampToValueAtTime(level,now+0.025);
  output.gain.setValueAtTime(level,now+0.19);
  output.gain.exponentialRampToValueAtTime(0.0001,now+0.42);
  output.connect(audio.master);
  const frequencies=activeVehicle.kind==="bike"?[520]:activeVehicle.kind==="bus"?[330,495]:[410,515];
  for(const frequency of frequencies){
    const oscillator=ctx.createOscillator();
    oscillator.type="triangle";oscillator.frequency.setValueAtTime(frequency,now);
    oscillator.connect(output);oscillator.start(now);oscillator.stop(now+0.43);
  }
}
function stopVehicleSiren(vehicle){
  if(!vehicle)return;
  vehicle.sirenActive=false;
  for(const pair of vehicle.sirenLights||[]){
    pair.red.emissiveIntensity=0.035;
    pair.blue.emissiveIntensity=0.035;
  }
  const nodes=vehicle.sirenAudio;
  if(nodes){
    try{nodes.gain.gain.setTargetAtTime(0.0001,nodes.ctx.currentTime,0.035);}catch{}
    try{nodes.a.stop();nodes.b.stop();}catch{}
    try{nodes.a.disconnect();nodes.b.disconnect();nodes.gain.disconnect();}catch{}
    vehicle.sirenAudio=null;
  }
}
function stopAllVehicleSirens(){
  for(const vehicle of vehicles)if(vehicle.sirenActive||vehicle.sirenAudio)stopVehicleSiren(vehicle);
}
function toggleVehicleSiren(){
  if(!started||paused||!inVehicle||!activeVehicle){toast(t("sirenEnter"));return;}
  if(!activeVehicle.emergency){toast(t("sirenUnavailable"));return;}
  if(activeVehicle.sirenActive){stopVehicleSiren(activeVehicle);toast(t("sirenOff"));return;}
  initAudio();
  const ctx=audio?.ctx;if(!ctx)return;
  if(ctx.state==="suspended")ctx.resume();
  const a=ctx.createOscillator(),b=ctx.createOscillator(),gain=ctx.createGain();
  a.type="sawtooth";b.type="triangle";
  a.frequency.value=620;b.frequency.value=840;
  gain.gain.value=0.0001;
  a.connect(gain);b.connect(gain);gain.connect(audio.master);
  a.start();b.start();
  gain.gain.setTargetAtTime(0.035,ctx.currentTime,0.08);
  activeVehicle.sirenAudio={a,b,gain,ctx};
  activeVehicle.sirenActive=true;
  toast(t("sirenOn"));
}
function applyVolume() {
  if(audio)audio.master.gain.setTargetAtTime(settings.volume,audio.ctx.currentTime,0.05);
  if(realSfx){
    for(const sample of Object.values(realSfx)){
      if(sample instanceof HTMLAudioElement)sample.volume=Math.min(1,settings.volume*(sample._gc2Gain||0));
    }
  }
}

function applyQuality() {
  const q=settings.quality,scale=q==="low"?0.82:q==="medium"?1.15:q==="high"?1.55:2;
  renderer.setPixelRatio(Math.min(devicePixelRatio,scale,isMobile?1.25:2));
  renderer.shadowMap.enabled=q!=="low"&&!isMobile;sun.castShadow=renderer.shadowMap.enabled;
  sun.shadow.mapSize.set(q==="ultra"&&!isMobile?2048:1024,q==="ultra"&&!isMobile?2048:1024);
  renderer.setSize(innerWidth,innerHeight);
}
applyQuality();

function refreshLanguage() {
  setText("#start",hasSave?t("resumeSave"):t("start"));setText("#new-game",t("newCampaign"));$("#new-game").classList.toggle("hidden",!hasSave);setText("#options-open",t("options"));setText("#resume",t("continue"));
  setText("#quality-label",t("quality"));setText("#volume-label",t("volume"));setText("#language-label",t("language"));
  setText("#paused-title",t("paused"));setText("#title-line",t("titleline"));setText("#context-hint",isMobile?t("mobile"):t("walk"));
  setText("#store-leave",t("leave"));setText("#pause-options",t("options"));setText("#to-title",t("home"));setText("#options h2",t("options"));
  setText("#mobile-horn",t("hornLabel"));setText("#mobile-siren",t("sirenLabel"));setText("#gamepad-controls",t("gamepadControls"));
  ["low","medium","high","ultra"].forEach((key,i)=>$("#quality").options[i].textContent=t(key));
  updateHUD();
}
$("#start").onclick=()=>{started=true;paused=false;$("#title-screen").classList.add("hidden");$("#hud").classList.remove("hidden");if(isMobile)$("#mobile-controls").classList.remove("hidden");initAudio();audio?.ctx.resume();refreshLanguage();};
$("#pause").onclick=()=>setPaused(true);
$("#resume").onclick=()=>setPaused(false);
$("#to-title").onclick=()=>{if(busPassenger)leaveBusPassengerAtStop(busPassenger,busPassenger.currentStopId||"central");saveGameState();setPaused(false);started=false;player.visible=true;stopAllVehicleSirens();if(realSfx){for(const sample of [realSfx.carDrive,realSfx.carIdle,realSfx.carStart,realSfx.bikeIdle,realSfx.bikeStart,realSfx.busIdle,realSfx.footsteps])stopSample(sample,true);realSfx.currentEngine=null;}$("#hud").classList.add("hidden");$("#mobile-controls").classList.add("hidden");$("#title-screen").classList.remove("hidden");};
$("#new-game").onclick=()=>{if(confirm(t("confirmNewCampaign"))){localStorage.removeItem("gc2-save");location.reload();}};
$("#options-open").onclick=()=>$("#options").classList.remove("hidden");
$("#pause-options").onclick=()=>$("#options").classList.remove("hidden");
$("#options-close").onclick=()=>$("#options").classList.add("hidden");
$("#store-close").onclick=leaveShop;$("#store-leave").onclick=leaveShop;
$("#store-leave").textContent=t("leave");
$("#quality").onchange=e=>{settings.quality=e.target.value;applyQuality();saveSettings();};
$("#volume").oninput=e=>{settings.volume=Number(e.target.value);applyVolume();saveSettings();};
$("#language").onchange=e=>{settings.language=e.target.value;saveSettings();refreshLanguage();if(insideStore)renderShop(insideStore);};
function toggleCameraMode(){
  if(busPassenger){toast(t("waitBus"));return;}
  cameraMode=cameraMode===0?1:0;
  if(cameraMode===1)player.visible=false;
  else player.visible=!inVehicle&&!insideStore;
  toast(t(cameraMode===1?"cameraFirst":"cameraThird"));
}
function setPaused(value) {
  if(dialogueOpen)return;
  paused=value;$("#pause-screen").classList.toggle("hidden",!paused);
  if(paused){$("#mobile-horn").classList.add("hidden");$("#mobile-siren").classList.add("hidden");stopAllVehicleSirens();clearAllInputSources();stopFootsteps();if(realSfx){for(const sample of [realSfx.carDrive,realSfx.carIdle,realSfx.carStart,realSfx.bikeIdle,realSfx.bikeStart,realSfx.busIdle])stopSample(sample);realSfx.currentEngine=null;}document.exitPointerLock?.();}
}

const keys=new Set();
const keyboardKeys=new Set(),touchKeys=new Set(),gamepadKeys=new Set();
function syncInputKey(source,code,pressed){
  if(pressed)source.add(code);else source.delete(code);
  if(keyboardKeys.has(code)||touchKeys.has(code)||gamepadKeys.has(code))keys.add(code);
  else keys.delete(code);
}
function clearAllInputSources(){
  keyboardKeys.clear();touchKeys.clear();gamepadKeys.clear();keys.clear();
}
let activeGamepadButtons=new Set();
function updateGamepadInput(dt){
  const pads=typeof navigator!=="undefined"&&navigator.getGamepads?Array.from(navigator.getGamepads()||[]):[];
  const pad=pads.find(item=>item&&item.connected);
  const desired=new Set(),buttons=pad?.buttons||[];
  const buttonPressed=index=>Boolean(buttons[index]?.pressed||((buttons[index]?.value||0)>0.62));
  if(pad&&started&&!paused&&!dialogueOpen){
    const axisX=pad.axes?.[0]||0,axisY=pad.axes?.[1]||0;
    if(axisY<-0.2)desired.add("KeyW");
    if(axisY>0.2)desired.add("KeyS");
    if(axisX<-0.2)desired.add("KeyA");
    if(axisX>0.2)desired.add("KeyD");
    if((buttons[7]?.value||0)>0.22)desired.add("KeyW");
    if((buttons[6]?.value||0)>0.22)desired.add("KeyS");
    if(buttonPressed(4))desired.add("ShiftLeft");
    if(buttonPressed(12))desired.add("KeyW");
    if(buttonPressed(13))desired.add("KeyS");
    if(buttonPressed(14))desired.add("KeyA");
    if(buttonPressed(15))desired.add("KeyD");
    const lookX=pad.axes?.[2]||0,lookY=pad.axes?.[3]||0;
    if(Math.abs(lookX)>0.12){
      if(inVehicle)vehicleCameraOffset-=lookX*2.25*dt;
      else cameraYaw-=lookX*2.25*dt;
    }
    if(Math.abs(lookY)>0.12)cameraPitch=THREE.MathUtils.clamp(cameraPitch+lookY*1.65*dt,-0.18,0.58);
  }
  for(const code of gamepadKeys)if(!desired.has(code))syncInputKey(gamepadKeys,code,false);
  for(const code of desired)if(!gamepadKeys.has(code))syncInputKey(gamepadKeys,code,true);

  const currentButtons=new Set();
  if(pad&&!started&&!paused&&buttonPressed(0)){currentButtons.add("startGame");currentButtons.add("interact");}
  if(pad&&started){
    if(buttonPressed(9))currentButtons.add("pause");
    if(!paused){
      if(buttonPressed(0))currentButtons.add("interact");
      if(buttonPressed(1))currentButtons.add("camera");
      if(buttonPressed(2))currentButtons.add("horn");
      if(buttonPressed(3))currentButtons.add("siren");
    }
  }
  const rising=name=>currentButtons.has(name)&&!activeGamepadButtons.has(name);
  if(rising("startGame"))$("#start").click();
  if(rising("interact")){if(dialogueOpen)advanceDialogue();else interact();}
  if(rising("camera")&&!insideStore)toggleCameraMode();
  if(rising("horn"))playVehicleHorn();
  if(rising("siren"))toggleVehicleSiren();
  if(rising("pause")&&!insideStore&&!dialogueOpen)setPaused(!paused);
  activeGamepadButtons=currentButtons;
}
addEventListener("keydown",e=>{
  if(dialogueOpen){if(["Enter","Space","KeyE"].includes(e.code)){e.preventDefault();advanceDialogue();}else if(e.code==="Escape"){e.preventDefault();closeDialogue();}return;}
  if(e.code==="Escape"&&started&&!insideStore){setPaused(!paused);return;}
  if(e.code==="KeyH"&&!e.repeat&&started&&!paused){playVehicleHorn();return;}
  if(e.code==="KeyG"&&!e.repeat&&started&&!paused){toggleVehicleSiren();return;}
  if(e.code==="KeyV"&&!e.repeat&&started&&!paused&&!insideStore){toggleCameraMode();return;}
  syncInputKey(keyboardKeys,e.code,true);
  if(e.code==="KeyE"&&!e.repeat&&started&&!paused)interact();
  if(["Space","ArrowUp","ArrowDown"].includes(e.code))e.preventDefault();
});
addEventListener("keyup",e=>syncInputKey(keyboardKeys,e.code,false));
addEventListener("pagehide",saveGameState);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){saveGameState();stopAllVehicleSirens();}});
renderer.domElement.addEventListener("click",()=>{if(started&&!paused&&!isMobile)renderer.domElement.requestPointerLock?.();});
addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement){if(inVehicle)vehicleCameraOffset-=e.movementX*0.002;else cameraYaw-=e.movementX*0.002;cameraPitch=THREE.MathUtils.clamp(cameraPitch-e.movementY*0.0015,-0.18,0.58);}});
let lookPointer=null,lastTouchX=0,lastTouchY=0;
renderer.domElement.addEventListener("pointerdown",e=>{
  if(isMobile&&started&&!paused&&e.clientX>innerWidth*0.42){lookPointer=e.pointerId;lastTouchX=e.clientX;lastTouchY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);}
});
renderer.domElement.addEventListener("pointermove",e=>{
  if(e.pointerId!==lookPointer)return;
  if(inVehicle)vehicleCameraOffset-=(e.clientX-lastTouchX)*0.006;else cameraYaw-=(e.clientX-lastTouchX)*0.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch-(e.clientY-lastTouchY)*0.004,-0.18,0.58);
  lastTouchX=e.clientX;lastTouchY=e.clientY;
});
renderer.domElement.addEventListener("pointerup",e=>{if(e.pointerId===lookPointer)lookPointer=null;});
for(const btn of document.querySelectorAll("[data-key]")){
  const code=btn.dataset.key;
  btn.addEventListener("pointerdown",e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);syncInputKey(touchKeys,code,true);});
  for(const ev of ["pointerup","pointercancel","lostpointercapture"])btn.addEventListener(ev,()=>syncInputKey(touchKeys,code,false));
}
$("#mobile-interact").onclick=interact;
$("#mobile-horn").onclick=playVehicleHorn;
$("#mobile-siren").onclick=toggleVehicleSiren;
$("#dialogue-next").onclick=advanceDialogue;
$("#mobile-camera").onclick=()=>toggleCameraMode();
$("#mobile-brake").onpointerdown=()=>syncInputKey(touchKeys,"Space",true);
$("#mobile-brake").onpointerup=()=>syncInputKey(touchKeys,"Space",false);
$("#mobile-brake").onpointercancel=()=>syncInputKey(touchKeys,"Space",false);

function ensureVehicleParticleEffect(vehicle,key,color,count,size){
  if(vehicle[key])return vehicle[key];
  const positions=new Float32Array(count*3);
  const seeds=new Float32Array(count);
  for(let i=0;i<count;i++){
    seeds[i]=rand();
    positions[i*3]=0;positions[i*3+1]=0;positions[i*3+2]=0;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),vehicle.halfL+4);
  const material=new THREE.PointsMaterial({
    color,size,transparent:true,opacity:0,depthWrite:false,
    blending:THREE.NormalBlending,sizeAttenuation:true
  });
  const points=new THREE.Points(geometry,material);
  points.frustumCulled=false;
  vehicle.chassis.add(points);
  vehicle[key]={points,geometry,material,positions,seeds,count};
  return vehicle[key];
}
function updateVehicleEffects(vehicle,now,distance){
  const closeEnough=distance<(isMobile?62:96);
  const damage=1-THREE.MathUtils.clamp(vehicle.health/100,0,1);
  if(damage>0.24&&closeEnough){
    const fx=ensureVehicleParticleEffect(vehicle,"damageFx",0x5f6668,isMobile?9:16,0.28);
    fx.points.visible=true;
    fx.material.opacity=THREE.MathUtils.clamp((damage-0.18)*0.72,0.08,0.56);
    const baseZ=vehicle.kind==="bus"?vehicle.halfL*0.22:vehicle.halfL*0.18;
    for(let i=0;i<fx.count;i++){
      const phase=now*0.7+fx.seeds[i]*Math.PI*2;
      const age=(fx.seeds[i]+now*0.28)%1;
      const j=i*3;
      fx.positions[j]=Math.sin(phase*1.7)*0.16+Math.sin(i*2.1)*0.07;
      fx.positions[j+1]=(vehicle.kind==="bus"?1.9:0.88)+age*(0.8+damage*1.1);
      fx.positions[j+2]=baseZ+Math.cos(phase)*0.11-age*0.28;
    }
    fx.geometry.attributes.position.needsUpdate=true;
  }else if(vehicle.damageFx){
    vehicle.damageFx.points.visible=false;
  }

  const wet=rainIntensity>0.22&&Math.abs(vehicle.speed)>3.2&&closeEnough;
  if(wet){
    const fx=ensureVehicleParticleEffect(vehicle,"sprayFx",0xb7d5dc,isMobile?8:14,0.16);
    fx.points.visible=true;
    fx.material.opacity=THREE.MathUtils.clamp(rainIntensity*(0.16+Math.abs(vehicle.speed)*0.006),0.06,0.3);
    for(let i=0;i<fx.count;i++){
      const seed=fx.seeds[i],phase=now*5.5+seed*Math.PI*2;
      const side=i%2===0?-1:1;
      const spread=0.18+seed*0.52;
      const j=i*3;
      fx.positions[j]=side*(vehicle.halfW+0.08+spread)+Math.sin(phase)*0.035;
      fx.positions[j+1]=0.12+seed*0.34+Math.abs(Math.sin(phase))*0.12;
      fx.positions[j+2]=-vehicle.halfL*0.48-seed*(0.5+Math.abs(vehicle.speed)*0.025);
    }
    fx.geometry.attributes.position.needsUpdate=true;
  }else if(vehicle.sprayFx){
    vehicle.sprayFx.points.visible=false;
  }

  if(Math.abs(vehicle.health-(vehicle.damageVisualHealth??100))>2){
    const tint=1-damage*0.34;
    for(const material of vehicle.paintMaterials||[]){
      if(material?.color)material.color.setHex(vehicle.paintHex??0xffffff).multiplyScalar(tint);
    }
    vehicle.damageVisualHealth=vehicle.health;
  }
}
function moveTowards(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  return Math.max(target, value - step);
}
function getTrafficFollowSpeed(vehicle,desiredSpeed,heading){
  let allowedSpeed=desiredSpeed;
  const right=new THREE.Vector3(heading.z,0,-heading.x);
  for(const other of vehicles){
    if(other===vehicle)continue;
    const dx=other.root.position.x-vehicle.root.position.x;
    const dz=other.root.position.z-vehicle.root.position.z;
    const relative=new THREE.Vector3(dx,0,dz);
    const ahead=relative.dot(heading);
    if(ahead<=0)continue;
    const lateral=Math.abs(relative.dot(right));
    const laneWidth=(vehicle.halfW||1.15)+(other.halfW||1.15)+0.75;
    if(lateral>laneWidth)continue;
    const clearance=ahead-(vehicle.halfL||2.5)-(other.halfL||2.5);
    if(clearance>42)continue;
    const leadVelocity=other.velocity?.lengthSq()>0.04
      ?Math.max(0,other.velocity.dot(heading))
      :Math.max(0,other.speed||0);
    const wetBrake=(vehicle.brakeAcceleration||8.5)*(1-rainIntensity*0.18);
    const safeBraking= Math.sqrt(Math.max(0,2*wetBrake*Math.max(0,clearance-2.6)));
    const followingLimit=leadVelocity+safeBraking;
    allowedSpeed=Math.min(allowedSpeed,followingLimit);
  }
  const pedestrianActors=people;
  for(const pedestrian of pedestrianActors){
    if(!pedestrian.group.visible)continue;
    const dx=pedestrian.group.position.x-vehicle.root.position.x;
    const dz=pedestrian.group.position.z-vehicle.root.position.z;
    const relative=new THREE.Vector3(dx,0,dz);
    const ahead=relative.dot(heading);
    if(ahead<=0)continue;
    const lateral=Math.abs(relative.dot(right));
    const radius=0.48;
    if(lateral>(vehicle.halfW||1.15)+radius+0.42)continue;
    const clearance=ahead-(vehicle.halfL||2.5)-radius;
    if(clearance>24)continue;
    const pedestrianLimit=Math.sqrt(Math.max(0,2*(vehicle.brakeAcceleration||8.5)*(1-rainIntensity*0.18)*Math.max(0,clearance-1.8)));
    allowedSpeed=Math.min(allowedSpeed,pedestrianLimit);
  }
  if(!inVehicle&&!busPassenger&&!insideStore&&!insideFacility&&player.visible){
    const dx=player.position.x-vehicle.root.position.x;
    const dz=player.position.z-vehicle.root.position.z;
    const relative=new THREE.Vector3(dx,0,dz);
    const ahead=relative.dot(heading);
    if(ahead>0){
      const lateral=Math.abs(relative.dot(right));
      if(lateral<(vehicle.halfW||1.15)+0.62+0.42){
        const clearance=ahead-(vehicle.halfL||2.5)-0.62;
        if(clearance<24){
          const playerLimit=Math.sqrt(Math.max(0,2*(vehicle.brakeAcceleration||8.5)*(1-rainIntensity*0.18)*Math.max(0,clearance-2)));
          allowedSpeed=Math.min(allowedSpeed,playerLimit);
        }
      }
    }
  }
  return Math.max(0,allowedSpeed);
}
function updateVehicles(dt) {
  const lightFocus=busPassenger?busPassenger.root.position:inVehicle&&activeVehicle?activeVehicle.root.position:player.position;
  const daylight=0.5+0.5*Math.sin(clock.elapsedTime*0.012+0.9);
  const nightFactor=THREE.MathUtils.clamp((0.46-daylight)/0.46,0,1);
  for (const v of vehicles) {
    const lightDistance=Math.hypot(v.root.position.x-lightFocus.x,v.root.position.z-lightFocus.z);
    updateVehicleEffects(v,clock.elapsedTime,lightDistance);
    const shouldIlluminate=nightFactor>0.03&&(v.ai||v===activeVehicle)&&lightDistance<(isMobile?58:92);
    if(shouldIlluminate)ensureVehicleHeadlights(v);
    else if(v!==activeVehicle&&v.headlights.length)clearVehicleHeadlights(v);
    if(v.headlights.length){
      const proximity=v===activeVehicle?1:THREE.MathUtils.clamp(1-lightDistance/100,0.45,0.85);
      for(const lamp of v.headlights)lamp.intensity=nightFactor*(v===activeVehicle?38:24)*proximity;
    }
    if(v===activeVehicle)v.driver.visible=cameraMode===0;
    if(v.wipers.length){
      const wipeAmount=rainIntensity>0.18?Math.sin(clock.elapsedTime*8.5)*0.58:0;
      for(const wiper of v.wipers){
        if(wiper.pivot)wiper.pivot.rotation.y=wipeAmount*(wiper.side||1);
        else if(wiper.node&&wiper.rest){
          const sweep=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),wipeAmount*(wiper.side||1));
          wiper.node.quaternion.copy(wiper.rest).multiply(sweep);
        }
      }
    }
    if(v.doorCloseTimer>0){
      v.doorCloseTimer-=dt;
      if(v.doorCloseTimer<=0)v.doorTarget=0;
    }
    if(v.driverDoor&&v.driverDoorRest){
      v.doorAngle=THREE.MathUtils.damp(v.doorAngle,v.doorTarget,5.5,dt);
      const swing=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),v.doorAngle);
      v.driverDoor.quaternion.copy(v.driverDoorRest).multiply(swing);
    }
    if(v.kind==="bus"){
      v.busDoorOpen=THREE.MathUtils.damp(v.busDoorOpen,v.doorTarget,6.5,dt);
      for(const panel of v.busDoorPanels){
        panel.mesh.position.z=panel.closedZ+panel.offset*v.busDoorOpen;
      }
      for(const door of v.busDoorNodes){
        if(door.position){
          door.node.position.copy(door.position);
          door.node.position.z=door.position.z+door.sign*0.42*v.busDoorOpen;
        }
      }
    }
    if(v.passengers?.length){
      for(let i=0;i<v.passengers.length;i++){
        const passenger=v.passengers[i];
        const sway=v.speed>0.8?Math.sin(clock.elapsedTime*1.45+i*1.63)*0.022:Math.sin(clock.elapsedTime*0.8+i)*0.009;
        passenger.rotation.z=sway;
        passenger.rotation.y=Math.sin(clock.elapsedTime*0.55+i*1.2)*0.018;
        passenger.position.y=Math.sin(clock.elapsedTime*1.9+i*1.4)*0.012;
      }
    }
    if(v.ai&&v.routeBus){
      const points=v.routePoints;
      let target=points[v.routePointIndex];
      if(v.busDwell>0){
        v.busDwell=Math.max(0,v.busDwell-dt);
        v.speed=moveTowards(v.speed,0,(v.brakeAcceleration||8.2)*dt);
      }else{
        let dx=target.x-v.root.position.x,dz=target.z-v.root.position.z;
        let distance=Math.hypot(dx,dz);
        if(distance<3.2){
          if(target.stopId){v.currentStopId=target.stopId;v.busDwell=4.5;v.doorTarget=1;v.doorCloseTimer=4.2;if(busPassenger===v&&busPassengerExitStop===target.stopId)leaveBusPassengerAtStop(v,target.stopId);}
          v.routePointIndex=(v.routePointIndex+1)%points.length;
          target=points[v.routePointIndex];
          dx=target.x-v.root.position.x;dz=target.z-v.root.position.z;
          distance=Math.hypot(dx,dz);
        }
        if(v.busDwell>0){
          v.speed=moveTowards(v.speed,0,(v.brakeAcceleration||8.2)*dt);
        }else{
        const wantedYaw=Math.atan2(dx,dz);
        const yawDelta=THREE.MathUtils.euclideanModulo(wantedYaw-v.root.rotation.y+Math.PI,Math.PI*2)-Math.PI;
        v.root.rotation.y+=yawDelta*(1-Math.exp(-5.2*dt));
        const cornerSlow=THREE.MathUtils.clamp(1-Math.abs(yawDelta)*0.65,0.45,1);
        const stopSlow=THREE.MathUtils.clamp(distance/18,0.42,1);
        const routeAxis=Math.abs(dx)>=Math.abs(dz)?"x":"z";
        const routeDirection=Math.sign(routeAxis==="x"?dx:dz)||1;
        const routePosition=v.root.position[routeAxis];
        const nextJunction=(routeDirection>0?Math.floor(routePosition/GRID)+1:Math.ceil(routePosition/GRID)-1)*GRID;
        const distanceToJunction=(nextJunction-routePosition)*routeDirection;
        const wetBrake=(v.brakeAcceleration||8.2)*(1-rainIntensity*0.18);
        const brakingDistance=(v.speed*v.speed)/(2*Math.max(1,wetBrake))+5;
        const redApproach=distanceToJunction>=0&&distanceToJunction<brakingDistance+7&&trafficSignalState(routeAxis,clock.elapsedTime)!=="green";
        const heading=new THREE.Vector3(Math.sin(v.root.rotation.y),0,Math.cos(v.root.rotation.y));
        const routeSpeed=redApproach?0:v.aiCruiseSpeed*cornerSlow*stopSlow;
        const desiredSpeed=getTrafficFollowSpeed(v,routeSpeed,heading);
        v.speed=THREE.MathUtils.damp(v.speed,desiredSpeed,2.4,dt);
        const nx=v.root.position.x+heading.x*v.speed*dt;
        const nz=v.root.position.z+heading.z*v.speed*dt;
        if(canVehicleMove(v,nx,nz)){
          v.root.position.x=nx;v.root.position.z=nz;
        }else{
          v.speed=moveTowards(v.speed,0,9*dt);
        }
        }
      }
      const yielding=v.speed<v.aiCruiseSpeed*0.72;
      for(const light of v.brakeLights){
        if(light.isMaterial)light.emissiveIntensity=yielding?1.35:0.18;
        else if(light.material?.emissive)light.material.emissiveIntensity=yielding?1.35:0.18;
      }
    }else if (v.ai) {
      const position=v.root.position[v.axis];
      const intersectionIndex=v.dir>0?Math.floor(position/GRID)+1:Math.ceil(position/GRID)-1;
      const intersection=intersectionIndex*GRID;
      const distanceToJunction=(intersection-position)*v.dir;
      const signal=trafficSignalState(v.axis,clock.elapsedTime);
      const brakingDistance=(v.speed*v.speed)/(2*Math.max(1,v.brakeAcceleration||9.2))+4;
      const redApproach=signal!=="green"&&distanceToJunction<Math.max(13,brakingDistance);
      const next=position+v.speed*v.dir*dt;
      const clear=canVehicleMove(v,v.axis==="x"?next:v.root.position.x,v.axis==="z"?next:v.root.position.z);
      if(next>665||next<-665){
        v.dir*=-1;v.speed=moveTowards(v.speed,0,5*dt);
      }else if(redApproach){
        v.speed=moveTowards(v.speed,0,(v.brakeAcceleration||9.2)*(1-rainIntensity*0.18)*dt);
        if(v.speed>0.15&&clear)v.root.position[v.axis]+=v.speed*v.dir*dt;
      }else if(clear){
        const heading=v.axis==="x"?new THREE.Vector3(v.dir,0,0):new THREE.Vector3(0,0,v.dir);
        const targetSpeed=getTrafficFollowSpeed(v,v.aiCruiseSpeed,heading);
        v.speed=THREE.MathUtils.damp(v.speed,targetSpeed,2.8,dt);
        const followingNext=v.root.position[v.axis]+v.speed*v.dir*dt;
        if(canVehicleMove(v,v.axis==="x"?followingNext:v.root.position.x,v.axis==="z"?followingNext:v.root.position.z)){
          v.root.position[v.axis]=followingNext;
        }else v.speed=moveTowards(v.speed,0,9*dt);
      }else{
        v.speed=moveTowards(v.speed,0,8*dt);
      }
      v.root.rotation.y=v.axis==="x"?(v.dir>0?Math.PI/2:-Math.PI/2):(v.dir>0?0:Math.PI);
      const yielding=v.speed<v.aiCruiseSpeed*0.72;
      for(const light of v.brakeLights){
        if(light.isMaterial)light.emissiveIntensity=yielding?1.35:0.18;
        else if(light.material?.emissive)light.material.emissiveIntensity=yielding?1.35:0.18;
      }
    }

    if (v === activeVehicle) {
      const throttle = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      const steerInput = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
      const forward = new THREE.Vector3(Math.sin(v.root.rotation.y), 0, Math.cos(v.root.rotation.y));
      const currentSpeed = v.speed;
      const braking = keys.has("Space");
      const wetBrake=v.brakeAcceleration*(1-rainIntensity*0.18);
      const speedRatioForGrip=THREE.MathUtils.clamp(Math.abs(v.speed)/v.maxForwardSpeed,0.15,1);
      const roadGrip=1-rainIntensity*0.25*speedRatioForGrip;

      if((v.fuel<=0.1||v.health<=0.1)&&throttle>0){
        v.speed=moveTowards(v.speed,0,wetBrake*dt);
      } else if (braking) {
        v.speed = moveTowards(v.speed, 0, wetBrake * dt);
      } else if (throttle > 0) {
        if(v.speed<0){
          v.speed=moveTowards(v.speed,0,wetBrake*dt);
        }else{
          const engineCondition=0.4+0.6*THREE.MathUtils.clamp(v.health/100,0,1);
          const engineLimit=v.maxForwardSpeed*(0.58+0.42*THREE.MathUtils.clamp(v.health/100,0,1));
          v.speed=Math.min(engineLimit,v.speed+v.engineAcceleration*engineCondition*dt);
        }
      } else if (throttle < 0) {
        if (v.speed > 0.15) v.speed = moveTowards(v.speed, 0, wetBrake * dt);
        else v.speed = Math.max(-v.maxReverseSpeed, v.speed - v.reverseAcceleration * dt);
      } else {
        const drag = v.rollingResistance + Math.abs(v.speed) * v.airDrag;
        v.speed = moveTowards(v.speed, 0, drag * dt);
      }

      const speedRatio = THREE.MathUtils.clamp(Math.abs(v.speed) / v.maxForwardSpeed, 0, 1);
      const maxSteerAngle = (v.kind === "bike" ? 0.44 : 0.52) / (1 + (v.speed * v.speed) / 60);
      const desiredSteer = steerInput * maxSteerAngle;
      v.steeringAngle = THREE.MathUtils.damp(v.steeringAngle, desiredSteer, 7.5, dt);
      if(Math.abs(steerInput)>0.32&&Math.abs(v.speed)>2.2){
        v.turnSignal=steerInput>0?"right":"left";
        v.turnSignalHold=1.25;
      }else if(v.turnSignalHold>0){
        v.turnSignalHold=Math.max(0,v.turnSignalHold-dt);
        if(v.turnSignalHold===0&&Math.abs(v.steeringAngle)<0.045)v.turnSignal="off";
      }else if(Math.abs(v.steeringAngle)<0.045)v.turnSignal="off";

      // Bicycle-model steering: positive D/right input rotates the heading to the right.
      const oldForward = new THREE.Vector3(Math.sin(v.root.rotation.y),0,Math.cos(v.root.rotation.y));
      const oldRight = new THREE.Vector3(oldForward.z,0,-oldForward.x);
      const lateralSpeed = v.velocity.dot(oldRight);
      const yawRate = (v.speed / v.wheelBase) * Math.tan(v.steeringAngle);
      v.root.rotation.y += yawRate * dt;

      const heading = new THREE.Vector3(Math.sin(v.root.rotation.y),0,Math.cos(v.root.rotation.y));
      const lateralAxis = new THREE.Vector3(heading.z,0,-heading.x);
      const lateralDrift = THREE.MathUtils.damp(lateralSpeed,0,v.lateralGrip*roadGrip,dt);
      v.velocity.copy(heading).multiplyScalar(v.speed).addScaledVector(lateralAxis,lateralDrift);
      const nx = v.root.position.x + v.velocity.x * dt;
      const nz = v.root.position.z + v.velocity.z * dt;
      if (Math.abs(v.speed) > 0.01 && canVehicleMove(v,nx,nz)) {
        v.root.position.x=nx;
        v.root.position.z=nz;
      } else if (Math.abs(v.speed) > 0.01) {
        if (Math.abs(v.speed) > 5) v.health=Math.max(0,v.health-Math.min(8,Math.abs(v.speed)*0.12));
        v.speed=0;v.velocity.set(0,0,0);
      }
      player.position.copy(v.root.position);

      if (v.kind === "bike") {
        const lean = -v.steeringAngle * THREE.MathUtils.clamp(Math.abs(v.speed) / 22, 0, 1) * 0.42;
        v.root.rotation.z = THREE.MathUtils.damp(v.root.rotation.z, lean, 4.5, dt);
      } else {
        const pitch = THREE.MathUtils.clamp(-(v.lastAcceleration || 0) * 0.006, -0.045, 0.065);
        const lateralAcceleration = v.speed * yawRate;
        const roll = THREE.MathUtils.clamp(-lateralAcceleration * 0.005, -0.06, 0.06);
        v.chassis.rotation.x = THREE.MathUtils.damp(v.chassis.rotation.x, pitch, 5.5, dt);
        v.chassis.rotation.z = THREE.MathUtils.damp(v.chassis.rotation.z, roll, 4.2, dt);
      }
      const spinQuaternion=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),v.wheelSpin);
      const frontSteerQuaternion=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-v.steeringAngle);
      for(const wheel of v.wheels){
        if(wheel.front&&!v.steeringParts.length)wheel.node.quaternion.copy(frontSteerQuaternion).multiply(spinQuaternion).multiply(wheel.rest);
        else wheel.node.quaternion.copy(spinQuaternion).multiply(wheel.rest);
      }
      for(const part of v.steeringParts){
        part.node.quaternion.copy(frontSteerQuaternion).multiply(part.rest);
      }
      if(v.steeringWheel&&v.steeringWheelRest){
        const steeringColumn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),-v.steeringAngle*1.8);
        v.steeringWheel.quaternion.copy(steeringColumn).multiply(v.steeringWheelRest);
      }
      if(v.driver.userData.armL){
        v.driver.userData.armL.rotation.y=v.steeringAngle*0.62;
        v.driver.userData.armR.rotation.y=v.steeringAngle*0.62;
        if(v.driver.userData.head){
          v.driver.userData.head.rotation.y=THREE.MathUtils.damp(v.driver.userData.head.rotation.y,-v.steeringAngle*0.16,5,dt);
          v.driver.userData.head.rotation.x=THREE.MathUtils.damp(v.driver.userData.head.rotation.x,THREE.MathUtils.clamp(-(v.lastAcceleration||0)*0.007,-0.055,0.07),4,dt);
        }
      }
      for(const passenger of v.passengers||[]){
        if(passenger.userData.head){
          passenger.userData.head.rotation.y=THREE.MathUtils.damp(passenger.userData.head.rotation.y,passenger.userData.headYaw||0,2.5,dt);
          passenger.userData.head.rotation.x=THREE.MathUtils.damp(passenger.userData.head.rotation.x,Math.sin(clock.elapsedTime*0.7+(passenger.userData.headYaw||0))*0.025,2,dt);
        }
      }
      if(Math.abs(v.speed)>0.5)v.fuel=Math.max(0,v.fuel-dt*(0.008+Math.abs(v.speed)*0.0009));
      else if(throttle>0&&v.fuel>0)v.fuel=Math.max(0,v.fuel-dt*0.0015);
      const brakeActive=braking||(throttle<0&&currentSpeed>0.25)||(v.lastAcceleration||0)<-2.2;
      for(const light of v.brakeLights){
        if(light.isMaterial)light.emissiveIntensity=brakeActive?2.1:0.18;
        else if(light.material?.emissive)light.material.emissiveIntensity=brakeActive?2.1:0.18;
      }
      const signalBlink=Math.sin(clock.elapsedTime*Math.PI*4)>0;
      for(const side of ["left","right"]){
        const activeSignal=v.turnSignal===side&&signalBlink;
        for(const material of v.turnIndicatorLights[side])material.emissiveIntensity=activeSignal?2.1:0.025;
      }
      if(v.sirenLights.length){
        const redPhase=Math.sin(clock.elapsedTime*18)>0;
        for(const pair of v.sirenLights){
          pair.red.emissiveIntensity=v.sirenActive&&redPhase?2.6:0.035;
          pair.blue.emissiveIntensity=v.sirenActive&&!redPhase?2.6:0.035;
        }
      }
      if(v.sirenActive&&v.sirenAudio){
        const sweep=(Math.sin(clock.elapsedTime*4.2)+1)*0.5;
        v.sirenAudio.a.frequency.setTargetAtTime(560+sweep*380,v.sirenAudio.ctx.currentTime,0.035);
        v.sirenAudio.b.frequency.setTargetAtTime(780+(1-sweep)*310,v.sirenAudio.ctx.currentTime,0.035);
      }
      v.lastAcceleration = (v.speed - currentSpeed) / Math.max(dt, 0.0001);
    }

    const wheelTravelSpeed=v===activeVehicle?v.velocity.length()*(v.speed<0?-1:1):v.ai?v.speed*v.dir:0;
    v.wheelSpin+=wheelTravelSpeed*dt/Math.max(0.12,v.wheelRadius);
    if(v!==activeVehicle){
      const spinQuaternion=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),v.wheelSpin);
      for(const wheel of v.wheels)wheel.node.quaternion.copy(spinQuaternion).multiply(wheel.rest);
    }
  }

  if(activeVehicle&&!busPassenger){
    $("#vehicle-gauge").classList.remove("hidden");
    setText("#speed-value",String(Math.round(Math.abs(activeVehicle.speed)*3.6)).padStart(3,"0"));
    setText("#gear-value",activeVehicle.speed < -0.2 ? "R" : activeVehicle.speed > 0.2 ? "D" : "N");
    $("#fuel-fill").style.width=Math.max(0,activeVehicle.fuel)+"%";
    $("#condition-fill").style.width=Math.max(0,activeVehicle.health)+"%";
    $("#condition-fill").style.background=activeVehicle.health<30?"#d76e63":"#8cb49b";
    const routeLabel=$("#bus-route");
    routeLabel.classList.toggle("hidden",activeVehicle.kind!=="bus");
    if(activeVehicle.kind==="bus"&&activeVehicle.routePoints){
      const nextStop=activeVehicle.routePoints.slice(activeVehicle.routePointIndex).find(point=>point.stopId)||activeVehicle.routePoints.find(point=>point.stopId);
      const stopKey=nextStop?.stopId==="industrial"?"stopIndustrial":nextStop?.stopId==="south"?"stopSouth":"stopCentral";
      setText("#bus-route",t("busRoute")+" • "+t(stopKey));
    }
    updateEngineSound(activeVehicle.speed,1);
  } else {
    $("#vehicle-gauge").classList.add("hidden");
    $("#bus-route").classList.add("hidden");
    let heard = null, dist = 72;
    for (const v of vehicles) {
      if (!v.ai) continue;
      const d = Math.hypot(v.root.position.x - player.position.x, v.root.position.z - player.position.z);
      if (d < dist) { dist = d; heard = v; }
    }
    updateEngineSound(heard ? heard.speed : 0, heard ? Math.pow(1 - dist / 72, 1.7) * 0.3 : 0);
  }
}
function createPedestrianUmbrella(parent,phase=0){
  const umbrella=new THREE.Group();
  umbrella.position.set(0,0,0);
  const palette=[0x3d6278,0x9b5148,0x596c52,0x665678,0xb08b53];
  const fabric=mat(palette[Math.floor(Math.abs(Math.sin(phase))*palette.length)%palette.length],0.72,0.03,{side:THREE.DoubleSide});
  const canopy=new THREE.Mesh(new THREE.SphereGeometry(0.68,16,8,0,Math.PI*2,0,Math.PI/2),fabric);
  canopy.position.y=2.42;canopy.scale.y=0.42;canopy.castShadow=true;umbrella.add(canopy);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.022,0.96,7),M.metal);
  shaft.position.set(0,1.94,0);umbrella.add(shaft);
  const handle=new THREE.Mesh(new THREE.TorusGeometry(0.065,0.018,5,10,Math.PI),M.metal);
  handle.rotation.set(Math.PI/2,0,Math.PI);handle.position.set(0,1.49,0);umbrella.add(handle);
  parent.add(umbrella);
  return umbrella;
}
function relaxPedestrianPose(p,dt){
  if(p.actions&&Object.keys(p.actions).length)return;
  for(const leg of p.legs||[])leg.rotation.x=THREE.MathUtils.damp(leg.rotation.x,0,8,dt);
  for(const arm of p.arms||[])arm.rotation.x=THREE.MathUtils.damp(arm.rotation.x,0,8,dt);
}
function updatePedestrians(dt,now) {
  const focus=busPassenger?busPassenger.root.position:inVehicle&&activeVehicle?activeVehicle.root.position:player.position;
  const drawRange=isMobile?190:285;
  const nearAnimationRange=92;
  for(const p of people) {
    const pdx=p.group.position.x-focus.x,pdz=p.group.position.z-focus.z;
    const distanceSq=pdx*pdx+pdz*pdz;
    p.group.visible=distanceSq<drawRange*drawRange;
    if(p.umbrellaPreference){
      if(rainIntensity>0.28&&!p.umbrella)p.umbrella=createPedestrianUmbrella(p.group,p.phase);
      if(p.umbrella){
        p.umbrella.visible=rainIntensity>0.2;
        p.umbrella.rotation.z=Math.sin(now*1.15+p.phase)*0.018;
      }
    }
    const animStep=distanceSq<nearAnimationRange*nearAnimationRange?0:distanceSq<drawRange*drawRange?0.1:Infinity;
    let animateActor=animStep===0,animationDt=dt;
    if(Number.isFinite(animStep)&&animStep>0){
      p.animLodTimer=(p.animLodTimer||0)+dt;
      if(p.animLodTimer>=animStep){
        animationDt=p.animLodTimer;p.animLodTimer=0;animateActor=true;
      }
    }else if(animStep===0)p.animLodTimer=0;
    if(p.mixer&&animateActor)p.mixer.update(animationDt);
    if(!p.target)continue;
    const dx=p.target.x-p.group.position.x,dz=p.target.z-p.group.position.z,d=Math.hypot(dx,dz);
    if(p.crossingWait){
      if(trafficSignalState(p.crossingSignalAxis,now)!=="red"){
        p.group.rotation.y=Math.atan2(dx,dz);playActor(p,"idle");relaxPedestrianPose(p,dt);continue;
      }
      p.crossingWait=false;
    }
    if(d<0.75){
      if(p.crossing){
        p.crossing=false;p.target=null;playActor(p,"idle");relaxPedestrianPose(p,dt);continue;
      }
      p.routeIndex=(p.routeIndex+1)%p.route.length;p.target=p.route[p.routeIndex];
      p.stopTimer=range(0.8,2.6);p.blockedTimer=0;playActor(p,"idle");relaxPedestrianPose(p,dt);continue;
    }
    if(p.stopTimer>0){p.stopTimer-=dt;playActor(p,"idle");relaxPedestrianPose(p,dt);continue;}
    const nx=p.group.position.x+dx/d*p.speed*dt,nz=p.group.position.z+dz/d*p.speed*dt;
    let blocked=false;
    if(canPlayerMove(nx,nz,p.group)){
      p.group.position.x=nx;p.group.position.z=nz;p.blockedTimer=0;
    }else{
      blocked=true;p.blockedTimer=(p.blockedTimer||0)+dt;
      if(p.blockedTimer>0.82){
        p.routeIndex=(p.routeIndex+1)%p.route.length;p.target=p.route[p.routeIndex];
        p.stopTimer=range(0.3,0.65);p.blockedTimer=0;
      }
    }
    if(blocked){
      playActor(p,"idle");relaxPedestrianPose(p,dt);
      if((!p.actions||!Object.keys(p.actions).length)&&animateActor){
        p.legs.forEach(leg=>leg.rotation.x=THREE.MathUtils.damp(leg.rotation.x,0,8,dt));
        p.arms.forEach(arm=>arm.rotation.x=THREE.MathUtils.damp(arm.rotation.x,0,8,dt));
      }
      continue;
    }
    faceDirectionSmooth(p.group,Math.atan2(dx,dz),dt,7.5);playActor(p,"walk");setActorWalkRate(p,p.speed);
    if((!p.actions||!Object.keys(p.actions).length)&&animateActor){
      p.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(now*5+p.phase+i*Math.PI)*0.28);
      p.arms.forEach((arm,i)=>arm.rotation.x=-Math.sin(now*5+p.phase+i*Math.PI)*0.18);
    }
  }
  for(const a of storyActors){if(a.mixer)a.mixer.update(dt);a.group.rotation.y=Math.sin(now*0.35+a.phase)*0.12;}
  for(const shop of shopGroups)if(shop.clerkMixer)shop.clerkMixer.update(dt);
  if(playerActor.mixer)playerActor.mixer.update(dt);
}
function updatePlayer(dt) {
  if(dialogueOpen||insideStore&&!insideStore.walkable){stopFootsteps();return;}
  if(busPassenger){stopFootsteps();player.position.copy(busPassenger.root.position);return;}
  if(inVehicle&&activeVehicle){stopFootsteps();player.position.copy(activeVehicle.root.position);return;}
  const f=(keys.has("KeyW")||keys.has("ArrowUp")?1:0)-(keys.has("KeyS")||keys.has("ArrowDown")?1:0);
  const s=(keys.has("KeyD")||keys.has("ArrowRight")?1:0)-(keys.has("KeyA")||keys.has("ArrowLeft")?1:0);
  const forward=new THREE.Vector3(Math.sin(cameraYaw),0,Math.cos(cameraYaw));
  const right=new THREE.Vector3(forward.z,0,-forward.x);
  const dir=forward.multiplyScalar(f).add(right.multiplyScalar(s));
  if(dir.lengthSq()>0)dir.normalize();
  const sprint=(keys.has("ShiftLeft")||keys.has("ShiftRight"))&&energy>0.5;
  if(sprint)energy=Math.max(0,energy-dt*18);else energy=Math.min(100,energy+dt*11);
  playerSpeed=THREE.MathUtils.damp(playerSpeed,dir.length()*(sprint?2.35:1.38),8,dt);
  const nx=player.position.x+dir.x*playerSpeed*dt,nz=player.position.z+dir.z*playerSpeed*dt;
  if(canPlayerMove(nx,player.position.z))player.position.x=nx;
  if(canPlayerMove(player.position.x,nz))player.position.z=nz;
  if(dir.lengthSq()>0.01)faceDirectionSmooth(player,Math.atan2(dir.x,dir.z),dt,10);
  const moving=dir.lengthSq()>0.01&&playerSpeed>0.4;
  if(playerActor.actions&&Object.keys(playerActor.actions).length){
    playActor(playerActor,moving?"walk":"idle");
    if(moving)setActorWalkRate(playerActor,playerSpeed);
  }
  else {
    pLegs.forEach((leg,i)=>leg.rotation.x=moving?Math.sin(performance.now()*0.009+i*Math.PI)*0.58:THREE.MathUtils.damp(leg.rotation.x,0,9,dt));
    pArms.forEach((arm,i)=>arm.rotation.x=moving?-Math.sin(performance.now()*0.009+i*Math.PI)*0.32:THREE.MathUtils.damp(arm.rotation.x,0,9,dt));
  }
  if(moving){footstepTime-=dt;if(footstepTime<=0){playFootstep();footstepTime=sprint?0.34:0.47;}}
  else stopFootsteps();
}
function updateMarker(now) {
  const target=missionTarget();
  if(target){missionMarker.visible=true;missionMarker.position.set(target.x,0,target.z);missionMarker.scale.setScalar(1+Math.sin(now*3.2)*0.055);}
  else missionMarker.visible=false;
}
function updateContextHint() {
  if(isMobile){
    $("#mobile-horn").classList.toggle("hidden",!inVehicle||!started||paused||dialogueOpen);
    $("#mobile-siren").classList.toggle("hidden",!inVehicle||!activeVehicle?.emergency||!started||paused||dialogueOpen);
  }
  if(dialogueOpen)return;
  if(insideStore){setText("#context-hint",t("leave"));return;}
  if(insideFacility){
    const staff=nearestStoryActor(5);
    setText("#context-hint",staff&&canInteractWithFacilityStaff(staff)?t("interact")+" • "+staff.name:t("facilityExit"));
    return;
  }
  if(busPassenger){
    const nextStop=nextBusStop(busPassenger);
    const stopName=nextStop==="industrial"?t("stopIndustrial"):nextStop==="south"?t("stopSouth"):t("stopCentral");
    const passengerInfo=$("#bus-passenger-info");
    passengerInfo.classList.remove("hidden");
    passengerInfo.querySelector("small").textContent=t("busRide");
    passengerInfo.querySelector("strong").textContent=t("busRoute")+" • "+stopName;
    setText("#context-hint",busPassenger.busDoorOpen>0.55&&busPassenger.busDwell>0.25?t("exit")+" • E":t("waitBus"));
    return;
  }
  $("#bus-passenger-info").classList.add("hidden");
  if(inVehicle){
    setText("#context-hint",activeVehicle?.emergency
      ?t("exit")+" • WASD • G "+t("sirenLabel")+" • H "+t("hornLabel")
      :t("exit")+" • WASD • H "+t("hornLabel"));
    return;
  }
  if(nearestVehicle(5.5)){setText("#context-hint",t("enter"));return;}
  const facility=nearestFacility();
  if(facility){setText("#context-hint",t("facilityEnter")+" • "+facilityDisplayName(facility));return;}
  const shop=nearestShop();
  if(shop){setText("#context-hint",t("interact")+" • "+shop.title);return;}
  const actor=nearestStoryActor(5);
  if(actor){setText("#context-hint",t("interact")+" • "+actor.name);return;}
  const transitStop=nearestTransitStop(7.5);
  if(transitStop){setText("#context-hint",findOpenBusAtStop(transitStop)?t("boardBus"):t("scheduleHint"));return;}
  setText("#context-hint",isMobile?t("mobile"):t("walk"));
}

const minimapCanvas=$("#minimap");
const minimapContext=minimapCanvas?.getContext("2d");
let minimapTimer=0;
let worldStreamTimer=0;
function updateWorldStreaming(dt,focus){
  worldStreamTimer+=dt;
  if(worldStreamTimer<0.22)return;
  worldStreamTimer=0;
  const buildingNear=isMobile?270:440;
  const buildingFar=isMobile?330:520;
  for(const anchor of buildingAnchors){
    const distance=Math.hypot(anchor.x-focus.x,anchor.z-focus.z);
    const range=anchor.streamVisible?buildingFar:buildingNear;
    anchor.streamVisible=distance<range;
    const visible=anchor.streamVisible;
    if(anchor.model)anchor.model.visible=visible&&!(insideFacility&&insideFacility.anchor===anchor);
    else anchor.fallback.visible=visible;
    for(const storefront of anchor.storefrontModels||[])storefront.visible=visible;
  }
  const treeNear=isMobile?190:310;
  const treeFar=isMobile?240:380;
  for(const anchor of [...streetTreeAnchors,...parkTreeAnchors]){
    const distance=Math.hypot(anchor.x-focus.x,anchor.z-focus.z);
    const range=anchor.streamVisible?treeFar:treeNear;
    anchor.streamVisible=distance<range;
    if(anchor.model)anchor.model.visible=anchor.streamVisible;
    else anchor.root.visible=anchor.streamVisible;
  }
}
function updateMinimap(dt=0,force=false){
  if(!minimapContext||!started)return;
  minimapTimer+=dt;
  if(!force&&minimapTimer<0.12)return;
  minimapTimer=0;
  const ctx=minimapContext,w=minimapCanvas.width,h=minimapCanvas.height,cx=w/2,cy=h/2;
  const focus=busPassenger?busPassenger.root.position:inVehicle&&activeVehicle?activeVehicle.root.position:player.position;
  const worldRadius=158,scale=(w*0.44)/worldRadius;
  const px=x=>cx+(x-focus.x)*scale;
  const py=z=>cy+(z-focus.z)*scale;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.beginPath();ctx.arc(cx,cy,w*0.455,0,Math.PI*2);ctx.clip();
  ctx.fillStyle="rgba(7,15,19,.92)";ctx.fillRect(0,0,w,h);
  // City blocks and park footprint.
  ctx.fillStyle="rgba(107,123,116,.18)";
  for(let x=-600;x<=600;x+=GRID){
    for(let z=-600;z<=600;z+=GRID){
      const sx=px(x+GRID/2),sy=py(z+GRID/2),b=GRID*scale;
      if(sx+b/2<0||sx-b/2>w||sy+b/2<0||sy-b/2>h)continue;
      ctx.fillRect(sx-b/2+ROAD*scale/2,sy-b/2+ROAD*scale/2,b-ROAD*scale,b-ROAD*scale);
    }
  }
  ctx.fillStyle="rgba(81,117,91,.66)";
  ctx.fillRect(px(-31),py(-31),62*scale,62*scale);
  ctx.strokeStyle="rgba(209,220,211,.14)";ctx.lineWidth=1;
  for(let n=-700;n<=700;n+=GRID){
    ctx.beginPath();ctx.moveTo(px(n),0);ctx.lineTo(px(n),h);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,py(n));ctx.lineTo(w,py(n));ctx.stroke();
  }
  // Roads are drawn over the block shapes for a clean readable street plan.
  ctx.fillStyle="rgba(53,65,68,.95)";
  for(let n=-700;n<=700;n+=GRID){
    ctx.fillRect(px(n)-ROAD*scale/2,0,ROAD*scale,h);
    ctx.fillRect(0,py(n)-ROAD*scale/2,w,ROAD*scale);
  }
  ctx.strokeStyle="rgba(219,222,205,.24)";ctx.lineWidth=1;ctx.setLineDash([4,5]);
  for(let n=-700;n<=700;n+=GRID){
    ctx.beginPath();ctx.moveTo(px(n),0);ctx.lineTo(px(n),h);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,py(n));ctx.lineTo(w,py(n));ctx.stroke();
  }
  ctx.setLineDash([]);
  // Stores and service locations.
  for(const shop of shopGroups){
    const x=px(shop.x),y=py(shop.z);
    if(x<0||x>w||y<0||y>h)continue;
    ctx.fillStyle=shop.type==="dealer"?"#9fc9df":shop.type==="garage"?"#d7a66b":shop.type==="fuel"?"#a8c5c7":shop.type==="market"?"#9fc6a8":"#c4a5c8";
    ctx.fillRect(x-3,y-3,6,6);
    if(shop.type==="dealer"){ctx.fillStyle="#102026";ctx.font="900 7px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("D",x,y+0.3);}
  }
  // Nearby vehicles and pedestrians.
  for(const vehicle of vehicles){
    if(vehicle.forSale)continue;
    const x=px(vehicle.root.position.x),y=py(vehicle.root.position.z);
    if(x<2||x>w-2||y<2||y>h-2)continue;
    ctx.fillStyle=vehicle===activeVehicle?"#f1d28d":vehicle.kind==="bus"?"#85c9d2":"rgba(212,224,223,.64)";
    ctx.fillRect(x-1.8,y-1.8,3.6,3.6);
    if(vehicle.kind==="bus"){ctx.fillStyle="#102026";ctx.font="900 6px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("B",x,y+0.3);}
  }
  for(const person of storyActors){
    if(!person.group.visible)continue;
    const x=px(person.group.position.x),y=py(person.group.position.z);
    if(x<2||x>w-2||y<2||y>h-2)continue;
    ctx.fillStyle="#d9bb83";ctx.beginPath();ctx.arc(x,y,2.6,0,Math.PI*2);ctx.fill();
  }
  for(const facility of facilityGroups){
    const x=px(facility.entry.x),y=py(facility.entry.z);
    if(x<7||x>w-7||y<7||y>h-7)continue;
    ctx.fillStyle="#8fc1d0";ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+5,y);ctx.lineTo(x,y+5);ctx.lineTo(x-5,y);ctx.closePath();ctx.fill();
    const code=facility.id==="hospital"?"H":facility.id==="cityHall"?"C":facility.id==="fireStation"?"F":"P";
    ctx.fillStyle="#102026";ctx.font="900 7px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(code,x,y+0.5);
  }
  const objective=missionTarget();
  if(objective){
    const startX=px(player.position.x),startY=py(player.position.z);
    const endX=px(objective.x),endY=py(objective.z);
    ctx.beginPath();ctx.moveTo(startX,startY);ctx.lineTo(endX,endY);
    ctx.strokeStyle="rgba(244,196,105,.88)";ctx.lineWidth=2.2;
    ctx.setLineDash([3.5,2.6]);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(endX,endY,3.6,0,Math.PI*2);
    ctx.fillStyle="#f4c469";ctx.fill();
  }
  const cityBus=vehicles.find(vehicle=>vehicle.kind==="bus"&&vehicle.routePoints);
  if(cityBus){
    ctx.beginPath();
    cityBus.routePoints.forEach((point,index)=>{
      const x=px(point.x),y=py(point.z);
      if(index===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    });
    ctx.strokeStyle="rgba(123,197,207,.72)";ctx.lineWidth=2.1;ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);
  }
  for(const stop of TRANSIT_STOPS){
    const x=px(stop.x),y=py(stop.z);
    if(x<6||x>w-6||y<6||y>h-6)continue;
    ctx.fillStyle="#a8d7df";ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#18323a";ctx.lineWidth=0.9;ctx.stroke();
  }
  // Current mission target.
  const target=missionTarget();
  if(target){
    const x=px(target.x),y=py(target.z);
    ctx.beginPath();ctx.arc(x,y,6+Math.sin(performance.now()*0.006)*1.2,0,Math.PI*2);
    ctx.strokeStyle="#f0c36f";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle="#f0c36f";ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
  }
  // Player heading marker points in the actual movement direction.
  const yaw=inVehicle&&activeVehicle?activeVehicle.root.rotation.y:player.rotation.y;
  const fx=Math.sin(yaw),fz=Math.cos(yaw),sx=Math.cos(yaw),sz=-Math.sin(yaw);
  ctx.beginPath();
  ctx.moveTo(cx+fx*10,cy+fz*10);
  ctx.lineTo(cx-fx*6+sx*5,cy-fz*6+sz*5);
  ctx.lineTo(cx-fx*6-sx*5,cy-fz*6-sz*5);
  ctx.closePath();ctx.fillStyle="#f3f5ee";ctx.fill();
  ctx.restore();
  ctx.beginPath();ctx.arc(cx,cy,w*0.455,0,Math.PI*2);
  ctx.strokeStyle="rgba(230,237,229,.55)";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#e9efeb";ctx.font="800 10px Arial";ctx.textAlign="center";ctx.fillText("N",cx,13);
}
function updateWorldLabels() {
  const show=(label,position)=>{
    const p=position.clone();p.y+=2.2;p.project(camera);
    if(p.z<1&&Math.abs(p.x)<1.2&&Math.abs(p.y)<1.2){
      label.style.display="block";label.style.left=((p.x*.5+.5)*innerWidth)+"px";label.style.top=((-p.y*.5+.5)*innerHeight)+"px";
    } else label.style.display="none";
  };
  for(const shop of shopGroups)show(shop.sign,new THREE.Vector3(shop.x,5.6,shop.z-8));
  for(const actor of storyActors){if(actor.group.visible)show(actor.label,actor.group.position);else actor.label.style.display="none";}
}
const clock=new THREE.Clock();
const rainDropCount=isMobile?460:1450;
const rainPositions=new Float32Array(rainDropCount*6);
for(let i=0;i<rainDropCount;i++){
  const j=i*6,x=range(-82,82),y=range(5,58),z=range(-82,82);
  rainPositions[j]=x;rainPositions[j+1]=y;rainPositions[j+2]=z;
  rainPositions[j+3]=x-0.18;rainPositions[j+4]=y-1.55;rainPositions[j+5]=z-0.12;
}
const rainGeometry=new THREE.BufferGeometry();
rainGeometry.setAttribute("position",new THREE.BufferAttribute(rainPositions,3).setUsage(THREE.DynamicDrawUsage));
rainGeometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,28,0),125);
const rainMaterial=new THREE.LineBasicMaterial({color:0xb9d0d8,transparent:true,opacity:0,depthWrite:false});
const rainGroup=new THREE.Group();
const rainLines=new THREE.LineSegments(rainGeometry,rainMaterial);
rainGroup.add(rainLines);scene.add(rainGroup);
const puddleCount=isMobile?100:280;
const puddleGeometry=new THREE.CircleGeometry(1,14);puddleGeometry.rotateX(-Math.PI/2);
const puddleMaterial=new THREE.MeshStandardMaterial({color:0x718994,roughness:0.12,metalness:0.46,transparent:true,opacity:0,depthWrite:false});
const puddles=new THREE.InstancedMesh(puddleGeometry,puddleMaterial,puddleCount);
puddles.castShadow=false;puddles.receiveShadow=false;puddles.visible=false;
const puddleDummy=new THREE.Object3D();
for(let i=0;i<puddleCount;i++){
  const axis=rand()>0.5?"x":"z",road=Math.round(range(-6,6))*GRID,along=range(-640,640);
  const x=axis==="x"?road+range(-7.2,7.2):along;
  const z=axis==="z"?road+range(-7.2,7.2):along;
  puddleDummy.position.set(x,-0.086,z);
  puddleDummy.rotation.set(0,rand()*Math.PI,0);
  puddleDummy.scale.set(range(0.45,1.65),1,range(0.28,1.15));
  puddleDummy.updateMatrix();puddles.setMatrixAt(i,puddleDummy.matrix);
  puddles.setColorAt(i,new THREE.Color().setHSL(range(0.52,0.58),range(0.12,0.28),range(0.42,0.62)));
}
puddles.instanceMatrix.needsUpdate=true;
if(puddles.instanceColor)puddles.instanceColor.needsUpdate=true;
scene.add(puddles);
let rainIntensity=0,lightningFlash=0,lightningCooldown=range(6,14);
function updateWeather(dt,now,daylight){
  const phase=(now%420)/420;
  const target=(phase>0.63&&phase<0.82)?0.82:0;
  rainIntensity=THREE.MathUtils.damp(rainIntensity,target,0.22,dt);
  if(rainIntensity>0.62){
    lightningCooldown-=dt;
    if(lightningCooldown<=0){
      lightningFlash=range(0.72,1);
      lightningCooldown=range(11,25);
      playThunder();
    }
  }else{
    lightningCooldown=Math.max(lightningCooldown,4);
  }
  lightningFlash=Math.max(0,lightningFlash-dt*3.8);
  const raining=rainIntensity>0.015;
  rainGroup.visible=raining;
  if(raining){
    const focus=inVehicle&&activeVehicle?activeVehicle.root.position:player.position;
    rainGroup.position.set(focus.x,0,focus.z);
    const wind=2.4+Math.sin(now*0.17)*1.8,fallSpeed=34+rainIntensity*12;
    for(let i=0;i<rainDropCount;i++){
      const j=i*6;
      rainPositions[j]+=wind*dt;
      rainPositions[j+1]-=fallSpeed*dt;
      rainPositions[j+2]+=wind*0.22*dt;
      rainPositions[j+3]=rainPositions[j]-0.18;
      rainPositions[j+4]=rainPositions[j+1]-1.55;
      rainPositions[j+5]=rainPositions[j+2]-0.12;
      if(rainPositions[j+1]<0){
        const x=range(-82,82),y=range(34,60),z=range(-82,82);
        rainPositions[j]=x;rainPositions[j+1]=y;rainPositions[j+2]=z;
        rainPositions[j+3]=x-0.18;rainPositions[j+4]=y-1.55;rainPositions[j+5]=z-0.12;
      }
    }
    rainGeometry.attributes.position.needsUpdate=true;
  }
  rainMaterial.opacity=rainIntensity*0.34;
  puddles.visible=rainIntensity>0.035;
  puddleMaterial.opacity=rainIntensity*0.36;
  roadMaterial.roughness=THREE.MathUtils.lerp(0.98,0.48,rainIntensity);
  roadMaterial.metalness=THREE.MathUtils.lerp(0,0.12,rainIntensity);
  roadMaterial.color.setScalar(1-rainIntensity*0.105);
  scene.fog.density=0.00082+rainIntensity*0.00034;
  scene.environmentIntensity=0.82-rainIntensity*0.2;
  if(audio?.rainGain)audio.rainGain.gain.setTargetAtTime((started&&!paused?rainIntensity:0)*0.035,audio.ctx.currentTime,0.8);
}

function playThunder(){
  if(!audio?.ctx)return;
  const ctx=audio.ctx,now=ctx.currentTime;
  const length=Math.floor(ctx.sampleRate*2.4);
  const buffer=ctx.createBuffer(1,length,ctx.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<length;i++){
    const fade=1-i/length;
    data[i]=(Math.random()*2-1)*fade*fade;
  }
  const source=ctx.createBufferSource();source.buffer=buffer;
  const low=ctx.createBiquadFilter();low.type="lowpass";low.frequency.value=145;
  const rumble=ctx.createBiquadFilter();rumble.type="peaking";rumble.frequency.value=58;rumble.Q.value=0.8;rumble.gain.value=5;
  const gain=ctx.createGain();gain.gain.setValueAtTime(0.0001,now);
  gain.gain.linearRampToValueAtTime(0.085*settings.volume,now+0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001,now+2.4);
  source.connect(low);low.connect(rumble);rumble.connect(gain);gain.connect(audio.master);
  source.start(now+0.28);source.stop(now+2.5);
}

let hudClockTimer=0;
function updateGameClock(now){
  const phase=((now*0.012+0.9+Math.PI/2)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
  const totalMinutes=phase/(Math.PI*2)*1440;
  const hours=Math.floor(totalMinutes/60)%24,minutes=Math.floor(totalMinutes%60);
  const time=String(hours).padStart(2,"0")+":"+String(minutes).padStart(2,"0");
  setText("#game-clock",time+"  •  "+t(rainIntensity>0.2?"weatherRain":"weatherClear"));
}
const skyDay=new THREE.Color(0x9aaeb8),skyNight=new THREE.Color(0x101c2b);
const fogColor=new THREE.Color();
function animate() {
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.04),now=clock.elapsedTime;
  treeWindTime.value=now;
  const daylight=0.5+0.5*Math.sin(now*0.012+0.9);
  updateWeather(dt,now,daylight);
  hudClockTimer+=dt;
  if(started&&hudClockTimer>=0.5){updateGameClock(now);hudClockTimer=0;}
  sun.intensity=(0.04+2.2*daylight)*(1-rainIntensity*0.28)+lightningFlash*3.4;
  hemi.intensity=(0.22+1.25*daylight)*(1-rainIntensity*0.16)+lightningFlash*1.45;
  const solarAngle=now*0.012+0.9;
  sun.position.set(Math.cos(solarAngle)*260,25+daylight*330,Math.sin(solarAngle)*180);
  fogColor.lerpColors(skyNight,skyDay,daylight);scene.fog.color.copy(fogColor);
  const skyName=daylight>0.28?"day":daylight>0.11?"dusk":"night";
  if(skyTextures[skyName]&&activeSkyName!==skyName){
    activeSkyName=skyName;scene.background=skyTextures[skyName];scene.environment=skyTextures[skyName];
  }
  M.lamp.emissiveIntensity=0.3+(1-daylight)*1.75;
  BUILDING_WINDOW_MATERIALS.forEach((material,index)=>{
    material.emissiveIntensity=index===2?0:(1-daylight)*(index===0?0.56:0.32);
  });
  for(const light of dynamicStreetLights)light.intensity=(1-daylight)*0.95;
  updateTrafficSignals(now);
  updateGamepadInput(dt);
  if(started&&!paused){
    updatePlayer(dt);updateVehicles(dt);updatePedestrians(dt,now);updateMarker(now);updateContextHint();
    updateMinimap(dt);
    if(toastTime>0){toastTime-=dt;if(toastTime<=0)$("#toast").classList.add("hidden");}
    saveTimer+=dt;
    if(saveTimer>=8){saveGameState();saveTimer=0;}
  }
  const focus=inVehicle&&activeVehicle?activeVehicle.root.position:player.position;
  const cameraHeading=inVehicle&&activeVehicle?activeVehicle.root.rotation.y+vehicleCameraOffset:cameraYaw;
  if(busPassenger){
    player.visible=false;
    const eye=new THREE.Vector3(-0.68,1.52,1.1).applyAxisAngle(new THREE.Vector3(0,1,0),busPassenger.root.rotation.y).add(focus);
    const forward=new THREE.Vector3(Math.sin(busPassenger.root.rotation.y),0,Math.cos(busPassenger.root.rotation.y));
    camera.position.lerp(eye,0.38);
    camera.lookAt(eye.clone().addScaledVector(forward,26));
  }else if(cameraMode===1&&started&&!insideStore){
    player.visible=false;
    let eye,heading=cameraHeading;
    if(inVehicle&&activeVehicle){
      const localEye=activeVehicle.kind==="bike"
        ?new THREE.Vector3(0,1.52,0.2)
        :activeVehicle.kind==="bus"
          ?new THREE.Vector3(-0.4,1.48,4.9)
          :new THREE.Vector3(-0.4,1.33,0.58);
      eye=localEye.applyAxisAngle(new THREE.Vector3(0,1,0),activeVehicle.root.rotation.y).add(focus);
    }else{
      eye=new THREE.Vector3(focus.x,1.66,focus.z);
      heading=cameraYaw;
    }
    camera.position.lerp(eye,0.42);
    const direction=new THREE.Vector3(
      Math.sin(heading)*Math.cos(cameraPitch),
      Math.sin(cameraPitch),
      Math.cos(heading)*Math.cos(cameraPitch)
    );
    camera.lookAt(eye.clone().addScaledVector(direction,30));
  }else{
    player.visible=!inVehicle&&!insideStore;
    const lookAt=new THREE.Vector3(focus.x,1.3,focus.z);
    const dist=insideFacility?4.7:insideStore?5.1:(inVehicle?9.4:6.4);
    const cameraHeight=insideFacility?2.1:insideStore?2.35:(inVehicle?3.7:2.55);
    const desired=new THREE.Vector3(focus.x-Math.sin(cameraHeading)*dist,focus.y+cameraHeight+cameraPitch*3.2,focus.z-Math.cos(cameraHeading)*dist);
    const rayX=desired.x-lookAt.x,rayZ=desired.z-lookAt.z;
    let nearestWall=1;
  for(const collider of cameraOcclusionBoxes){
    let enter=0,leave=nearestWall;
    if(Math.abs(rayX)<1e-6){
      if(lookAt.x<collider.x-collider.hw||lookAt.x>collider.x+collider.hw)continue;
    }else{
      let a=(collider.x-collider.hw-lookAt.x)/rayX,b=(collider.x+collider.hw-lookAt.x)/rayX;
      if(a>b){const swap=a;a=b;b=swap;}
      enter=Math.max(enter,a);leave=Math.min(leave,b);
    }
    if(Math.abs(rayZ)<1e-6){
      if(lookAt.z<collider.z-collider.hd||lookAt.z>collider.z+collider.hd)continue;
    }else{
      let a=(collider.z-collider.hd-lookAt.z)/rayZ,b=(collider.z+collider.hd-lookAt.z)/rayZ;
      if(a>b){const swap=a;a=b;b=swap;}
      enter=Math.max(enter,a);leave=Math.min(leave,b);
    }
    if(enter<=leave&&leave>0)nearestWall=Math.min(nearestWall,Math.max(0.14,enter-0.035));
  }
    const cameraTarget=lookAt.clone().lerp(desired,nearestWall);
    camera.position.lerp(cameraTarget,nearestWall<0.98?0.22:0.085);
    camera.lookAt(lookAt);
  }
  updateWorldStreaming(dt,focus);
  updateWorldLabels();renderer.render(scene,camera);
}
refreshLanguage();
updateHUD();
animate();

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();applyQuality();
});
