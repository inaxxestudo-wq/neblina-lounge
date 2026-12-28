(()=>{'use strict';
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
document.documentElement.classList.add('js');
const CASA=window.CASA,calmo=matchMedia('(prefers-reduced-motion:reduce)');
const reais=c=>'R$\u00a0'+(c/100).toFixed(2).replace('.',',');
const semAcento=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

/* ---------- Cardápio ---------- */
const itens={},lista=$('#lista'),cats=$$('.cat'),abas=$$('#abas a');
// menos, quantidade e mais, sempre no próprio lugar do item
const ctls=[];
function controle(id){const c=document.createElement('span');c.className='qtd';c.dataset.id=id;c.setAttribute('role','group');c.innerHTML='<button type="button" class="qtd__m">−</button><output></output><button type="button" class="qtd__p">+</button>';
  const[m,p]=c.querySelectorAll('button');m.onclick=()=>{soma(c.dataset.id,-1);if(!ped[c.dataset.id])p.focus({preventScroll:true})};p.onclick=()=>soma(c.dataset.id,1);ctls.push(c);return c}
function atualiza(c){const i=itens[c.dataset.id],n=ped[c.dataset.id]||0,[m,p]=c.querySelectorAll('button');c.classList.toggle('tem',n>0);c.querySelector('output').textContent=n||'';c.setAttribute('aria-label',i.n);m.setAttribute('aria-label','Tirar um: '+i.n);p.setAttribute('aria-label',`Pôr um: ${i.n}, ${reais(i.v)}`)}
$$('.preco').forEach(s=>{if(!s.dataset.v)return;itens[s.dataset.id]={n:s.dataset.n,v:+s.dataset.v};s.after(controle(s.dataset.id))});
window.NB={controle,atualiza};
$$('.item').forEach(i=>i._t=semAcento(i.textContent+' '+i.closest('.cat').querySelector('.cat__t').textContent+' '+i.closest('.grupo').querySelector('.grupo__t').textContent));
const abre=(id,rola)=>{$('#busca').value='';filtra();cats.forEach(c=>c.classList.toggle('on',c.dataset.cat===id));abas.forEach(a=>{const s=a.dataset.aba===id;a.setAttribute('aria-current',s);if(s){const p=$('#abas');p.scrollTo({left:a.offsetLeft-p.clientWidth/2+a.clientWidth/2,behavior:calmo.matches?'auto':'smooth'})}});
  if(rola)$('#c-'+id).scrollIntoView()};
abas.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();abre(a.dataset.aba,lista.getBoundingClientRect().top<100)}));
$$('[data-ir]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();abre(a.dataset.ir,true)}));
let antes=null;
function filtra(){const q=semAcento($('#busca').value.trim()),on=q.length>1,ps=q.split(/\s+/);let n=0;
  if(on&&!antes)antes=(cats.find(c=>c.classList.contains('on'))||cats[0]).dataset.cat;
  lista.classList.toggle('buscando',on);
  cats.forEach(c=>{let nc=0;$$('.grupo',c).forEach(g=>{let ng=0;$$('.item',g).forEach(i=>{const s=!on||ps.every(p=>i._t.includes(p));i.hidden=!s;ng+=s});g.hidden=!ng;nc+=ng});if(on)c.classList.toggle('on',nc>0);n+=nc});
  if(on)abas.forEach(a=>a.setAttribute('aria-current','false'));
  else if(antes){const a=antes;antes=null;cats.forEach(c=>c.classList.toggle('on',c.dataset.cat===a));abas.forEach(x=>x.setAttribute('aria-current',x.dataset.aba===a))}
  $('#vazio').hidden=n>0}
$('#busca').addEventListener('input',filtra);
abre(cats.some(c=>'#c-'+c.dataset.cat===location.hash)?location.hash.slice(3):'petiscos');

/* ---------- Dia e hora de Aratuba ---------- */
const agora=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{dia:`${p.year}-${p.month}-${p.day}`,h:+p.hour+p.minute/60}};
const soma1=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},semana=d=>new Date(d+'T12:00:00Z').getUTCDay();
const horas=d=>d in CASA.excecoes?CASA.excecoes[d]:CASA.horario[semana(d)]||null;
const SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const estado=()=>{const{dia,h}=agora(),o=horas(dia);let t;if(o&&h>=o[0]&&h<o[1])t=`Aberto agora, até as ${o[1]}h`;else if(o&&h<o[0])t=`Abre hoje às ${o[0]}h`;else{let k=1;while(k<15&&!horas(soma1(dia,k)))k++;const d=soma1(dia,k);t=`Fechado agora. Abre ${k===1?'amanhã':SEM[semana(d)]} às ${horas(d)[0]}h`}
  $('#estado').textContent=t;
  $$('[data-ate]').forEach(e=>e.hidden=dia>e.dataset.ate);let shows=0;$$('.show[data-data]').forEach(e=>{e.hidden=dia>e.dataset.data;shows+=!e.hidden});$('#sem-show').hidden=shows>0};
