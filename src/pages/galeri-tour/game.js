import tour from './cases.json';
import readings from './readings.json';
import {SHIP_REWARDS,earnedShipRewards} from './shipRewards.js';

export function mountGalleryTour(root) {
 const {cases, ports} = tour;
 const perPort = 5;
 const atPort = i => (i+1)%perPort === 0;
 const portFor = i => Math.floor(i/perPort);
 const key = 'metinciris.patoloji-hazinesi.v1';
 const panel = root.getElementById('panel'), hero = root.getElementById('hero');
 const title = root.getElementById('hero-title'), kicker = root.getElementById('hero-kicker');
 const intro = root.getElementById('hero-intro'), reset = root.getElementById('reset');
 const map = root.getElementById('route-map'), sea = root.querySelector('.sea-scene');
 const still=sea?.querySelector('.sea-still');
 let scene3d = null, disposed = false;
 const fresh = () => ({i:-1, mode:'intro', solved:false, tries:[], hint:false});
 let state = fresh(), sailing = false, persisted = true, timer;
 try {
   const v = JSON.parse(localStorage.getItem(key) || 'null');
   if (v && Number.isInteger(v.i) && v.i >= 0 && v.i < cases.length &&
       ['case','port','treasure'].includes(v.mode) &&
       (v.mode === 'case' || (v.solved && atPort(v.i))) &&
       (v.mode !== 'treasure' || v.i === cases.length-1) &&
       typeof v.solved === 'boolean' && typeof v.hint === 'boolean' &&
       Array.isArray(v.tries) && v.tries.length <= 3 && v.tries.every(x => Number.isInteger(x) && x >= 0 && x < 3)) state = v;
 } catch { persisted = false; }
 const safe = s => String(s).replace(/[&<>"']/g, a => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
 function save() {
   try { localStorage.setItem(key, JSON.stringify(state)); persisted = true; }
   catch { persisted = false; }
 }
 const slug = c => 'https://patolojipratik.github.io/gallery-'+c.id+'/';
 const readingLink = c => {
   const article = readings[c.id];
   if (!article || !/^\/blog\/[a-z0-9-]+\/$/.test(article.path)) return '';
   return '<p class="tour-reading"><a href="'+safe(article.path)+'" target="_blank" rel="noopener noreferrer">Blogda devamı: '+safe(article.title)+'</a></p>';
 };
 function displayScene(sailingNow = false, dock = false) {
   const stage=Math.max(0,portFor(state.i)),phase=sailingNow&&!dock?'case':state.mode,earned=earnedShipRewards(state);
   const art=phase==='treasure'?'korsan-hazine':dock||phase==='port'?'korsan-ada-'+(stage+1):phase==='intro'?'korsan-liman':earned?'korsan-deniz-'+earned:'korsan-deniz';
   const src='/galeri-turu/'+art+'.webp';
   if(still&&still.getAttribute('src')!==src)still.setAttribute('src',src);
   scene3d?.update({mode:phase,stage,earned,sailing:sailingNow,dock});
 }
 function renderChart(badgeCount, finished) {
   const marks=ports.slice(0,badgeCount).map(p=>'<span class="chart-island" title="'+safe(p.name)+'"><span aria-hidden="true">✦</span> '+safe(p.name)+'</span>').join('');
   map.innerHTML='<span class="chart-start">⚓ Liman</span>'+marks+(finished?'<span class="chart-found">✶ Hazine!</span>':badgeCount===ports.length?'<span class="chart-found" aria-label="Hazine sandığı açılmayı bekliyor">Sandık</span>':'<span class="chart-unknown" aria-label="Henüz keşfedilmemiş ada">?</span>');
 }
 function focusPanel() { panel.focus({preventScroll:true}); panel.scrollIntoView({block:'nearest',behavior:'instant'}); }
 function render(focus = false) {
   const c = state.mode === 'case' ? cases[state.i] : null;
   const port = state.mode === 'port' ? ports[portFor(state.i)] : null;
   const finished = state.mode === 'treasure';
   const badgeCount = finished ? ports.length : port ? portFor(state.i)+1 : Math.max(0,portFor(state.i));
   const log = badgeCount ? '<div class="log" aria-label="Kazanılan oyun rozetleri">'+ports.slice(0,badgeCount).map(x => '<span>'+safe(x.rank)+'</span>').join('')+'</div>' : '';
   reset.hidden = state.mode === 'intro';
   renderChart(badgeCount,finished);
   displayScene();
   panel.className = 'card'+(port||finished?' milestone':'')+(c?' journal':'');
   hero.className = 'hero'+(c || port || finished ? ' playing' : '')+(finished ? ' finished prof' : port ? ' docked '+(port.icon==='prof'?'prof':'special tide-'+portFor(state.i)%3) : c ? ' tide-'+portFor(state.i)%3 : '');
   kicker.textContent = finished ? 'Profesör Adası · Hazine bulundu' : port ? 'Gizli rota · Beceri durağı' : c ? 'Gizli rota · Deniz etabı' : 'Sanal vaka turu · Gizli rota';
   title.textContent = finished ? 'Patoloji Bilgi Hazinesi' : port ? port.name : c ? 'Gemi Laboratuvarı' : 'Patoloji Bilgi Hazinesi';
   intro.textContent = finished ? 'Sandık açıldı. İçinde rotanın en değerli tanı ipuçları var.' : port ? 'Kıyıya ulaştın. Bu etapta kazandığın beceri şimdi kaptan defterinde.' : c ? 'Gemi denizde. Mikroskop başında sıradaki vaka hazır.' : 'Gemi laboratuvarında vakaları çöz. Bir beceriyi tamamladığında ufukta yeni bir ada görünecek.';
   if (state.mode === 'intro') {
     panel.innerHTML = '<div class="tag">Kaptanın daveti · Seyir defteri</div><h2>Hikâye başlıyor</h2>'+
       '<div class="captain-welcome"><div class="captain-porthole"><img src="/galeri-turu/kaptan-metin-ciris.webp" alt="Metin Çiriş’in çizgi film kaptanı olarak portresi" width="112" height="112" decoding="async"></div>'+
       '<div><p class="captain-label">Kaptan Metin Çiriş</p><blockquote>Hoş geldin! Ben Metin Çiriş, bu yolculuğun kaptanı. Mikroskobun hazırsa güverteye çık. İlk vakamız gemide seni bekliyor.</blockquote></div></div>'+
       '<p class="muted">Süre sınırı yok. Vaka hikâyeleri kurgudur; kesitler öğrenci arşivindendir.</p>'+
       '<div class="row start-row"><button type="button" class="button gold" data-act="start">Güverteye çık <span aria-hidden="true">➜</span></button></div>';
   } else if (port) {
     const last = port.icon === 'prof';
     const reward=SHIP_REWARDS[portFor(state.i)];
     const rewardMarkup=last?'<div class="ship-reward"><span aria-hidden="true">✦</span><div><strong>Bilgi sandığı seni bekliyor</strong><p>Sandığı açınca geminin son donanımı da tamamlanacak.</p></div></div>':
       '<div class="ship-reward"><span aria-hidden="true">'+safe(reward.icon)+'</span><div><strong>Gemiye eklendi: '+safe(reward.name)+'</strong><p>'+safe(reward.detail)+'</p></div></div>';
     panel.innerHTML = '<div class="flag tag">Patoloji seviyesi yükseldi</div><p class="ranksaved">'+(persisted?'Adaya varıldı · İlerleme kaydedildi':'Adaya varıldı · Tarayıcı kayda izin vermedi')+'</p><h2>'+safe(port.name)+'</h2><div class="ribbon"><span aria-hidden="true">✦</span> '+safe(port.rank)+'</div><p class="story">'+safe(port.lesson)+'</p><div class="feedback"><strong>Bu etabın püf noktası</strong><p>'+safe(port.clue)+'</p></div>'+rewardMarkup+log+'<div class="row start-row"><button type="button" class="button gold" data-act="'+(last?'open':'depart')+'">'+(last?'Hazine sandığını aç':'Yeni etaba yelken aç')+' <span aria-hidden="true">➜</span></button></div>';
   } else if (finished) {
     panel.innerHTML = '<div class="treasure-head"><svg class="chest" viewBox="0 0 100 79" aria-hidden="true"><path d="M28 28 17 10m69 18 10-17M53 9v12" fill="none" stroke="#c2762b" stroke-width="4" stroke-linecap="round"/><path d="m14 40 11-14h56l10 15v26H14z" fill="#a35030" stroke="#543425" stroke-width="3"/><path d="M14 41h77v8H14zm13-15h8l-5 15v26h-7V41zm45 0h8l7 15v26h-8V41z" fill="#f4b64d"/><rect x="46" y="45" width="14" height="13" rx="3" fill="#ffd76c" stroke="#734629" stroke-width="2"/><path d="m53 48 0 6" stroke="#734629" stroke-width="2"/></svg><div><div class="tag">Kaptanın sandığı</div><h2>Hazine bulundu!</h2><p>Patoloji Bilgi Hazinesi artık açık.</p></div></div><div class="ship-reward"><span aria-hidden="true">✦</span><div><strong>Gemiye eklendi: Patoloji bilgi sandığı</strong><p>Rotada kazandığın tüm bilgiler gemide seninle.</p></div></div>'+log+'<p class="story"><strong>Kaptanın notu:</strong> Önce dokunun mimarisi, sonra hücre ayrıntısı. Destekleyici ipucu, tek başına tanı demek değildir.</p><div class="treasure-grid">'+cases.map(x => '<details class="lesson"><summary>'+safe(x.diagnosis)+'</summary><p>'+safe(x.answer)+'</p><p class="muted"><strong>Mikroskop ipucu:</strong> '+safe(x.hint)+'</p><p><a href="'+slug(x)+'" target="_blank" rel="noopener noreferrer">Slayta dön</a></p>'+readingLink(x)+'</details>').join('')+'</div><p class="muted">Öğrenci arşivi ve kurgusal vaka senaryolarıyla hazırlanmıştır.</p>';
   } else {
     const wrong = state.tries.length > 0 && !state.solved;
     panel.innerHTML = '<div class="tag">'+(c.special?'Gemi laboratuvarı · Tanı tuzağı':'Gemi laboratuvarı · Vaka dosyası')+'</div>'+
       '<h2>'+safe(c.organ)+' vakası</h2><p class="story">'+safe(c.story)+'</p>'+log+
       '<div class="case-grid"><div><figure class="slide"><img src="'+c.img+'" alt="'+safe(c.organ)+' vakasının kesit önizlemesi"><figcaption>Öğrenci arşivi · '+safe(c.field ? 'Seçilmiş mikroskop alanı' : 'Küçük büyütme önizlemesi; ince ayrıntılar için sanal slayt')+'</figcaption><a href="'+slug(c)+'" target="_blank" rel="noopener noreferrer">Sanal mikroskopta incele</a></figure>'+
       '<details class="hint" '+(state.hint?'open':'')+'><summary>Mikroskop ipucuna bak</summary><p>'+safe(c.hint)+'</p></details></div>'+
       '<div><fieldset class="choices"><legend>'+safe(c.question)+'</legend>'+c.options.map((o, i) => '<button class="option'+(state.solved&&i===c.correct?' correct':state.tries.includes(i)?' wrong':'')+'" type="button" data-choice="'+i+'" '+(state.solved||state.tries.includes(i)?'aria-disabled="true"':'')+'><span aria-hidden="true">'+(state.solved&&i===c.correct?'✓':'ABC'[i])+'</span>'+safe(o)+(state.tries.includes(i)&&i!==c.correct?' <small>(yeniden düşün)</small>':'')+'</button>').join('')+'</fieldset>'+
       '<div class="feedback'+(wrong?' try':state.solved?' solved-book':'')+'" role="status" tabindex="-1" '+(!wrong&&!state.solved?'hidden':'')+'>'+
       (state.solved?'<strong>İpucu bulundu · '+safe(c.diagnosis)+'</strong><p>'+safe(c.answer)+'</p>'+readingLink(c):wrong?'<strong>Bu seçenek değil.</strong><p>'+safe(c.hint)+'</p>':'')+
       '</div><div class="row sail-row">'+(state.solved?'<button type="button" class="button" data-act="advance">'+(atPort(state.i)?'Adaya yanaş':'Sıradaki vakaya geç')+' <span aria-hidden="true">➜</span></button>':'')+'</div></div></div>';
     const hint = panel.querySelector('details.hint');
     hint.addEventListener('toggle', () => { if (state.hint !== hint.open && panel.contains(hint)) { state.hint = hint.open; save(); } });
   }
   if(focus) focusPanel();
 }
 function setState(next) {
   state = next;
   save();
   sailing = false;
   render(true);
 }
 function nextCase(i) { return {i, mode:'case', solved:false, tries:[], hint:false}; }
 function sail(button, next, dock = false) {
   if (sailing) return;
   sailing = true;
   hero.classList.add('sailing');
   displayScene(true,dock);
   if (dock) {
     hero.classList.add('to-island');
     hero.classList.add(portFor(state.i)===ports.length-1?'prof':'special');
   }
   button.setAttribute('aria-disabled','true');
   button.textContent = dock ? 'Gemi kıyıya yanaşıyor…' : 'Gemi denize açılıyor…';
   hero.scrollIntoView({block:'nearest',behavior:'instant'});
   timer = window.setTimeout(() => setState(next), matchMedia('(prefers-reduced-motion: reduce)').matches ? 15 : 800);
 }
 panel.addEventListener('click', e => {
   const b = e.target.closest('button');
   if (!b || b.getAttribute('aria-disabled') === 'true' || sailing) return;
   const act = b.dataset.act;
   if (act === 'start' && state.mode === 'intro') { sail(b,nextCase(0)); return; }
   if (act === 'advance' && state.mode === 'case' && state.solved) {
     if (atPort(state.i)) sail(b,{...state, mode:'port'},true);
     else setState(nextCase(state.i+1));
     return;
   }
   if (act === 'depart' && state.mode === 'port' && state.i < cases.length-1) { sail(b,nextCase(state.i+1)); return; }
   if (act === 'open' && state.mode === 'port' && state.i === cases.length-1) { setState({...state, mode:'treasure'}); return; }
   if (b.dataset.choice === undefined) return;
   const c = cases[state.i], answer = Number(b.dataset.choice);
   if (state.mode !== 'case' || !c || state.solved || state.tries.includes(answer)) return;
   state.solved = answer === c.correct;
   if (!state.solved) state.tries.push(answer);
   save();
   render();
   panel.querySelector('.feedback')?.focus({preventScroll:true});
 });
 reset.addEventListener('click', () => {
   if (sailing || !confirm('Kaydedilen rotayı sıfırlayıp başa dönmek istiyor musunuz?')) return;
   state = fresh(); save(); render(true);
 });
 render();
 // Lazy load only on /galeri/. The still render of the same 3D scene stays if WebGL is
 // unavailable; it is not a second game, and all controls remain identical.
 if (sea) import('./sea3d.js').then(({mountSea3D})=>{
   if(disposed)return;
   scene3d=mountSea3D(sea);
   displayScene(sailing,hero.classList.contains('to-island'));
 }).catch(()=>{/* Unsupported graphics must not interrupt the tour. */});
 return () => {disposed=true;window.clearTimeout(timer);scene3d?.dispose();};
}
