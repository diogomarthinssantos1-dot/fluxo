/* Vinheta curta de lançamento (ex.: Pink Lotus) que corta a sequência de infos.
   Telão: foto do grupo à esquerda com corte diagonal, selo centralizado no corte, chamada tipográfica
   e assinatura em formato de collab (Fluxo × ASICS × Banco do Brasil), como a capa do X.
   Testeira: tira de fotos, selo, chamada e a mesma assinatura.
   A "assinatura" do config pode ser dividida com "|": "Já disponível|gratuitamente|no FC27"
   (1ª parte vira o sobretítulo em caixa alta, 2ª o itálico grande, 3ª a linha do FC27).
   Arquivos em v2/img/<pasta>/; textos e fotos no destaque do config.json. */
(function(){
"use strict";
const css = `
.sting{position:absolute;inset:0;z-index:58;pointer-events:none;visibility:hidden;--cream:#f3f0e5;color:var(--cream);font-family:"Cormorant Garamond",Georgia,serif;font-variant-numeric:lining-nums}
.sting.on{visibility:visible}
.sting .sl{position:absolute;left:0;right:0;overflow:hidden;background-color:#ff3877;transform:translateX(var(--from));transition:transform .42s cubic-bezier(.7,0,.2,1)}
.sting.on .sl{transform:none}
.sting.out .sl{transform:translateX(var(--to));transition-duration:.38s}

/* fotos */
.sting .ph{position:absolute;top:0;bottom:0;left:0;display:flex;gap:var(--gap)}
.sting .ph .f{position:relative;height:100%;overflow:hidden;flex:none}
.sting .ph .f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:translateY(102%) scale(1.08);transition:transform .9s cubic-bezier(.16,1,.3,1)}
.sting.on .ph .f img{transform:translateY(0) scale(1);transition:transform .9s cubic-bezier(.16,1,.3,1) var(--dl),scale 0s}
.sting .split{position:absolute;inset:0;clip-path:polygon(0 0,0 0,0 100%,0 100%);transition:clip-path 1s cubic-bezier(.7,0,.15,1) .3s;overflow:hidden}
.sting.on .split{clip-path:polygon(0 0,var(--ct) 0,var(--cb) 100%,0 100%)}
.sting .split img{position:absolute;left:0;top:0;height:100%;width:var(--pw);object-fit:cover;transform:scale(1.1);transform-origin:30% 40%}
.sting.on .split img{transform:scale(1);transition:transform 9s cubic-bezier(.2,.6,.3,1) .3s}

/* selo */
.sting .seal{display:block;opacity:0;filter:blur(12px);transform:scale(1.14);transition:opacity .5s ease .85s,filter .8s cubic-bezier(.16,1,.3,1) .85s,transform 1s cubic-bezier(.16,1,.3,1) .85s}
.sting.on .seal{opacity:1;filter:none;transform:none}

/* tipografia */
.sting .m{display:block;overflow:hidden;padding:0 .06em .04em}
.sting .m>span{display:block;transform:translateY(105%);transition:transform .9s cubic-bezier(.16,1,.3,1) var(--dl,1.1s)}
.sting.on .m>span{transform:none}
.sting .tk{font-weight:600;text-transform:uppercase;letter-spacing:.36em;white-space:nowrap;display:flex;align-items:center;justify-content:flex-end;gap:22px}
.sting .tk::before{content:"";display:block;width:84px;height:1.5px;background:currentColor}
.sting .it{font-style:italic;font-weight:500;line-height:.98;letter-spacing:-.01em;white-space:nowrap}
.sting .m>span.fcl{display:flex;align-items:baseline;justify-content:flex-end;gap:.16em;white-space:nowrap}
.sting .fcl .cn{font-style:italic;font-weight:500}
.sting .fcl .fc{font-weight:600;letter-spacing:-.015em;line-height:.86}
.sting .sc{font-weight:600;text-transform:uppercase;letter-spacing:.34em;white-space:nowrap;opacity:0;transition:opacity .6s ease 1.5s}
.sting .ct{font-weight:600;text-transform:uppercase;letter-spacing:.3em;white-space:nowrap;display:flex;align-items:center;gap:.9em;opacity:0;transition:opacity .6s ease 1.6s}
.sting .ct .ar{display:block;width:4.2em;height:1px;background:currentColor;position:relative}
.sting .ct .ar::after{content:"";position:absolute;right:0;top:-4px;border:4.5px solid transparent;border-left:8px solid currentColor;border-right:0}
.sting.on .sc,.sting.on .ct{opacity:1}

/* assinatura em formato collab: escudo do Fluxo × ASICS × BB */
.sting .lk{display:flex;align-items:center;opacity:0;transform:translateY(12px);transition:opacity .6s ease 1.75s,transform .8s cubic-bezier(.16,1,.3,1) 1.75s}
.sting.on .lk{opacity:1;transform:none}
.sting .lk img{display:block}
.sting .lk .x{font-style:italic;font-weight:500;line-height:1;opacity:.92;transform:translateY(-.06em)}
.sting .rl{position:absolute;height:1.5px;background:var(--cream);transform-origin:left;transform:scaleX(0);transition:transform 1.1s cubic-bezier(.7,0,.15,1) 1.45s}
.sting.on .rl{transform:none}

.sting.out .seal,.sting.out .m,.sting.out .sc,.sting.out .lk,.sting.out .ph,.sting.out .ct,.sting.out .split,.sting.out .rl,.sting.out .tx{opacity:0;transition:opacity .22s}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* escudo é a referência; ASICS e BB redimensionados para pesarem igual a ele */
const lockup = (base, h, gap, xs) => `<div class="lk" style="gap:${gap}px">
  <img src="${base}simbolo-fluxo.png" style="height:${h}px" alt="Fluxo W7M"><span class="x" style="font-size:${xs}px">×</span>
  <img src="${base}simbolo-asics.png" style="height:${Math.round(h*.74)}px" alt="ASICS"><span class="x" style="font-size:${xs}px">×</span>
  <img src="${base}simbolo-bb.png" style="height:${Math.round(h*.78)}px" alt="Banco do Brasil"></div>`;

/* linhas de canto, como na capa do X: "Segue o [Fluxo]", "Segue → [FX26]" */
const corner = t => FX.esc(t).split("→").join('<i class="ar"></i>');

/* separa a chamada: sobretítulo | itálico grande | conector + FC27 */
function parse(s){
  const parts = String(s || "Em breve no FC27").split("|").map(x => x.trim()).filter(Boolean);
  let kick = "", main = parts[0], tail = "";
  if (parts.length >= 3) [kick, main, tail] = parts;
  else if (parts.length === 2) [kick, main] = parts;
  if (!tail) { const m = main.match(/^(.*?)\s+((?:no|na|em)\s+)?(FC\s?\d+)$/i); if (m) { main = m[1]; tail = (m[2] || "") + m[3] } }
  const t = tail.match(/^(.*?)\s*(FC\s?\d+)$/i);
  return { kick, main, conn: t ? t[1].trim() : tail, hero: t ? t[2] : "", full: parts.join(" ") };
}
const span = (txt, dl, cls, style) => `<div class="m ${cls || ""}" style="${style || ""}"><span style="--dl:${dl}s">${txt}</span></div>`;

/* arte pronta (JPG/PNG no tamanho da tela): entra em fatias, como a vinheta, fica no ar e sai pelo lado oposto.
   No config: {"tipo":"arte","imagens":{"telao":"v2/img/destaques/x-telao.jpg","testeira":"v2/img/destaques/x-testeira.jpg"}} */
FX.arte = (host, d, W, H, layout, opts = {}) => new Promise(res => {
  const src = (d.imagens || {})[layout === "testeira" ? "testeira" : "telao"];
  if (!src) return res();
  const url = FX.url(src), n = layout === "testeira" ? 3 : 6, h = Math.ceil(H / n);
  const el = document.createElement("div"); el.className = "sting";
  let html = "";
  for (let i = 0; i < n; i++) {
    const from = i % 2 ? "105%" : "-105%", to = i % 2 ? "-105%" : "105%";
    html += `<div class="sl" style="top:${i*h}px;height:${h}px;background-color:#0e0d10;background-image:url(${url});background-size:${W}px ${H}px;background-position:0 ${-i*h}px;--from:${from};--to:${to};transition-delay:${i*55}ms"></div>`;
  }
  el.innerHTML = html; host.appendChild(el);
  const im = new Image(); im.src = url;
  im.decode().catch(() => null).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add("on"); if (opts.aoCobrir) setTimeout(opts.aoCobrir, 1100) }));
    const dur = (d.duracao_seg || 10) * 1000;
    /* com "manter", fica na tela até a próxima vinheta cobrir tudo (sem buraco entre elas) */
    if (opts.manter) { setTimeout(() => res(() => el.remove()), dur); return }
    setTimeout(() => { el.classList.add("out"); if (opts.aoSair) opts.aoSair() }, dur - 450);
    setTimeout(() => { el.remove(); res() }, dur + 250);
  });
});

/* d = destaque do config; W,H = tamanho do palco; layout = "telao" | "testeira" */
FX.sting = (host, d, W, H, layout, opts = {}) => d.tipo === "arte" ? FX.arte(host, d, W, H, layout, opts) : new Promise(res => {
  const base = FX.url(d.pasta || "v2/img/pink-lotus/");
  const tt = layout === "testeira";
  const bg = base + (tt ? "pattern-testeira.jpg" : "pattern-1920.jpg");
  const n = tt ? 3 : 6, h = Math.ceil(H / n);
  const el = document.createElement("div"); el.className = "sting";
  let html = "";
  for (let i = 0; i < n; i++) {
    const from = i % 2 ? "105%" : "-105%", to = i % 2 ? "-105%" : "105%";
    html += `<div class="sl" style="top:${i*h}px;height:${h}px;background-image:url(${bg});background-size:${W}px ${H}px;background-position:0 ${-i*h}px;--from:${from};--to:${to};transition-delay:${i*45}ms"></div>`;
  }
  const fotos = (d.fotos && d.fotos[tt ? "testeira" : "telao"]) || [];
  const c = parse(d.assinatura), esc = FX.esc, sc = esc(d.linha || "");
  if (tt) {
    const ws = fotos.map(f => f.w || 200), total = ws.reduce((a,b) => a+b, 0) + 6*(ws.length-1);
    const rest = esc([c.main, c.conn, c.hero].filter(Boolean).join(" "));
    html += `<div class="ph" style="--gap:6px;width:${total + 40}px;clip-path:polygon(0 0,100% 0,calc(100% - 40px) 100%,0 100%)">${fotos.map((f,i) => `<div class="f" style="width:${(f.w||200) + (i===fotos.length-1?40:0)}px;--dl:${.32+i*.1}s"><img src="${FX.url(f.src)}" alt="" style="object-position:${f.pos||"50% 50%"}"></div>`).join("")}</div>
      <div style="position:absolute;left:${total + 80}px;right:44px;top:0;bottom:0;display:flex;align-items:center;gap:44px">
        <img class="seal" style="height:182px;flex:none" src="${base}selo-lotus.png" alt="Pink Lotus">
        <div class="tx" style="flex:1;min-width:0;display:flex;flex-direction:column;gap:12px">
          ${c.kick ? span(esc(c.kick), 1.05, "tk", "font-size:15px;justify-content:flex-start") : ""}
          ${span(rest, 1.15, "it fit", "font-size:64px")}
          <div class="sc" style="font-size:14px">${sc}</div>
        </div>
        ${lockup(base, 96, 18, 40)}
      </div>`;
  } else {
    /* geometria: corte diagonal da foto e selo centralizado sobre ele */
    const f = fotos[0] || {}, ct = d.corte_topo || 1150, cb = d.corte_base || 890;
    const sh = d.selo_altura || 440, sy = d.selo_y || 330, sw = Math.round(sh * 568 / 720);
    const cutAt = y => ct - (ct - cb) * y / H, sx = Math.round(cutAt(sy) - sw / 2);
    const R = 92, ry = 905, rx = Math.round(cutAt(ry));
    html += `<div class="split" style="--ct:${ct}px;--cb:${cb}px;--pw:${ct}px"><img src="${FX.url(f.src || "")}" alt="" style="object-position:${f.pos || "50% 0%"}"></div>
      <img class="seal" style="position:absolute;height:${sh}px;left:${sx}px;top:${sy - sh / 2}px" src="${base}selo-lotus-cheio.png" alt="Pink Lotus">
      ${d.canto_topo ? `<div class="ct" style="position:absolute;right:${R}px;top:118px;font-size:19px">${corner(d.canto_topo)}</div>` : ""}
      <div style="position:absolute;right:${R}px;top:412px;display:flex;flex-direction:column;align-items:flex-end;text-align:right">
        ${c.kick ? span(esc(c.kick), 1.05, "tk", "font-size:26px;margin-bottom:16px") : ""}
        ${span(esc(c.main), 1.15, "it", "font-size:94px")}
        ${c.hero ? `<div class="m" style="margin-top:-6px"><span class="fcl" style="--dl:1.28s">${c.conn ? `<i class="cn" style="font-size:84px">${esc(c.conn)}</i>` : ""}<b class="fc" style="font-size:212px">${esc(c.hero)}</b></span></div>` : ""}
      </div>
      <div style="position:absolute;right:${R}px;bottom:${H - ry + 26}px">${lockup(base, 104, 24, 80)}</div>
      <div class="rl" style="left:${rx}px;right:${R}px;top:${ry}px"></div>
      <div class="sc" style="position:absolute;left:${rx + 34}px;top:${ry + 26}px;font-size:16px">${sc}</div>
      ${d.canto_base ? `<div class="ct" style="position:absolute;right:${R}px;top:${ry + 22}px;font-size:16px">${corner(d.canto_base)}</div>` : ""}`;
  }
  el.innerHTML = html;
  host.appendChild(el);
  /* testeira: encolhe a chamada até caber numa linha */
  el.querySelectorAll(".fit").forEach(m => { let fs = parseFloat(m.style.fontSize); while (m.scrollWidth > m.clientWidth + 1 && fs > 36) { fs -= 2; m.style.fontSize = fs + "px" } });
  const pre = new Image(); pre.src = bg;
  Promise.all([...el.querySelectorAll("img")].map(i => i.decode().catch(() => null)).concat(pre.decode().catch(() => null))).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add("on"); if (opts.aoCobrir) setTimeout(opts.aoCobrir, 1100) }));
    const dur = (d.duracao_seg || 8) * 1000;
    /* com "manter", fica na tela até a próxima vinheta cobrir tudo (sem buraco entre elas) */
    if (opts.manter) { setTimeout(() => res(() => el.remove()), dur); return }
    setTimeout(() => { el.classList.add("out"); if (opts.aoSair) opts.aoSair() }, dur - 450);
    setTimeout(() => { el.remove(); res() }, dur + 250);
  });
});
})();
