(()=>{'use strict';
/* 1. PRATOS DA CENA. Nome, descrição e preço são lidos do cardápio da própria página: nunca discordam dele.
   soltas: enfeites em volta do prato, feitos no GPT. Ficam sempre atrás da panela e longe dela (ver FOTOS.md).
   A solta-pimenta só entra se o dono confirmar que o peixe leva pimenta-biquinho. */
const PRATOS=[
 {id:'carne-de-sol-com-macaxeira-cremosa-petisco',palavra:'Carne de sol',foto:'prato-carne',cor:'#23422c',soltas:['solta-salsa','solta-ovo']},
 {id:'peixe-a-delicia-para-dois',serve:'Para duas pessoas',palavra:'Peixe',foto:'prato-peixe',cor:'#8a3d0c',soltas:['solta-salsa']},
 {id:'picanha-trinchada-petisco',palavra:'Picanha',foto:'prato-picanha',cor:'#43210f',soltas:['solta-salsa','solta-batata']},
 {id:'file-a-parmegiana-individual',serve:'Individual',palavra:'Parmegiana',foto:'prato-parmegiana',cor:'#8f1f14',soltas:['solta-tomate']}];
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],raiz=document.documentElement;
const calmo=matchMedia('(prefers-reduced-motion:reduce)'),trilha=$('.trilha'),cena=$('.cena'),prato=$('.prato'),mesaP=$('.mesa-p'),cv=$('.nevoa'),pal=$('.palavra span'),n=PRATOS.length;
for(const p of PRATOS){const e=$(`#lista .preco[data-id="${p.id}"]`),li=e.closest('.item');p.nome=$('h5',li).textContent;p.texto=[p.serve,$('p',li)?.textContent].filter(Boolean).join('. ');p.preco=e.textContent}
const ctl=NB.controle(PRATOS[0].id);$('#p-q').replaceWith(ctl);NB.atualiza(ctl);

/* 2. NEBLINA: grade pequena de densidade, ampliada pelo navegador. Para sozinha pouco depois do último gesto. */
const N=128,ruido=(()=>{const o=new Float32Array(N*N);let amp=.5,soma=0;for(let p=4;p<=32;p*=2){const g=Float32Array.from({length:p*p},Math.random),s=N/p;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const gx=x/s|0,gy=y/s|0;let fx=x/s-gx,fy=y/s-gy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const a=g[gy*p+gx],b=g[gy*p+(gx+1)%p],c=g[(gy+1)%p*p+gx],d=g[(gy+1)%p*p+(gx+1)%p];o[y*N+x]+=amp*(a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy)}soma+=amp;amp*=.55}for(let i=0;i<o.length;i++)o[i]/=soma;return o})();
const nz=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,q=(a,b)=>ruido[(b&127)*N+(a&127)],a=q(X,Y),b=q(X+1,Y),c=q(X,Y+1),d=q(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const faixa=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const cx=cv.getContext('2d');let W=0,H=0,d,img,geo,cor=[0,0,0],corA=[0,0,0],tempo=Math.random()*200,ate=0,raf=0,ult=0,troca=0,trocaA=0,p=0,alvo=0,visivel=true;
const tom=h=>[1,3,5].map((i,k)=>Math.round(parseInt(h.slice(i,i+2),16)*.5+[237,228,208][k]*.5));
const noite=h=>[1,3,5].map((i,k)=>Math.round(parseInt(h.slice(i,i+2),16)*.62+[13,9,6][k]*.38));
const presa=()=>getComputedStyle(cena).position==='sticky';
function medeCv(){const r=cv.getBoundingClientRect(),m=mesaP.getBoundingClientRect();if(!r.width)return;const w=Math.round(Math.min(190,Math.max(90,r.width/7))),h=Math.max(40,Math.round(w*r.height/r.width));if(w!==W||h!==H){W=cv.width=w;H=cv.height=h;d=new Float32Array(W*H);img=cx.createImageData(W,H)}
  const c=cena.getBoundingClientRect(),l=mesaP.offsetWidth;geo={x:(mesaP.offsetLeft+l/2)/c.width*W,y:(mesaP.offsetTop+l/2)/r.height*H,r:l*.41/r.width*W}}
function nevoa(k){const enche=faixa(.03,.3,p),sai=faixa(.24,.56,p),f=enche*(1-sai);
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const dx=(x-geo.x)/geo.r,dy=(y-geo.y)/geo.r,q=Math.hypot(dx,dy);
    // faixa de neblina que abraça a base da panela
    let a=.8*Math.exp(-(((q-1.06)/.23)**2))*faixa(.18,.95,dy/(q||1));a*=1-enche;
    a=Math.max(a,troca*faixa(1.9,.9,q),f*1.05);
    if(sai>0)a=Math.max(a,.72*sai*faixa(.45,1.05,Math.hypot((x/W-.5)/.62,(y/H-.62)/.5)));
    const v0=d[i];d[i]=v0+(a-v0)*Math.min(1,k*(a>v0?9:3.4));const v=d[i];
    const r=nz(x*.42+tempo*1.9,y*.62+tempo*.4)*.6+nz(x*.9-tempo*2.6+40,y*1.1+9)*.4;
    const o=v>.985?1:Math.max(0,Math.min(1,v*1.5+(r-.5)*2.2*Math.min(1,v*3)-.22*(1-v)));const m=.8+r*.42;img.data[i*4]=cor[0]*m;img.data[i*4+1]=cor[1]*m;img.data[i*4+2]=cor[2]*m;img.data[i*4+3]=o*255}
  cx.putImageData(img,0,0)}
