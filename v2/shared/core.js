/* Núcleo compartilhado do telão e da testeira v2.
   Fontes de dados (as mesmas da v1, na raiz do repositório):
     agenda.json      jogos sincronizados do calendário COMPETITIVO FLUXO W7M (GitHub Action)
     overrides.json   ajustes manuais por ID de evento
     live.json        link padrão da live por modalidade
   Novos (v2):
     v2/config.json   local do tempo, fotos por modalidade, tempos de rotação, destaques (lançamentos)
     logos/times.json mapa de logos de adversários (manual e/ou preenchido pela Action)
   Parâmetros de URL úteis para testes:
     ?demo=1          usa agenda e tempo de exemplo e congela o relógio em 23/11 12:34
     ?t=2026-11-26T19:58:00-03:00   simula outro horário (com demo=1)
     ?cena=tempo      trava uma cena (jogo, agenda, tempo, parceiros)
     ?destaque=1      dispara o destaque (ex.: Pink Lotus) logo no início
     ?live=1          simula o próximo jogo ao vivo
   Os mesmos parâmetros funcionam depois de # (ex.: index.html#demo&cena=tempo).
*/
(function(){
"use strict";
const SCRIPT = document.currentScript.src;
const ROOT = new URL("../../", SCRIPT).href;   // raiz do repositório
const V2 = new URL("../", SCRIPT).href;        // pasta v2/
const Q = new URLSearchParams(location.search.slice(1) + "&" + location.hash.slice(1));   // aceita ?demo=1 ou #demo
const DEMO = Q.has("demo");
const T0 = Date.now();
const DEMO_NOW = Date.parse(Q.get("t") || "2026-11-23T12:34:37-03:00");

const FX = window.FX = {ROOT, V2, Q, DEMO, games:[], cfg:null, weather:null, _subs:[]};
/* tema: #tema=claro ou #tema=escuro na URL vence o config.json */
const setTema = t => { if (t) document.documentElement.dataset.tema = t };
setTema(Q.get("tema"));

FX.now = () => new Date(DEMO ? DEMO_NOW + (Date.now() - T0) : Date.now());
FX.on = fn => FX._subs.push(fn);
const emit = () => FX._subs.forEach(fn => { try { fn(FX) } catch(e){ console.error(e) } });

/* ---------- utilidades ---------- */
const pad = n => String(n).padStart(2, "0");
const DIAS = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];
const DIAS_LONGO = ["DOMINGO","SEGUNDA","TERÇA","QUARTA","QUINTA","SEXTA","SÁBADO"];
const MESES = ["JAN","FEV","MAR","ABR","MAI","JUN","JUL","AGO","SET","OUT","NOV","DEZ"];
Object.assign(FX, {pad, DIAS, DIAS_LONGO, MESES});
FX.hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
FX.esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
FX.slug = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
FX.url = p => !p ? "" : /^(https?:|data:|blob:)/.test(p) ? p : new URL(p.replace(/^\//,""), ROOT).href;
FX.icon = (name, cls="") => `<svg class="ic ${cls}" viewBox="0 0 256 256" aria-hidden="true">${(window.FX_ICONS||{})[name]||""}</svg>`;
FX.sameDay = (a,b) => a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
/* "HOJE", "AMANHÃ" ou "QUI 26.11" */
FX.dayLabel = d => {
  const n = FX.now(), t = new Date(n); t.setDate(t.getDate()+1);
  if (FX.sameDay(d,n)) return "HOJE";
  if (FX.sameDay(d,t)) return "AMANHÃ";
  return `${DIAS[d.getDay()]} ${pad(d.getDate())}.${pad(d.getMonth()+1)}`;
};
/* contagem: "07:25:23" no mesmo dia, "3D 07H" depois */
FX.countdown = ms => {
  const s = Math.max(0, Math.floor(ms/1000)), d = Math.floor(s/86400), h = Math.floor(s%86400/3600), m = Math.floor(s%3600/60);
  return d >= 1 ? {big:`${d}D ${pad(h)}H`, unit:"dias e horas"} : {big:`${pad(h)}:${pad(m)}:${pad(s%60)}`, unit:"horas min seg"};
};
FX.relative = d => {
  const ms = d - FX.now(), h = ms/3600e3;
  if (ms <= 0) return "AGORA";
  if (h < 1) return `EM ${Math.ceil(ms/60e3)} MIN`;
  if (h < 24 && FX.sameDay(d, FX.now())) return `EM ${Math.floor(h)}H${pad(Math.floor(ms%3600e3/60e3))}`;
  const days = Math.round((new Date(d).setHours(0,0,0,0) - new Date(FX.now()).setHours(0,0,0,0)) / 864e5);
  return days === 1 ? "AMANHÃ" : `EM ${days} DIAS`;
};

/* Ajusta o tamanho da fonte para o texto caber numa largura (sem transform, para não borrar no LED) */
FX.fit = (el, maxW, maxPx, minPx=10) => {
  if (!el) return;
  el.style.fontSize = maxPx + "px";
  el.style.whiteSpace = "nowrap";
  const w = el.scrollWidth;
  if (w > maxW) el.style.fontSize = Math.max(minPx, Math.floor(maxPx * maxW / w)) + "px";
};
FX.stage = (W, H) => {
  const st = document.getElementById("stage"), f = document.getElementById("fit");
  st.style.width = W+"px"; st.style.height = H+"px";
  const go = () => { const s = Math.min(f.clientWidth/W, f.clientHeight/H); st.style.transform = `translate(-50%,-50%) scale(${s})` };
  addEventListener("resize", go); addEventListener("fullscreenchange", go); go();
};

/* ---------- agenda (mesma lógica de leitura da v1) ---------- */
const MODS = [
  [/^(r6|rainbow ?six)\b/i,"Rainbow Six",1],[/^(ff|free ?fire)\b/i,"Free Fire",1],[/^(ffws|lbff)\b/i,"Free Fire",0],
  [/^(ea ?fc)\b/i,"EA FC",1],[/^(delta ?force|df)\b/i,"Delta Force",1],[/^(cs2?|counter-?strike ?2?)\b/i,"Counter-Strike 2",1],
  [/^(val|vlr|valorant)\b/i,"Valorant",1],[/^(lol|league of legends)\b/i,"League of Legends",1],[/^(cblol)\b/i,"League of Legends",0],
  [/^(kl|kings ?league)\b/i,"Kings League",1],[/^(fortnite)\b/i,"Fortnite",1],
  [/^(tft|teamfight ?tactics)\b/i,"Teamfight Tactics",1],[/^(pubg ?m(obile)?|pubgm)\b/i,"PUBG Mobile",1],
  [/^(rl|rocket ?league)\b/i,"Rocket League",1],[/^(hok|honor ?of ?kings)\b/i,"Honor of Kings",1]
];
FX.parse = title => {
  let t = String(title||"").trim(), tag = null, rest = t;
  const m = t.match(/^[\[(]([^\])]+)[\])]\s*(.*)$/); if (m) { tag = m[1].trim(); rest = m[2].trim() }
  let mod = null;
  for (const [re,name,strip] of MODS) {
    if (tag && re.test(tag)) { mod = name; break }
    if (!tag && re.test(rest)) { mod = name; if (strip) rest = rest.replace(re,"").trim(); break }
  }
  if (!mod) mod = tag ? tag.replace(/\b\w/g, c => c.toUpperCase()) : "Fluxo W7M";
  rest = rest.replace(/^#\d+\s*/,"").replace(/\s+/g," ").trim();
  const parts = rest.split(/(?:^|\s+)vs\.?\s+/i);
  if (parts.length > 1) return {mod, camp:parts[0].trim(), opp:(parts.slice(1).join(" vs ").trim().replace(/\s*\/\s*/g," / ").replace(/^\?+$/,"") || "A definir"), vs:true};
  return {mod, camp:"", opp:rest || mod, vs:false};
};
FX.team = mod => (FX.cfg?.times_por_modalidade || {})[mod] || "Fluxo W7M";

let RAW = [], OVR = {}, LIVE = {"Rainbow Six":"https://www.twitch.tv/rainbow6br"}, TIMES = {};
function build(){
  const forceLive = Q.has("live");
  /* a lista vem inteira a cada busca e substitui a anterior: jogo editado troca de lugar, jogo apagado some.
     Se o calendário mandar o mesmo jogo repetido (mesmo id, ou mesmo título no mesmo horário), fica um só. */
  const vistos = new Set();
  RAW = RAW.filter(e => { const a = "id:" + e.id, b = FX.slug(e.title) + "@" + Date.parse(e.start); if ((e.id && vistos.has(a)) || vistos.has(b)) return false; vistos.add(a); vistos.add(b); return true });
  FX.games = RAW.map(e0 => {
    const k = Object.keys(OVR).find(k => String(e0.id||"").startsWith(k));
    const e = k ? {...e0, ...OVR[k]} : e0, p = FX.parse(e.title);
    const t = new Date(e.start), end = e.end ? new Date(e.end) : new Date(t.getTime()+3*3600e3);
    return {...p, id:e.id || e.start+e.title, title:e.title, t, end, live:e.live || LIVE[p.mod] || ""};
  }).filter(g => !isNaN(g.t)).sort((a,b) => a.t-b.t);
  if (forceLive) { const g = FX.upcoming()[0]; if (g) { const n = FX.now(); g.t = new Date(n - 40*60e3); g.end = new Date(n.getTime() + 80*60e3) } }
}
FX.upcoming = () => { const n = FX.now().getTime(); return FX.games.filter(g => g.end.getTime() > n) };
FX.isLive = g => !!g && g.t.getTime() <= FX.now().getTime() && g.end.getTime() > FX.now().getTime();

async function getJSON(u){
  const r = await fetch(u + (u.includes("?")?"&":"?") + "t=" + Date.now(), {cache:"no-store"});
  if (!r.ok) throw new Error(r.status + " " + u);
  return r.json();
}
async function sync(){
  /* config.js, frases.js e logos/times.js entram por <script>, então funcionam até com o HTML aberto direto do disco;
     os .json ficam como reserva para quem ainda usar o formato antigo */
  if (window.FX_CONFIG) FX.cfg = window.FX_CONFIG;
  else try { FX.cfg = await getJSON(V2 + "config.json") } catch(e) { FX.cfg = FX.cfg || {} }
  setTema(Q.get("tema") || FX.cfg.tema || "escuro");
  if (DEMO) { RAW = FX_DEMO.agenda; }
  else {
    /* "dados" no config aponta para onde o agenda.json é atualizado (site do GitHub do Eduardo); sem ele, usa a raiz deste site */
    const DATA = FX.cfg.dados ? new URL(FX.cfg.dados, ROOT).href : ROOT;
    try { const j = await getJSON(DATA + "overrides.json"); if (j && typeof j === "object") OVR = j } catch(e){}
    try { const j = await getJSON(DATA + "live.json"); if (j && typeof j === "object") LIVE = {...LIVE, ...j} } catch(e){}
    /* agenda: primeiro o calendário ao vivo (Google Apps Script, "agenda_url" no config); se falhar, o agenda.json do GitHub */
    let got = false;
    if (FX.cfg.agenda_url) try { const j = await getJSON(FX.cfg.agenda_url); if (Array.isArray(j.events)) { RAW = j.events; got = true; FX.agendaFonte = "calendário" } } catch(e){}
    if (!got) try { const j = await getJSON(DATA + "agenda.json"); if (Array.isArray(j.events)) { RAW = j.events; FX.agendaFonte = "github" } } catch(e){}
  }
  if (window.FX_TIMES) TIMES = window.FX_TIMES;
  else try { const j = await getJSON(ROOT + "logos/times.json"); if (j && typeof j === "object") TIMES = j } catch(e){}
  if (window.FX_FRASES) FX.frases = window.FX_FRASES;
  else try { FX.frases = await getJSON(V2 + "frases.json") } catch(e){ FX.frases = FX.frases || {frases:[]} }
  build(); emit();
}

/* ---------- logos ---------- */
const probeCache = {};
const probe = src => probeCache[src] ||= new Promise(res => { const i = new Image(); i.onload = () => res(src); i.onerror = () => res(null); i.src = src });
async function firstOk(list){ for (const s of list) { if (!s) continue; const ok = await probe(s); if (ok) return ok } return null }
FX.modLogo = mod => FX.url(`logos/${FX.slug(mod)}.png`);
FX.crest = mod => FX.url((FX.cfg?.escudos || {})[mod] || "v2/img/fx/escudo-fluxo-vazado.png");
/* <img> do nosso escudo: o oficial SEGUE O FLUXO / W7M vazado (branco); no fundo claro a classe fxc o deixa preto */
FX.crestImg = (mod, extra = "") => `<img class="${(FX.cfg?.escudos || {})[mod] ? "" : "fxc"} ${extra}" src="${FX.crest(mod)}" alt="">`;
/* logo do adversário: 1) logos/times.json (nome ou apelido, preferindo a mesma modalidade)  2) logos/times/<nome>.png  3) nada (vira monograma)
   devolve {src, fundo} ou null; fundo "escuro" = logo clara que precisa de bloco preto atrás */
FX.oppLogo = async (name, mod) => {
  if (!name) return null;
  const key = FX.slug(name);
  let best = null;
  for (const [k,v] of Object.entries(TIMES)) {
    if (k.startsWith("_") || !v) continue;
    const names = [k, ...((v.apelidos) || [])].map(FX.slug);
    if (!names.includes(key)) continue;
    const score = (!v.modalidade || v.modalidade === mod) ? (v.modalidade === mod ? 2 : 1) : 0;
    if (!best || score > best.score) best = {score, src: typeof v === "string" ? v : (v.logo || v.image_url), fundo: v.fundo || "livre"};
  }
  if (best && best.score === 0 && mod) best = null;
  const src = await firstOk([best && FX.url(best.src), FX.url(`logos/times/${key}.png`), FX.url(`logos/times/${key}.svg`)]);
  return src ? {src, fundo: (best && FX.url(best.src) === src) ? best.fundo : "livre"} : null;
};
/* logo do campeonato: logos/campeonatos/<campeonato>.png, sem o número final, ou pela primeira palavra */
FX.campLogo = async g => {
  const base = g.camp || (g.vs ? "" : g.opp);
  const c = FX.slug(base), noNum = FX.slug(base.replace(/\s*\d+\s*$/,"")), first = FX.slug(base.split(" ")[0]);
  const src = await firstOk([...new Set([c, noNum, first])].filter(Boolean).map(s => FX.url(`logos/campeonatos/${s}.png`)));
  if (!src) return null;
  const f = ((TIMES._campeonatos || {})[src.split("/").pop().replace(".png","")]) || "livre";
  return {src, fundo: f};
};
/* selo sem logo: usa a "sigla" do times.js quando houver, senão as iniciais */
FX.initials = name => {
  const key = FX.slug(name);
  for (const [k, v] of Object.entries(TIMES)) if (!k.startsWith("_") && v && v.sigla && [k, ...(v.apelidos || [])].map(FX.slug).includes(key)) return v.sigla;
  return FX.initials0(name);
};
FX.initials0 = name => String(name||"?").replace(/[^\p{L}\p{N} ]/gu,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase() || "?";

/* ---------- tempo: Open-Meteo, sem chave, direto do navegador ---------- */
const WMO = {
  0:["Céu limpo","sun","moon"],1:["Poucas nuvens","sun-dim","moon"],2:["Parcialmente nublado","cloud-sun","cloud-moon"],3:["Nublado","cloud","cloud"],
  45:["Neblina","cloud-fog"],48:["Neblina","cloud-fog"],51:["Garoa fraca","cloud-rain"],53:["Garoa","cloud-rain"],55:["Garoa forte","cloud-rain"],
  56:["Garoa gelada","cloud-rain"],57:["Garoa gelada","cloud-rain"],61:["Chuva fraca","cloud-rain"],63:["Chuva","cloud-rain"],65:["Chuva forte","cloud-rain"],
  66:["Chuva gelada","cloud-rain"],67:["Chuva gelada","cloud-rain"],71:["Neve","cloud-snow"],73:["Neve","cloud-snow"],75:["Neve","cloud-snow"],77:["Neve","cloud-snow"],
  80:["Pancadas de chuva","cloud-rain"],81:["Pancadas de chuva","cloud-rain"],82:["Pancadas fortes","cloud-rain"],
  85:["Neve","cloud-snow"],86:["Neve","cloud-snow"],95:["Tempestade","cloud-lightning"],96:["Tempestade com granizo","cloud-lightning"],99:["Tempestade com granizo","cloud-lightning"]
};
FX.wmo = (code, isDay=1) => { const w = WMO[code] || ["Tempo","cloud"]; return {label:w[0], icon:(!isDay && w[2]) || w[1]} };
/* ícone de tempo colorido, montado com formas do Phosphor (sol, nuvem, gota, raio, floco) */
const P = n => (window.FX_ICONS || {})[n] || "";
const G = (cls, tr, path, inner="") => `<g transform="${tr}"><g class="${cls}">${path}</g>${inner}</g>`;
FX.wicon = (code, isDay=1, cls="") => {
  const day = !!isDay;
  const sun = (tr) => G("sun-c spin", tr, P("sun"));
  const moon = (tr) => G("moon-c", tr, P("moon"));
  const cloud = (c, tr) => G(c + " drift", tr, P("cloud"));
  const drops = (n=3, c="rain") => [0,1,2].slice(0,n).map(i => `<g transform="translate(${58+i*48} ${172+(i%2)*12}) scale(.24)"><g class="${c} drop">${P(c==="snow"?"snowflake":"drop")}</g></g>`).join("");
  let body;
  if ([0].includes(code)) body = day ? sun("") : moon("translate(10 6) scale(.92)") + G("moon-c", "translate(168 20) scale(.26)", P("sparkle"));
  else if ([1,2].includes(code)) body = (day ? sun("translate(-8 -14) scale(.66)") : moon("translate(2 -6) scale(.56)")) + cloud(code===1?"cl-l":"cl", "translate(46 64) scale(.8)");
  else if (code === 3) body = cloud("cl-l", "translate(-6 -12) scale(.74)") + cloud("cl", "translate(52 46) scale(.8)");
  else if ([45,48].includes(code)) body = cloud("cl", "translate(26 -8) scale(.8)") + `<g class="fog"><rect x="40" y="178" width="176" height="16" rx="8"/><rect x="70" y="208" width="140" height="16" rx="8"/></g>`;
  else if ([51,53,55,56,57].includes(code)) body = cloud("cl", "translate(20 -20) scale(.84)") + drops(2);
  else if ([61,63,65,66,67,80,81,82].includes(code)) body = cloud(code>=65&&code!==80&&code!==81?"cl-d":"cl", "translate(20 -24) scale(.84)") + drops(3);
  else if ([71,73,75,77,85,86].includes(code)) body = cloud("cl", "translate(20 -24) scale(.84)") + drops(3, "snow");
  else if ([95,96,99].includes(code)) body = cloud("cl-d", "translate(20 -30) scale(.86)") + G("bolt flash", "translate(86 120) scale(.5)", P("lightning"));
  else body = cloud("cl", "translate(20 10) scale(.84)");
  return `<svg class="wi ${cls}" viewBox="0 0 256 256" aria-hidden="true">${body}</svg>`;
};
/* ícone simples colorido por classe (estatísticas) */
FX.cicon = (name, c, cls="") => `<svg class="ci ${c} ${cls}" viewBox="0 0 256 256" aria-hidden="true">${P(name)}</svg>`;
FX.windDir = deg => ["N","NE","L","SE","S","SO","O","NO"][Math.round(((deg%360)+360)%360/45)%8];

async function weather(){
  const L = FX.cfg?.local || {lat:-23.5226, lon:-46.7036};
  if (DEMO) { FX.weather = FX_DEMO.weather(); emit(); return }
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}`
    + `&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,uv_index`
    + `&hourly=temperature_2m,precipitation_probability,weather_code,is_day`
    + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max`
    + `&timezone=America%2FSao_Paulo&forecast_days=5`;
  try {
    const r = await fetch(u, {cache:"no-store"}); if (!r.ok) throw new Error(r.status);
    FX.weather = shapeWeather(await r.json());
    try { localStorage.setItem("fx-weather", JSON.stringify({at:Date.now(), w:FX.weather})) } catch(e){}
  } catch(e) {
    if (!FX.weather) try { const c = JSON.parse(localStorage.getItem("fx-weather")||"null"); if (c && Date.now()-c.at < 6*3600e3) FX.weather = c.w } catch(_){}
    /* reserva: última leitura gravada junto do site (tempo-cache.json) */
    if (!FX.weather) try { const j = await getJSON(V2 + "tempo-cache.json"); FX.weather = shapeWeather(j); FX.weather.cache = true } catch(_){}
  }
  emit();
}
function shapeWeather(j){
  const c = j.current, H = j.hourly, D = j.daily, nowISO = c.time.slice(0,13);
  let i0 = H.time.findIndex(t => t.slice(0,13) >= nowISO); if (i0 < 0) i0 = 0;
  const hours = []; for (let i = i0+1; i < Math.min(H.time.length, i0+9); i++) hours.push({h:+H.time[i].slice(11,13), temp:H.temperature_2m[i], rain:H.precipitation_probability[i], code:H.weather_code[i], day:H.is_day[i]});
  const days = D.time.map((d,i) => ({date:d, code:D.weather_code[i], max:D.temperature_2m_max[i], min:D.temperature_2m_min[i], rain:D.precipitation_probability_max[i]}));
  return {
    at:c.time, temp:c.temperature_2m, feels:c.apparent_temperature, hum:c.relative_humidity_2m, day:c.is_day, code:c.weather_code,
    wind:c.wind_speed_10m, windDeg:c.wind_direction_10m, uv:c.uv_index, rainToday:D.precipitation_probability_max[0],
    max:D.temperature_2m_max[0], min:D.temperature_2m_min[0], sunrise:D.sunrise[0].slice(11,16), sunset:D.sunset[0].slice(11,16), uvMax:D.uv_index_max[0],
    hours, days
  };
}

/* ---------- frase do dia ---------- */
FX.fraseDoDia = () => {
  const L = (FX.frases && FX.frases.frases) || []; if (!L.length) return null;
  const n = FX.now(), iso = `${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`;
  const fix = (FX.frases.fixas || {})[iso]; if (fix != null && L[fix]) return L[fix];
  const day = Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(2026,0,1)) / 864e5);
  return L[((day % L.length) + L.length) % L.length];
};