estado();setInterval(estado,60000);

/* ---------- Sua mesa ---------- */
const mesa=$('#mesa'),form=$('#form');let pes=2,ped={};
try{const g=JSON.parse(sessionStorage.getItem('neblina-mesa'));if(g){for(const k in g.ped)if(itens[k]&&g.ped[k]>0)ped[k]=Math.min(99,g.ped[k]|0);pes=Math.min(40,Math.max(1,g.pes|0))}}catch{}
let falaT;const fala=t=>{const f=$('#fala');f.textContent=t;f.classList.add('on');clearTimeout(falaT);falaT=setTimeout(()=>f.classList.remove('on'),2200)};
function soma(id,n,avisa){if(!itens[id])return;ped[id]=Math.min(99,(ped[id]||0)+n);if(ped[id]<=0)delete ped[id];if(avisa)fala(`${itens[id].n} na sua mesa`);desenha()}
function contas(){const sub=Object.entries(ped).reduce((s,[k,q])=>s+itens[k].v*q,0),ser=$('#s-serv').checked?Math.round(sub*CASA.servico):0,cou=$('#s-couv').checked?CASA.couvert*pes:0;return{sub,ser,cou,tot:sub+ser+cou}}
function desenha(){const c=contas(),q=Object.values(ped).reduce((a,b)=>a+b,0);
  ctls.forEach(atualiza);
  $('#m-pes').textContent=pes;$('#m-nada').hidden=q>0;$('#m-soma').hidden=!q;
  const foco=document.activeElement?.dataset?.q,ul=$('#m-itens');ul.replaceChildren(...Object.keys(ped).map(k=>{const li=document.createElement('li');li.innerHTML='<div><span></span><small></small></div><span class="passo"><button type="button">−</button><output></output><button type="button">+</button></span>';li.querySelector('div span').textContent=itens[k].n;li.querySelector('small').textContent=reais(itens[k].v*ped[k]);li.querySelector('output').textContent=ped[k];const[a,b]=li.querySelectorAll('button');a.dataset.q=k+'-';b.dataset.q=k+'+';a.setAttribute('aria-label','Tirar um '+itens[k].n);b.setAttribute('aria-label','Mais um '+itens[k].n);a.onclick=()=>soma(k,-1);b.onclick=()=>soma(k,1);return li}));
  if(foco){(ul.querySelector(`[data-q="${CSS.escape(foco)}"]`)||$('#mesa-x')).focus()}
  $('#s-sub').textContent=reais(c.sub);$('#s-serv-v').textContent=reais(c.ser);$('#s-couv-v').textContent=reais($('#s-couv').checked?c.cou:CASA.couvert*pes);$('#s-tot').textContent=reais(c.tot);$('#s-pp').textContent=reais(Math.ceil(c.tot/pes));
  $('#barra-t').textContent=q?`Sua mesa: ${reais(c.sub)}`:'Reservar mesa';{const b=$('.topo [data-mesa]');b.textContent=!q?'Reservar':matchMedia('(max-width:760px)').matches?`Mesa (${q})`:`Sua mesa: ${q} ${q>1?'itens':'item'}, ${reais(c.sub)}`;b.classList.toggle('tem',q>0)}$('#copia').hidden=true;
  try{sessionStorage.setItem('neblina-mesa',JSON.stringify({ped,pes}))}catch{}}