function sopra(px,py){const R=Math.max(9,W*.1);for(let y=Math.max(0,py-R|0);y<Math.min(H,py+R);y++)for(let x=Math.max(0,px-R|0);x<Math.min(W,px+R);x++){const q=((x-px)**2+(y-py)**2)/(R*R);if(q<1)d[y*W+x]*=1-.6*(1-q)**2}}

/* 3. DESENHO: só lê a rolagem; quem rola é a pessoa. O laço para quando tudo assenta. */
function pinta(){cena.style.setProperty('--p',p.toFixed(4));cena.classList.toggle('foi',p>.2);cena.classList.toggle('chegou',p>.42)}
function quadro(ts){raf=0;const k=Math.min(.06,(ts-ult)/1000||.016);ult=ts;const e=alvo-p;p=Math.abs(e)<.0006?alvo:p+e*Math.min(1,k*10);troca+=(trocaA-troca)*Math.min(1,k*14);{const f=faixa(.1,.5,p),c=noite(PRATOS[atual].cor);for(let i=0;i<3;i++)cor[i]+=(corA[i]+(c[i]-corA[i])*f-cor[i])*Math.min(1,k*9)}pinta();
  if(!calmo.matches&&visivel&&W){tempo+=k;nevoa(k)}
  if(p!==alvo||trocaA>0||(ts<ate&&visivel))raf=requestAnimationFrame(quadro)}
const acorda=(ms=1800)=>{ate=Math.max(ate,performance.now()+ms);if(!raf){ult=performance.now();raf=requestAnimationFrame(quadro)}};
function parada(){if(!W)return;p=0;troca=0;cor=[...corA];pinta();for(let i=0;i<30;i++)nevoa(.06)}
function mede(){alvo=presa()?Math.min(1,Math.max(0,(scrollY-trilha.offsetTop)/Math.max(1,trilha.offsetHeight-innerHeight))):0;visivel=scrollY<trilha.offsetTop+trilha.offsetHeight;
  $('#topo').classList.toggle('cheio',scrollY>(presa()?trilha.offsetTop+trilha.offsetHeight-90:24));$('#barra').classList.toggle('on',presa()?alvo>.12:scrollY>innerHeight*.8);if(visivel)calmo.matches?pinta():acorda(1500)}

