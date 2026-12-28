// The layered system: hero stack, scroll story and the hero's background grid.
import { el, Q, hues as seg, isometric, tick, motion, still, narrow } from './core.js';

const names = ['Interface', 'Services', 'Platform', 'Network', 'Metal'];
const { pt: iso, str: P, quad, slab, line } = isometric(300, 0, 25);
const bx = (g, x, y, w, d, h, r = 0.42) => slab(g, x, y, w, d, h, '#465262', 'url(#sd)', '#66748a', r);
const draw = [
 (g,o)=>{quad(g,.8,.8,8.4,8.4,'#eaeef3','#fff',0,.8);[0,1,2].forEach(i=>quad(g,1.4+i*.6,1.35,.36,.36,'#8d9bad','none',0,.18));o.img=quad(g,1.5,2.5,3.5,4,'#bfcad7','none',0,.5);[2.7,3.5,4.3].forEach((y,i)=>quad(g,5.6,y,[2.9,2.4,2.7][i],.42,'#a4b0bf','none',0,.2));o.btn=quad(g,5.6,5.4,1.9,1,'#2a313b','none',0,.5);o.cards=[1.5,4.05,6.6].map(x=>quad(g,x,7.1,2.1,1.5,'#d3dbe4','none',0,.4))},
 (g,o)=>{line(g,[[2.4,2.4],[7.4,2.4],[7.4,7.4],[2.4,7.4],[2.4,2.4]]);line(g,[[2.4,5],[7.4,5]]);o.svc=[[1.6,1.6],[6.6,1.6],[4.1,4.1],[1.6,6.6],[6.6,6.6]].map(([x,y])=>bx(g,x,y,1.8,1.8,.75,.5))},
 (g,o)=>{o.led=[];[0,1,2].forEach(i=>[0,1].forEach(j=>{const x=1.1+i*2.7,y=1.3+j*4;bx(g,x,y,2.2,3.2,1.05,.5);[.7,1.4].forEach(k=>line(g,[[x+.45,y+k,1.05],[x+1.75,y+k,1.05]],'#7f8ea1',1.6));const e=quad(g,x+.5,y+2.2,.45,.45,seg[(i+j*3)%5],'none',1.05,.22);e.setAttribute('class','blink');e.style.animationDelay=-(i*.7+j*1.1)+'s'}))},
 g=>{seg.forEach((c,i)=>{const y=1.5+i*1.75,a=[[3.9,5],[5,y],[9,y]];line(g,a,c,2.2).style.opacity=.55;line(g,a,c,4,'flow').style.animationDelay=-i*.4+'s';[6.6,8.3].forEach(x=>slab(g,x-.36,y-.36,.72,.72,.3,c,'#323b46','none',.24))});line(g,[[.6,5],[2.4,5]],'#8d9bad',2.4);bx(g,2.2,3.9,2.2,2.2,.65,.6)},
 (g,o)=>{for(let i=0;i<8;i++){const p=2.4+i*.74;[[[p,.8],[p,2]],[[p,8],[p,9.2]],[[.8,p],[2,p]],[[8,p],[9.2,p]]].forEach(a=>line(g,a,'#8d9bad',2))}slab(g,2,2,6,6,.45,'#333d4a','#2a323c','#8d9bad',.8);o.cells=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)o.cells.push(quad(g,2.55+i*.84,2.55+j*.84,.66,.66,'#46525f','none',.45,.24))}];

const path=[[[6.5,5.9],[6.5,4.95],[4.95,4.95]],[[4.95,4.95],[7.45,4.95],[7.45,2.4],[8.9,2.4]],[[8.9,2.4],[8.9,4.9],[3.5,4.9]],[[3.5,4.9],[5,6.75],[9,6.75]],[[9,6.75],[5,6.75],[5,5]]];
function stack(svg){const o={gap:0,act:-1,off:[0,0,0,0,0],op:[1,1,1,1,1],fl:0,tilt:0},pl=[];
 svg.innerHTML='<defs><linearGradient id="sd"><stop offset=".4" stop-color="#323b46"/><stop offset=".6" stop-color="#3a4451"/></linearGradient></defs>';const root=el(svg,'g');
 for(let i=4;i>=0;i--){const dg=el(root,'g'),g=el(root,'g');pl[i]={g,dg};slab(g,0,0,10,10,.38,'#2a313b','#333c48','#5b6776',1.1,-.38);draw[i](g,o);
  const pp=P(path[i].map(p=>iso(...p,i==4?.45:.08))),lk=(p,c)=>el(p,'polyline',{points:pp,fill:'none',stroke:c,'stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'});pl[i].p=[lk(g,Q),lk(g,'#fff1dc')];
  if(i<4)pl[i].d=[Q,'#fff1dc'].map(c=>el(dg,'line',{stroke:c,'stroke-width':5,'stroke-linecap':'round'}));
  pl[i].l=el(root,'g',{class:'lab'});el(pl[i].l,'line',{x1:512,x2:548,y1:125,y2:125,stroke:'#7a889a','stroke-width':2,'stroke-linecap':'round'});el(pl[i].l,'text',{x:560,y:131,style:'font:600 19px Red Hat Display;fill:#eaeef3'},names[i]);pl[i].len=pl[i].p[0].getTotalLength()}
 let L=[];const trail=(n,l,a,b)=>{n.style.opacity=b>a+.5?1:0;n.setAttribute('stroke-dasharray',`0 ${a} ${Math.max(0,b-a)} ${l+99}`)};
 o.layout=()=>{const G=14+o.gap*82,top=58+(1-o.gap)*180;L=[];let tot=0;pl.forEach((q,i)=>{const y=top+i*(G+o.tilt)+o.off[i]+Math.sin(o.fl*1.1-i*.75)*4*o.gap;q.y=y;const tr=`translate(0 ${y.toFixed(2)})`;q.g.setAttribute('transform',tr);q.l.setAttribute('transform',tr);q.l.style.opacity=o.gap<.6?0:o.act<0||o.act==i?1:.35;q.g.style.opacity=o.op[i];if(i){const[a,b]=iso(...path[i][0]);pl[i-1].d.forEach(d=>{d.setAttribute('x1',a);d.setAttribute('x2',a);d.setAttribute('y1',pl[i-1].y+b);d.setAttribute('y2',y+b)});const l=y-pl[i-1].y;L.push([pl[i-1].d,l,tot]);tot+=l}L.push([q.p,q.len,tot]);tot+=q.len});o.tot=tot};
 o.req=(k,h,rev)=>{const T=90,a=rev?h:h-T,b=rev?h+T:h;L.forEach(([n,l,s])=>trail(n[k],l,Math.max(0,a-s),Math.min(l,Math.max(0,b-s))));if(o.svc&&!k){const t=(h-L[2][2])/L[2][1];o.svc[2].setAttribute('fill',t>0&&t<.35?'#8a7450':'#465262');o.svc[1].setAttribute('fill',t>.55&&t<1.1?'#8a7450':'#465262');o.btn.setAttribute('fill',h>0&&h<110?Q:'#2a313b')}};
 o.lit=n=>o.cells.forEach((c,i)=>c.setAttribute('fill',((i*7)%36)<n?Q:'#46525f'));o.layout();o.req(0,-300);o.req(1,-300);return o}

