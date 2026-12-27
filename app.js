const $=s=>document.querySelector(s),icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>',star=icon('M12 2l3 6.5 7 .9-5.1 5 1.3 7-6.2-3.3-6.2 3.3 1.3-7-5.1-5 7-.9z')
for(let x=700;x<934;x+=7){
 let y=x<761?180-(x-668)*.42:140-(x-761)*.27
 $('#trees').insertAdjacentHTML('beforeend','<path transform="translate('+x+' '+(y+5)+') scale('+(0.2+(x-700)/200*(1+.45*Math.sin(x)))+')" d="M0 -46L-7 -24H-4L-10 -12H-6L-13 0H13L6 -12H10L4 -24H7Z"/>')
}
let favs=new Set(),only=false,region=initialRegion(),limit=9
function initialRegion(){
 return location.hash==='#zuercher-oberland'?groups.indexOf('Zürcher Oberland'):-1
}
function syncRegion(){
 const hash=groups[region]==='Zürcher Oberland'?'#zuercher-oberland':''
 if(location.hash!==hash) history.replaceState(null,'',location.pathname+location.search+hash)
}
window.addEventListener('hashchange',()=>{region=initialRegion();only=false;$('input').value='';reset()})
try{favs=new Set(JSON.parse(localStorage.weitblick||'[]'))}catch{}
$('nav').innerHTML=['Alle',...groups].map((n,i)=>'<button data-i="'+(i-1)+'">'+n+'</button>').join('')+'<label>'+icon('M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0')+'<input type="search" placeholder="Ort suchen" aria-label="Ort suchen"></label>'
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/([aou])e/g,'$1')
function card(c){
 let el=document.createElement('article')
 el.innerHTML=(c.link?'':'<iframe loading="lazy" allowfullscreen title="'+c.n+' · '+c.t+'" src="https://webcams.windy.com/webcams/public/embed/player?webcamId='+c.id+'&playerType=day&interactive=true&loop=false&forceFullScreenOnOverlayPlay=false"></iframe>')+'<div class="info"><div><a target="_blank" rel="noopener" href="https://www.windy.com/webcams/'+c.id+'">'+c.n+icon('M14 3h7v7M21 3 11 13M10 5H4v15h15v-6')+'</a><small>'+c.t+(c.h?' · '+c.h+' m':'')+'</small></div><button class="star" aria-label="Favorit '+c.n+' '+c.t+'" aria-pressed="'+favs.has(c.id)+'">'+star+'</button></div>'
 el.querySelector('button').onclick=e=>{
 if(favs.has(c.id))favs.delete(c.id);else favs.add(c.id)
 try{localStorage.weitblick=JSON.stringify([...favs])}catch{}
 e.currentTarget.setAttribute('aria-pressed',favs.has(c.id));if(only)render();else badge()
 }
 return el
}
function badge(){$('#fav').innerHTML=star+' Favoriten ('+favs.size+')';$('#fav').setAttribute('aria-pressed',only)}
function render(append=false){
 badge()
 document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===region))
 let q=normal($('input').value.trim()),all=cams.filter(c=>(region<0||region===c.g)&&(!only||favs.has(c.id))&&normal([c.n,c.t,groups[c.g]].join(' ')).includes(q)),direct=all.filter(c=>c.link),players=all.filter(c=>!c.link)
 $('#count').textContent=all.length+(all.length===1?' Webcam':' Webcams')+(direct.length?' · '+direct.length+' extern':'')
 if(!append)$('.grid').replaceChildren()
 $('.grid').append(...players.slice($('.grid').children.length,limit).map(card))
 $('#more').hidden=limit>=players.length
 $('#external').hidden=!direct.length
 $('.links').replaceChildren(...direct.map(card))
 $('#empty').hidden=!!all.length
 $('#empty span').textContent=only&&!favs.size?'Markiere deine Lieblingskameras mit dem Stern.':'Keine passende Kamera gefunden.'
 $('#refresh').hidden=!players.length
}
function reset(){syncRegion();limit=9;render()}
$('nav').onclick=e=>{if(e.target.dataset.i){region=+e.target.dataset.i;if(region<0){only=false;$('input').value=''}reset()}}
$('input').oninput=reset
$('#fav').onclick=()=>{only=!only;region=-1;$('input').value='';reset()}
$('#empty button').onclick=()=>$('[data-i]').click()
$('#more').onclick=()=>{limit+=9;render(true)}
$('#refresh').onclick=()=>{render();$('#refresh span').textContent='Neu angefordert';setTimeout(()=>$('#refresh span').textContent='Aktualisieren',1600)}
render()
