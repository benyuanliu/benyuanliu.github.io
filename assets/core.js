/* ============ EDIT HERE ============ */
const CONFIG = {
  name:    "Benyuan Liu",
  email:   "bliu398@gatech.edu",
  scholar: "https://scholar.google.com/citations?user=XXXX",   // ← paste your Scholar profile link
  github:  "https://github.com/benyuanliu",
  cv:      "",                                                  // e.g. "assets/cv.pdf" once uploaded
  photo:   "assets/avatar.svg"                                  // home-page avatar
};
/* =================================== */

{
const page = document.body.dataset.page;
const pages = [["index.html","home","home"],["research.html","research","research"],["publications.html","papers","papers"],["journal.html","journal","journal ✎"],["astro.html","astro","astro ✦"],["about.html","about","about ☸"]];

// nav
const nav = document.createElement('nav');
nav.className = 'nav';
nav.innerHTML = `<a class="logo" href="index.html">B.LIU://NEURO</a><ul>${
  pages.map(([h,k,l]) => `<li><a href="${h}" class="${k==='astro'||k==='about'?k+' ':''}${k===page?'on':''}">${l}</a></li>`).join('')}</ul>`;
document.body.prepend(nav);

// footer
const ft = document.createElement('footer');
ft.innerHTML = `<div class="inner">
  <span>© ${new Date().getFullYear()} ${CONFIG.name} · Georgia Tech</span>
  <span class="links" style="margin:0">
    <a href="mailto:${CONFIG.email}">${CONFIG.email}</a>
    <a href="${CONFIG.scholar}" target="_blank" rel="noopener">Scholar</a>
    <a href="${CONFIG.github}" target="_blank" rel="noopener">GitHub</a>
    <a href="https://arxiv.org/abs/2612.23510" target="_blank" rel="noopener">arXiv</a>
  </span>
  <span>built with <b>♥</b> and a branching process at σ ≈ 1</span></div>`;
document.body.append(ft);

// fill any [data-cfg] links
document.querySelectorAll('[data-cfg]').forEach(el => {
  const k = el.dataset.cfg, v = CONFIG[k];
  if (k === 'email'){ el.href = 'mailto:' + v; el.textContent = v; }
  else if (v) el.href = v;
});

// reveal on scroll
const revealObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.bar i').forEach(b => b.style.width = b.dataset.w + '%');
}), {threshold:.1});
document.querySelectorAll('.reveal').forEach(s => revealObs.observe(s));

window.REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
window.CONFIG = CONFIG;

// neural branching-network background
const cv = document.getElementById('bg');
if (cv && cv.dataset.bg === 'neural'){
  const cx = cv.getContext('2d');
  let W, H, nodes = [], sigma = 1.0, aval = 0, t = 0;
  const K = 4, HUES = ['0,246,255','255,0,229','250,255,0','138,43,255'];
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  function build(){
    const d = devicePixelRatio;
    W = cv.width = innerWidth*d; H = cv.height = innerHeight*d;
    cv.style.width = innerWidth+'px'; cv.style.height = innerHeight+'px';
    const n = Math.min(280, Math.floor(innerWidth*innerHeight/6000));
    nodes = Array.from({length:n}, () => ({x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.18, vy:(Math.random()-.5)*.18, a:0, nx:0, g:0, h:0, nb:[]}));
    nodes.forEach(p => { p.nb = nodes.map((q,k)=>[k,(p.x-q.x)**2+(p.y-q.y)**2]).sort((a,b)=>a[1]-b[1]).slice(1,K+1).map(z=>z[0]); });
  }
  build(); addEventListener('resize', build);
  let hue = 0;
  const seed = i => { hue = (hue+1)%HUES.length; nodes[i].a = 1; nodes[i].g = 1; nodes[i].h = hue; };
  addEventListener('click', e => {
    if (e.target.closest('a,button,input,.panel')) return;
    const x = e.clientX*devicePixelRatio, y = e.clientY*devicePixelRatio;
    let b = 0, bd = 1e18; nodes.forEach((p,i)=>{ const dd=(p.x-x)**2+(p.y-y)**2; if(dd<bd){bd=dd;b=i;} });
    seed(b); aval = 0;
  });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === ']') sigma = Math.min(1.3, sigma+.05);
    if (e.key === '[') sigma = Math.max(.5, sigma-.05);
    set('sigma', sigma.toFixed(2));
  });
  function step(){
    if (t++ % 5) return;
    let act = 0;
    nodes.forEach(p => p.nx = 0);
    nodes.forEach(p => { if (p.a) p.nb.forEach(k => { if (Math.random() < sigma/K){ nodes[k].nx = 1; nodes[k].h = p.h; } }); });
    nodes.forEach(p => { p.a = p.nx; if (p.a){ p.g = 1; act++; } });
    aval += act;
    if (!act){ if (aval){ set('aval', aval); } aval = 0; if (Math.random() < .3) seed(Math.floor(Math.random()*nodes.length)); }
    set('act', act);
    if (act > nodes.length*.5) nodes.forEach(p => p.a = 0);
  }
  function draw(){
    const d = devicePixelRatio; cx.clearRect(0,0,W,H);
    nodes.forEach(p => {
      p.x += p.vx; p.y += p.vy; if (p.x<0||p.x>W) p.vx*=-1; if (p.y<0||p.y>H) p.vy*=-1;
      p.nb.forEach(k => {
        const q = nodes[k], g = Math.max(p.g, q.g), c = HUES[p.g>=q.g?p.h:q.h];
        cx.strokeStyle = g > .05 ? `rgba(${c},${.2+.75*g})` : 'rgba(0,246,255,.08)';
        cx.lineWidth = (g > .05 ? 1.6 : .6)*d;
        cx.beginPath(); cx.moveTo(p.x,p.y); cx.lineTo(q.x,q.y); cx.stroke();
      });
    });
    nodes.forEach(p => {
      const c = HUES[p.h];
      if (p.g > .05){ cx.shadowBlur = 22*d; cx.shadowColor = `rgb(${c})`; cx.fillStyle = `rgba(${c},${.55+.45*p.g})`; }
      else cx.fillStyle = 'rgba(139,147,201,.55)';
      cx.beginPath(); cx.arc(p.x,p.y,(1.6+p.g*4.5)*d,0,7); cx.fill(); cx.shadowBlur = 0;
      p.g *= .93;
    });
  }
  (function loop(){ step(); draw(); if (!REDUCE) requestAnimationFrame(loop); })();
}
}