/* ---------- destaques (lançamentos e eventos) ---------- */
FX.activeHighlights = () => {
  const n = FX.now().getTime();
  return ((FX.cfg && FX.cfg.destaques) || []).filter(d => d && d.ativo !== false
    && (!d.ativo_de || Date.parse(d.ativo_de) <= n) && (!d.ativo_ate || Date.parse(d.ativo_ate) >= n));
};

/* ---------- recarrega sozinho quando uma nova versão é publicada ---------- */
let sig = null;
async function checkVersion(){
  try {
    const urls = [location.pathname, V2+"shared/core.js", V2+"config.js", V2+"frases.js", ROOT+"logos/times.js"];
    const txt = (await Promise.all(urls.map(u => fetch(u+"?v="+Date.now(),{cache:"no-store"}).then(r => r.ok ? r.text() : "")))).join("|");
    const s = txt.length + ":" + txt.slice(-300);
    if (sig === null) sig = s; else if (s !== sig) location.reload();
  } catch(e){}
}

/* tela cheia e tela sempre acesa com um clique/toque */
addEventListener("click", async () => { try { await document.documentElement.requestFullscreen() } catch(e){} try { await navigator.wakeLock?.request("screen") } catch(e){} });

FX.start = async () => {
  await sync();
  await weather();
  if (document.fonts) await document.fonts.ready;
  emit();
  setInterval(sync, (FX.cfg.agenda_seg || 60) * 1e3);  /* agenda a cada 1 min */
  setInterval(weather, 10*60e3);
  if (!DEMO && location.protocol !== "file:") { checkVersion(); setInterval(checkVersion, 5*60e3) }
  /* aberto direto do disco (file://) não dá para saber se os arquivos mudaram: recarrega a cada 3 horas */
  if (!DEMO && location.protocol === "file:") setTimeout(() => location.reload(), 3*3600e3);
};