/* 4. TROCA: uma função só muda tudo, no instante em que a neblina tapa a panela */
let atual=0,quer=0,relogio=0;const TAM={'solta-salsa':.135,'solta-ovo':.058,'solta-batata':.115,'solta-tomate':.095,'solta-pimenta':.07},adianta=s=>s.soltas.forEach(f=>{new Image().src=`img/${f}.webp`});
function cabe(){const e=$('.palavra');e.style.fontSize='100px';const em=pal.offsetWidth/100;e.style.fontSize=Math.min(innerWidth*.93/em,innerHeight*(innerHeight<500?.3:.36),innerWidth*.27)+'px'}
function poe(i,anima){atual=i;const s=PRATOS[i];raiz.style.setProperty('--mundo',s.cor);$('meta[name=theme-color]').content=s.cor;corA=tom(s.cor);
  prato.src=`img/${s.foto}.webp`;prato.alt=s.nome;pal.textContent=s.palavra;cabe();$('#p-n').textContent=s.nome;$('#p-d').textContent=s.texto;$('#p-p').textContent=s.preco;$('#p-k').textContent=`${i+1} de ${n}`;ctl.dataset.id=s.id;NB.atualiza(ctl);
  const va=$('.viz--a'),vb=$('.viz--b');if(prontas){va.src=`img/${PRATOS[(i-1+n)%n].foto}.webp`;vb.src=`img/${PRATOS[(i+1)%n].foto}.webp`;va.hidden=vb.hidden=false}
  // quatro lugares; cada peça tem tamanho próprio, porque ovo de codorna não é do tamanho de um tomate
  $('.soltas').innerHTML=[0,1,2,3].map(k=>{const f=s.soltas[(k+(k>1))%s.soltas.length];return`<img src="img/${f}.webp" alt="" class="s${k}" style="--t:${TAM[f]};--r:${[-18,24,130,-75][k]}deg">`}).join('');
  if(anima){cena.classList.remove('nova');void cena.offsetWidth;cena.classList.add('nova')}}
function vai(i){quer=(i+n)%n;adianta(PRATOS[quer]);if(calmo.matches)return poe(quer,false),parada();trocaA=1;acorda();if(relogio)return;relogio=setTimeout(()=>{relogio=0;poe(quer,true);trocaA=0;acorda(2600)},340)}

/* 5. CONTROLES */
$('.troca').hidden=false;$$('[data-passo]').forEach(b=>b.onclick=()=>vai(quer+ +b.dataset.passo));
cena.addEventListener('keydown',e=>{if(e.key==='ArrowRight')vai(quer+1);if(e.key==='ArrowLeft')vai(quer-1)});
let x0=null,y0;cena.addEventListener('pointerdown',e=>{if(p<.2&&!e.target.closest('a,button')){x0=e.clientX;y0=e.clientY}});
addEventListener('pointerup',e=>{if(x0===null)return;const q=e.clientX-x0;x0=null;if(Math.abs(q)>45&&Math.abs(q)>Math.abs(e.clientY-y0)*1.4)vai(quer+(q<0?1:-1))});addEventListener('pointercancel',()=>x0=null);cena.addEventListener('dragstart',e=>e.preventDefault());
cena.addEventListener('pointermove',e=>{if(calmo.matches||!W)return;const r=cv.getBoundingClientRect();sopra((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);acorda(1600)});

/* 6. PARTIDA: só o primeiro prato vem no HTML; os outros entram depois do carregamento */
let prontas=false;corA=tom(PRATOS[0].cor);cor=[...corA];
const ajusta=()=>{cabe();medeCv();calmo.matches?parada():mede()};
poe(0,false);ajusta();if(!calmo.matches){for(let i=0;i<26;i++)nevoa(.06);acorda(2500)}
document.fonts?.ready.then(ajusta);addEventListener('scroll',mede,{passive:true});addEventListener('resize',ajusta);calmo.addEventListener('change',ajusta);
const depois=()=>Promise.all(PRATOS.slice(1).map(s=>{const i=new Image();i.src=`img/${s.foto}.webp`;return i.decode().catch(()=>{})})).then(()=>{prontas=true;poe(atual,false)});
document.readyState==='complete'?depois():addEventListener('load',depois);
})();