const selD=$('#m-dia'),selH=$('#m-hora');
function dias(){const{dia,h}=agora(),v=selD.value;selD.replaceChildren();for(let k=0,n=0;k<40&&n<14;k++){const d=soma1(dia,k),o=horas(d);if(!o||(k===0&&h>CASA.ultimaMesa-.5))continue;n++;const[,m,dd]=d.split('-');selD.add(new Option(`${k===0?'Hoje':k===1?'Amanhã':SEM[semana(d)][0].toUpperCase()+SEM[semana(d)].slice(1)}, ${dd}/${m}`,d))}if([...selD.options].some(o=>o.value===v))selD.value=v;hs()}
function hs(){const{dia,h}=agora(),d=selD.value,o=horas(d),v=selH.value;selH.replaceChildren();for(let x=o[0];x<=CASA.ultimaMesa;x+=.5)if(d!==dia||x>h+.25)selH.add(new Option(`${x|0}h${x%1?'30':''}`,x));const q=[...selH.options];selH.value=q.some(y=>y.value===v)?v:q.some(y=>y.value==='19')?'19':q[0].value;$('#s-couv').checked=CASA.shows.includes(d);desenha()}
selD.onchange=hs;$('#s-serv').onchange=$('#s-couv').onchange=desenha;
$$('[data-pes]').forEach(b=>b.onclick=()=>{pes=Math.min(40,Math.max(1,pes+ +b.dataset.pes));desenha()});
const abreMesa=()=>{dias();$('#m-erro').textContent='';mesa.showModal();history.pushState({mesa:1},'')};
$$('[data-mesa]').forEach(b=>b.addEventListener('click',abreMesa));
const fecha=()=>{if(mesa.open)history.state?.mesa?history.back():mesa.close()};
addEventListener('popstate',()=>{if(mesa.open)mesa.close()});mesa.addEventListener('cancel',e=>{e.preventDefault();fecha()});$('#mesa-x').onclick=fecha;mesa.addEventListener('click',e=>{if(e.target===mesa)fecha()});
if(CASA.whatsapp){$('#m-envia').textContent='Enviar pelo WhatsApp';$('#m-nota').textContent='A mesa só está reservada quando a casa confirmar.'}
const texto=()=>{const c=contas(),l=[`Olá! Vi o cardápio na página do Neblina e quero pedir uma mesa.`,`Nome: ${$('#m-nome').value.trim()}`,`Dia: ${selD.selectedOptions[0].text}, às ${selH.selectedOptions[0].text}`,`Pessoas: ${pes}`];if(c.sub){l.push('','Estamos pensando em:');for(const k in ped)l.push(`${ped[k]}x ${itens[k].n}`);l.push(`Estimativa pela página: ${reais(c.tot)}`)}return l.join('\n')};
form.addEventListener('submit',async e=>{e.preventDefault();const nome=$('#m-nome');if(!nome.value.trim()){$('#m-erro').textContent='Escreva seu nome para a casa saber quem vem.';nome.setAttribute('aria-invalid','true');nome.focus();return}
  nome.removeAttribute('aria-invalid');$('#m-erro').textContent='';const t=texto();
  if(CASA.whatsapp){window.open(`https://wa.me/${CASA.whatsapp}?text=${encodeURIComponent(t)}`,'_blank','noopener');return}
  // copia antes de abrir: o iPhone só deixa abrir outra janela no mesmo instante do toque
  const a=$('#m-texto');a.value=t;$('#copia').hidden=false;a.focus({preventScroll:true});a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}
  if(!ok&&navigator.clipboard)try{await navigator.clipboard.writeText(t);ok=true}catch{}
  $('#copia').scrollIntoView({block:'end'});
  if(ok){fala('Mensagem copiada. Cole no Direct.');window.open(`https://ig.me/m/${CASA.instagram}`,'_blank','noopener')}else $('#m-erro').textContent='Não consegui copiar sozinho. Copie a mensagem acima e abra o Direct.'});
desenha();

})();