/* ---------- dados de exemplo para ?demo=1 (não aparecem no uso normal) ---------- */
const FX_DEMO = {
  agenda:[
    {id:"demo-1",title:"[KL] vs Dendele",start:"2026-11-23T20:00:00-03:00",end:"2026-11-23T21:00:00-03:00",live:""},
    {id:"demo-2",title:"(VLR) VCT Kickoff vs Elevate",start:"2026-11-26T20:00:00-03:00",end:"2026-11-26T22:30:00-03:00",live:""},
    {id:"demo-3",title:"FFWS GRANDE FINAL",start:"2026-11-28T07:00:00-03:00",end:"2026-11-28T13:00:00-03:00",live:""},
    {id:"demo-4",title:"[EA FC] FC Pro Cup 2",start:"2027-01-02T12:00:00-03:00",end:"2027-01-02T18:00:00-03:00",live:""},
    {id:"demo-5",title:"[EA FC] FC Pro Cup 2",start:"2027-01-03T12:00:00-03:00",end:"2027-01-03T18:00:00-03:00",live:""}
  ],
  weather:() => ({
    at:"2026-11-23T12:30", temp:24.3, feels:25.1, hum:68, day:1, code:2, wind:11, windDeg:135, uv:9, rainToday:60, max:27, min:18,
    sunrise:"05:14", sunset:"18:39", uvMax:10,
    hours:[[13,25,10,2,1],[14,26,20,2,1],[15,26,55,80,1],[16,24,70,95,1],[17,22,60,61,1],[18,21,30,3,1],[19,20,15,2,0],[20,19,10,1,0]]
      .map(([h,temp,rain,code,day]) => ({h,temp,rain,code,day})),
    days:[["2026-11-23",80,27,18,60],["2026-11-24",3,25,17,30],["2026-11-25",61,22,16,80],["2026-11-26",1,28,18,10],["2026-11-27",0,30,19,0]]
      .map(([date,code,max,min,rain]) => ({date,code,max,min,rain}))
  })
};
})();
