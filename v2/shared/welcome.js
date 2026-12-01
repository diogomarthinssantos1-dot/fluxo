/* Vinheta "Bem-vindo ao FXW7M".
   O roxo do brand nasce do escudo do mostrador e cobre a tela; por baixo dele aparece a foto da comemoração
   em duotone roxo (fotografia real, só tratada em cor), com o "FXW7M" gigante assinando por cima. O sobretítulo troca de idioma como placa de aeroporto e termina em português.
   Em seguida entra o destaque do momento (ex.: Bicampeão Mundial). Textos em "boas_vindas" no config; arquivos em v2/img/fx/. */
(function(){
"use strict";
const css = `
.wv{position:absolute;inset:0;z-index:55;pointer-events:none;visibility:hidden;color:#fff;font-family:var(--f-display);overflow:hidden}
.wv.on{visibility:visible}
.wv .bg{position:absolute;inset:0;background:var(--fx,#5f00e6);clip-path:circle(0px at var(--ox) var(--oy));transition:clip-path 1.05s cubic-bezier(.7,0,.12,1)}
.wv.on .bg{clip-path:circle(150% at var(--ox) var(--oy))}
.wv.out .bg{clip-path:circle(0px at var(--ox) var(--oy));transition-duration:.75s;transition-delay:.2s}
.wv .ft{position:absolute;opacity:0;transform:scale(1.07);transform-origin:55% 45%;transition:opacity 1.1s ease .55s,transform 9s cubic-bezier(.2,.6,.3,1) .4s}
.wv.on .ft{opacity:1;transform:none}
.wv .sh{position:absolute;inset:0;opacity:0;transition:opacity 1s ease .7s}
.wv.on .sh{opacity:1}
.wv .grain{position:absolute;inset:0;opacity:.18;mix-blend-mode:overlay;background-size:200px 200px}
.wv .ct{position:absolute;opacity:0;transform:translateY(14px);transition:opacity .5s ease,transform .8s cubic-bezier(.16,1,.3,1)}
.wv.on .ct{opacity:1;transform:none;transition-delay:var(--dl,1s)}
.wv .mk{font-family:var(--f-mono);font-weight:700;text-transform:uppercase;letter-spacing:.22em;white-space:nowrap}
.wv .kk{display:flex;align-items:center;gap:.7em}
.wv .kk b{display:block;width:.6em;height:.6em;background:#ff003a;flex:none}
.wv .kk .sl{position:relative;display:block;overflow:hidden;height:1.25em;line-height:1.25em}
.wv .kk .w{display:block;animation:wvin .55s cubic-bezier(.16,1,.3,1) both}
@keyframes wvin{from{transform:translateY(105%)}to{transform:none}}
.wv .gw{position:absolute;font-weight:900;letter-spacing:-.06em;line-height:.78;white-space:nowrap}
.wv .gw .m{display:block;overflow:hidden;padding:0 .03em .02em 0}
.wv .gw .m span{display:block;transform:translateY(104%);transition:transform 1.05s cubic-bezier(.16,1,.3,1) 1.05s}
.wv.on .gw .m span{transform:none}
.wv .ln{position:absolute;height:2px;background:rgba(255,255,255,.55);transform-origin:left;transform:scaleX(0);transition:transform 1.1s cubic-bezier(.7,0,.15,1) 1.25s}
.wv.on .ln{transform:none}
.wv .em{position:absolute;opacity:0;transform:rotate(-20deg) scale(.8);transition:opacity .5s ease 1.3s,transform 1s cubic-bezier(.16,1,.3,1) 1.3s}
.wv.on .em{opacity:1;transform:none}
.wv.out .ct,.wv.out .gw,.wv.out .ln,.wv.out .em,.wv.out .ft,.wv.out .sh{opacity:0;transition:opacity .25s;transition-delay:0s}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const GRAIN = "url(\"data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.3 -.4"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>') + "\")";
const IDIOMAS = ["Bem-vindo ao", "Welcome to", "Bienvenido a", "Bienvenue chez", "Benvenuti da", "Willkommen bei", "Bem-vindo ao"];
const DIAS = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"], MESES = ["JAN","FEV","MAR","ABR","MAI","JUN","JUL","AGO","SET","OUT","NOV","DEZ"];
const pad = n => String(n).padStart(2, "0");

/* cfg = FX.cfg.boas_vindas; layout = "telao" | "testeira" */
FX.welcome = (host, cfg, W, H, layout, opts = {}) => new Promise(res => {
  cfg = cfg || {};
  const tt = layout === "testeira", base = FX.url("v2/img/fx/");
  const idiomas = (cfg.idiomas && cfg.idiomas.length ? cfg.idiomas : IDIOMAS).slice();
  const marca = FX.esc(cfg.marca || "FXW7M"), rod = FX.esc(cfg.rodape || "Office Lapa · São Paulo");
  const now = FX.now(), quando = `${DIAS[now.getDay()]} ${pad(now.getDate())} ${MESES[now.getMonth()]} · ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const kick = `<b></b><span class="sl"><span class="w">${FX.esc(idiomas[0])}</span></span>`;
  const el = document.createElement("div"); el.className = "wv";
  el.style.setProperty("--ox", tt ? (W - 225) + "px" : (W - 150) + "px");
  el.style.setProperty("--oy", tt ? "104px" : "84px");
  let html = `<div class="bg">`;
  if (!tt) {
    html += `
      <img class="ft" src="${base}bv-foto-telao.jpg" alt="" style="left:0;top:0;width:1920px;height:1080px">
      <div class="sh" style="background:linear-gradient(90deg,rgba(14,2,44,.72),rgba(14,2,44,.15) 46%,rgba(14,2,44,0) 70%),linear-gradient(0deg,rgba(14,2,44,.85),rgba(14,2,44,0) 42%)"></div>
      <div class="gw" style="left:70px;bottom:46px;font-size:390px"><div class="m"><span>${marca}</span></div></div>
      <div class="grain" style="background-image:${GRAIN}"></div>
    </div>
      <div class="ct mk" style="left:96px;top:78px;font-size:18px;--dl:1s">Fluxo W7M · ${rod}</div>
      <div class="ct mk" style="right:220px;top:78px;font-size:18px;--dl:1.1s">${quando}</div>
      <img class="em" src="${base}escudo-fluxo-vazado.png" alt="" style="right:96px;top:46px;height:96px">
      <div class="ct mk kk" style="left:100px;top:556px;font-size:42px;--dl:.95s">${kick}</div>`;
  } else {
    /* testeira: tudo centralizado, escudos vazados nas duas pontas ligados ao centro por fios */
    html += `
      <div class="grain" style="background-image:${GRAIN}"></div>
    </div>
      <img class="em" src="${base}escudo-fluxo-vazado.png" alt="" style="left:64px;top:40px;height:128px">
      <img class="em" src="${base}escudo-fluxo-vazado.png" alt="" style="right:64px;top:40px;height:128px">
      <div class="ln" style="top:103px;left:236px"></div>
      <div class="ln" style="top:103px;right:236px;transform-origin:right"></div>
      <div style="position:absolute;left:0;right:0;top:24px;display:flex;flex-direction:column;align-items:center;gap:12px">
        <div class="ct mk kk" style="position:relative;font-size:22px;--dl:.95s">${kick}</div>
        <div class="gw" style="position:relative;font-size:140px"><div class="m"><span>${marca}</span></div></div>
      </div>`;
  }
  el.innerHTML = html;
  host.appendChild(el);
  if (tt) {   /* os fios vão do escudo até perto da marca */
    const g = el.querySelector(".gw"), w = g.getBoundingClientRect().width / (host.getBoundingClientRect().width / W || 1);
    el.querySelectorAll(".ln").forEach(l => l.style.width = Math.max(0, (W - w) / 2 - 236 - 56) + "px");
  }
  const slot = el.querySelector(".kk .sl");
  let k = 0;
  const flip = setInterval(() => {
    k++; if (k >= idiomas.length) { clearInterval(flip); return }
    slot.innerHTML = `<span class="w">${FX.esc(idiomas[k])}</span>`;
  }, cfg.troca_ms || 950);
  Promise.all([...el.querySelectorAll("img")].map(i => i.decode().catch(() => null))).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("on")));
    const dur = (cfg.duracao_seg || 9) * 1000;
    /* com "manter", não sai sozinha: fica na tela até a próxima vinheta cobrir tudo, e só então é removida (sem buraco entre as duas) */
    if (opts.manter) { setTimeout(() => res(() => { clearInterval(flip); el.remove() }), dur); return }
    setTimeout(() => { el.classList.add("out"); if (opts.aoSair) opts.aoSair() }, dur - 700);
    setTimeout(() => { clearInterval(flip); el.remove(); res() }, dur + 300);
  });
});
})();