const ease = x => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 4));

export function hero(svg, canvas) {
  const A = stack(svg), D = 3.4, HO = 1;
  let t0 = 0, my = 0, tgt = 0;
  addEventListener('pointermove', e => { my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const one = (k, t, main) => {
    if (t < 0) return A.req(k, -300);
    const c = t % (2 * D + HO + 0.6);
    if (c < D) { A.req(k, c / D * (A.tot + 20)); if (main) A.lit(0); } else if (c < D + HO) { A.req(k, -300); if (main) A.lit(Math.round(36 * Math.min(1, (c - D) / 0.6))); } else { const r = (c - D - HO) / D; if (main) A.lit(Math.max(0, 36 - Math.round(r * 140))); A.req(k, A.tot - r * (A.tot + 100), 1); }
  };
  if (!motion.run) { A.gap = 1; A.layout(); A.req(0, A.tot * 0.5); }
  const grid = background(canvas);
  tick(svg, dt => {
    t0 += dt;
    if (A.gap < 1) A.gap = ease((t0 - 0.35) / 1.5);
    tgt += (my * -9 - tgt) * 0.06; A.tilt = tgt * A.gap; A.fl = t0; A.layout();
    one(0, t0 - 1.9, 1); one(1, t0 - 5.4);
    A.cards.forEach((c, i) => c.setAttribute('fill', Math.sin(t0 * 1.6 - i * 0.9) > 0.55 ? '#aebccb' : '#d3dbe4'));
    grid(dt);
  });
}

export function story(svg, steps) {
  const B = stack(svg);
  let k = 0, f = 0, s = 0, t = 0;
  B.gap = 1;
  const where = () => {
    const m = innerHeight * (narrow() ? 0.72 : 0.55); k = 0; f = 0;
    steps.forEach((n, i) => { const r = n.getBoundingClientRect(); if (r.top < m) { k = i; f = Math.min(1, (m - r.top) / r.height); } });
  };
  addEventListener('scroll', where, { passive: true }); where();
  tick(svg, dt => {
    const e = motion.run ? 0.12 : 1;
    t += dt; B.act = k; B.fl = t;
    B.off = B.off.map((v, i) => v + ((i < k ? -34 : i > k ? 24 : 0) - v) * e);
    B.op = B.op.map((v, i) => v + ((i === k ? 1 : i < k ? 0.09 : 0.34) - v) * e);
    B.layout(); s += ((k + f) / 5 - s) * e; B.req(0, s * (B.tot + 60)); B.lit(k === 4 ? Math.round(f * 52) : 0);
  }, true);
}

function background(cv) {
  const cx = cv.getContext('2d'), S0 = 74, pk = Array.from({ length: 16 }, (_, i) => ({ d: i % 2 ? 1 : -1, l: (i * 5) % 19 - 6, u: Math.random(), s: 0.05 + Math.random() * 0.05 }));
  let W, H, base;
  const draw = dt => {
    if (narrow() && !dt) { /* phones get the still grid only */ }
    cx.clearRect(0, 0, W, H); cx.drawImage(base, 0, 0, W, H);
    if (narrow()) return;
    cx.lineWidth = 2.5; cx.lineCap = 'round'; cx.strokeStyle = '#ffb65c80';
    pk.forEach(p => { p.u = (p.u + dt * p.s) % 1; const x = p.u * W, y = (p.d > 0 ? p.l : p.l + 10) * S0 + p.d * x * 0.577; if (x < W * 0.46) return; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 38, y + p.d * 38 * 0.577); cx.stroke(); });
  };
  const size = () => {
    const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio);
    W = r.width; H = r.height; if (!W) return; cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0);
    base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
    const b = base.getContext('2d'); b.scale(q, q); b.strokeStyle = '#8d9bad1c'; b.beginPath();
    for (let i = -12; i < 34; i++) { const c = i * S0; b.moveTo(0, c); b.lineTo(W, c + W * 0.577); b.moveTo(0, c); b.lineTo(W, c - W * 0.577); }
    b.stroke(); draw(0);
  };
  size(); addEventListener('resize', size);
  return narrow() ? () => {} : draw;
}
