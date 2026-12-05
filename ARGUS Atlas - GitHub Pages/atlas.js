'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let lang = document.documentElement.lang;
const page = document.body.dataset.page;
const langKey = 'atlas-language';
const mode = matchMedia('(prefers-reduced-motion: reduce)');
const routes = {ru:'index.html',en:'en.html',cs:'cz.html'};
try {
  const saved = localStorage.getItem(langKey);
  const requested = new URLSearchParams(location.search).get('lang');
  if (page === 'docs') {
    const next=requested || saved;
    if (Object.hasOwn(routes,next)) lang=next;
  }
  if (page === 'landing' && /\/$/.test(location.pathname) && Object.hasOwn(routes,saved) && saved !== lang && !location.hash) location.replace('./'+routes[saved]);
} catch {}
$$('[data-pick]').forEach(a => a.addEventListener('click', () => {
  try {localStorage.setItem(langKey,a.dataset.pick);}catch{}
  const anchor=location.hash || (page==='landing' && activeSection ? '#'+activeSection : '');
  if(anchor && page!=='privacy') a.hash=anchor;
}));
let activeSection='';
if(page==='docs') initDocs();
if(page==='landing') initLanding();
function https(value) {
  try {
    const u = new URL(value);
    if(u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password &&
      !/(^|\.)(localhost|local|test|internal|ngrok(?:-free)?\.[a-z.]+)$/i.test(u.hostname) &&
      !/^(?:\d+\.){3}\d+$/.test(u.hostname)) return u.href;
  } catch {}
  return '';
}
function localMedia(value, pattern) {return typeof value === 'string' && pattern.test(value) ? './'+value : '';}
const setLink = (node,url) => {if(node && url){node.href=url;node.hidden=false;}};
fetch('./site.config.json', {credentials:'same-origin'}).then(r => {
  if(!r.ok) throw Error('Configuration unavailable');
  return r.json();
}).then(init).catch(() => { /* Preserve safe, disabled static defaults. */ });
function init(cfg) {
  $$('[data-url]').forEach(a=>{const url=https(cfg[a.dataset.url]); if(url) setLink(a,url);else if(a.hidden) a.remove();});
  if(typeof cfg.legalName==='string' && cfg.legalName.trim()) $$('[data-legal]').forEach(n=>n.textContent=' · '+cfg.legalName.trim());
  if(page==='privacy'){
    if(typeof cfg.privacyContact==='string' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(cfg.privacyContact)){
      const a=$('[data-privacy-contact]');
      a.textContent=cfg.privacyContact;
      setLink(a,'mailto:'+encodeURIComponent(cfg.privacyContact).replace('%40','@'));
      if(cfg.legalName) $('[data-owner-info]').hidden=true;
    }
    return;
  }
  for(const key of ['windows','linux']) {
    const url=https(cfg[key+'Url']);
    if(cfg[key+'Released'] === true && url){setLink($('[data-download='+key+']'),url);$('[data-pending='+key+']').hidden=true;}
  }
  if(page==='docs') return;
  const tg=https(cfg.telegramUrl);
  const allowTg=tg && new URL(tg).hostname==='t.me';
  if(!allowTg) $$('[data-url=telegramUrl]').forEach(a=>{a.removeAttribute('href');a.hidden=true;});
  if(allowTg) $('[data-contact-note]').hidden=false;
  if(typeof cfg.betaPrice?.[lang]==='string' && cfg.betaPrice[lang].trim()) $('[data-beta-price]').textContent=cfg.betaPrice[lang];
  initVideo(cfg);
}
function initVideo(cfg) {
  if(typeof cfg.videoId!=='string' || !/^[\w-]{11}$/.test(cfg.videoId)) return;
  const dialog=$('dialog'), modal=$('[data-modal-screen]'), inline=$('[data-inline-screen]');
  const inlinePlay=$('[data-inline-play]');
  const playButtons=$$('[data-watch], [data-video-anchor]');
  $('.player-controls').hidden=false;
  $$('[data-video-note]').forEach(n=>n.hidden=true);
  let opener, playback=null;
  const tags=Array.isArray(cfg.subtitleLangs)?['ru','en','cs'].filter(a=>cfg.subtitleLangs.includes(a)|| (a==='cs'&&cfg.subtitleLangs.includes('cz'))):[];
  let caption=tags.includes(lang)?lang:tags[0];
  const base='https://www.youtube-nocookie.com/embed/'+cfg.videoId;
  function setFrame(target,start, autoplay=true) {
    if(playback && playback.target !== target){playback.frame.remove(); if(playback.target===inline) $('.placeholder',inline).hidden=false;}
    const p=new URLSearchParams({autoplay:autoplay?'1':'0',playsinline:'1',hl:lang});
    if(Number.isInteger(start) && start>0) p.set('start',start);
    if(caption){p.set('cc_load_policy','1');p.set('cc_lang_pref',caption);}
    const frame=document.createElement('iframe');
    frame.title=$('#modal-title').textContent;
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src=base+'?'+p;
    const old=$('iframe',target);if(old) old.remove();
    target.append(frame);
    if(target===inline) $('.placeholder',inline).hidden=true;
    playback={target,start,frame};
  }
  function showModal(e){e.preventDefault();opener=e.currentTarget;dialog.showModal();setFrame(modal,0);}
  playButtons.forEach(b=>{b.disabled=false;b.addEventListener('click',showModal);});
  $$('[data-watch-label]').forEach(n=>n.textContent=document.body.dataset.watchText);
  $('[data-player-state]').textContent=document.body.dataset.watchText;
  inlinePlay.disabled=false;inlinePlay.addEventListener('click',()=>setFrame(inline,0));
  const placeholder=$('.placeholder',inline);
  const placeholderLabel=$('strong',placeholder);
  placeholderLabel.textContent=document.body.dataset.watchText;
  const overlay=document.createElement('button');overlay.type='button';overlay.className='poster-play';overlay.textContent=document.body.dataset.watchText;
  overlay.addEventListener('click',()=>setFrame(inline,0));placeholderLabel.replaceWith(overlay);
  $('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{modal.replaceChildren();if(playback?.target===modal) playback=null;opener?.focus();});
  $$('[data-full]').forEach(b=>{b.disabled=false;b.addEventListener('click',()=>{const screen=b.closest('dialog')?modal:inline;if(screen.requestFullscreen) screen.requestFullscreen().catch(()=>{});});});
  if(tags.length) $$('[data-caption]').forEach(select=>{
    for(const l of tags){const o=new Option(l==='cs'?'CZ':l.toUpperCase(),l);select.append(o);}
    select.value=caption;select.closest('[data-caption-box]').hidden=false;
    select.addEventListener('change',()=>{
      caption=select.value;
      $$('[data-caption]').forEach(s=>s.value=caption);
      if(playback) setFrame(playback.target,playback.start);
    });
  });
  const chapters=$('[data-chapter-list]');
  if(Array.isArray(cfg.chapters)) cfg.chapters.forEach(c=>{
    if(!c) return;
    const title=typeof c.title==='string'?c.title:c.title?.[lang]??c.title?.ru;
    if(typeof title!=='string'|| !title.trim() || !Number.isInteger(c.start)||c.start<0) return;
    const li=document.createElement('li'),b=document.createElement('button'),time=document.createElement('time');
    b.type='button';b.textContent=title;time.dateTime='PT'+c.start+'S';
    time.textContent=Math.floor(c.start/60)+':'+String(c.start%60).padStart(2,'0');
    b.append(time);b.addEventListener('click',()=>{setFrame(inline,c.start);inline.scrollIntoView({block:'center'});});
    li.append(b);$('ol',chapters).append(li);chapters.hidden=false;
  });
  const clip=localMedia(cfg.videoClip,/^[a-z0-9][a-z0-9_-]*\.(mp4|webm)$/i);
  if(!clip || !$('.teaser video')) return;
  const video=$('.teaser video'), photo=$('.teaser img'), toggle=$('[data-clip-toggle]');
  const poster=localMedia(cfg.videoPoster,/^[a-z0-9][a-z0-9_-]*\.webp$/i);
  const pauseLabels={ru:['Пауза фрагмента','Воспроизвести фрагмент'],en:['Pause preview','Play preview'],cs:['Pozastavit ukázku','Přehrát ukázku']};
  let manualPause=false;
  const update=()=>{toggle.setAttribute('aria-label',pauseLabels[lang][video.paused?1:0]);toggle.setAttribute('aria-pressed',String(video.paused));$('[data-teaser-label]').hidden=false;};
  const hide=()=>{video.pause();video.hidden=true;photo.hidden=false;toggle.hidden=true;};
  const sync=()=>{
    if(mode.matches){hide();return;}
    if(poster) video.poster=poster;
    if(!video.getAttribute('src')) video.src=clip;
    if(!manualPause) video.play().then(()=>{video.hidden=false;photo.hidden=true;toggle.hidden=false;update();}).catch(hide);
  };
  video.addEventListener('error',hide);
  video.addEventListener('pause',update);video.addEventListener('playing',update);
  toggle.addEventListener('click',()=>{manualPause=!video.paused;if(manualPause)video.pause();else sync();});
  mode.addEventListener('change',sync);sync();
}
function initLanding(){
 const box=$('[data-scenario]'), list=$('.scenario-stages'), all=$$('[data-stage]'), timeline=$('[data-timeline]');
 const stepButtons=$$('[data-step]'), pause=$('[data-pause]');
 let step=0, timer=0, manuallyPaused=false, hover=false, visible=false;
 const update=()=>{
   clearTimeout(timer);
   list.classList.toggle('is-playing',!mode.matches);
   timeline.hidden=mode.matches;
   all.forEach((s,i)=>s.hidden=!mode.matches&&step!==i);
   stepButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(step===i)));
   pause.textContent=manuallyPaused?pause.dataset.resumeLabel:pause.dataset.pauseLabel;
   pause.setAttribute('aria-pressed',String(manuallyPaused));
   if(!mode.matches&&visible&&!document.hidden&&!hover&&!manuallyPaused&&!box.contains(document.activeElement)&&step<all.length-1)
     timer=setTimeout(()=>{step++;update();},3000);
 };
 box.addEventListener('mouseenter',()=>{hover=true;update();});box.addEventListener('mouseleave',()=>{hover=false;update();});
 box.addEventListener('focusin',update);box.addEventListener('focusout',()=>requestAnimationFrame(update));
 stepButtons.forEach(b=>b.addEventListener('click',()=>{step=Number(b.dataset.step);manuallyPaused=true;update();}));
 $('[data-replay]').addEventListener('click',()=>{step=0;manuallyPaused=false;update();});
 pause.addEventListener('click',()=>{if(step===all.length-1)step=0;manuallyPaused=!manuallyPaused;update();});
 mode.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.2}).observe(box);
 update();
 const dock=$('[data-dock]');
 const hero=$('.hero'), beta=$('#beta');
 const dockState=()=>{
   const y=hero.getBoundingClientRect().bottom;
   const b=beta.getBoundingClientRect();
   const footer=$('footer').getBoundingClientRect().top;
   dock.hidden=!(y<0 && (b.top>innerHeight || b.bottom<0) && footer>innerHeight);
 };
 let raf=0;
 const onScroll=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;dockState();setSection();});};
 function setSection(){
   const sections=$$('main section[id], #beta');
   activeSection=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.28).at(-1)?.id||'';
   $$('.main-nav a[href^="#"],.nav-mobile a[href^="#"]').forEach(a=>{
     if(a.hash==='#'+activeSection)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   });
 }
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});onScroll();
 if(!mode.matches){
   const appear=new IntersectionObserver(entries=>{for(const e of entries) if(e.isIntersecting){e.target.classList.add('is-entering');appear.unobserve(e.target);}},{threshold:.12});
   $$('.pain > .wrap,.demo > .wrap,.checks > .wrap,.final > .wrap').forEach(n=>appear.observe(n));
 }
 $$('.nav-mobile a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));
}
function initDocs(){
 document.documentElement.lang=lang;
 $$('[data-lang-content], [data-doc-lang]').forEach(n=>n.hidden=(n.dataset.langContent||n.dataset.docLang)!==lang);
 const title=$('.docs-intro [data-lang-content="'+lang+'"] h1');
 document.title=title.textContent+' · ARGUS Atlas';
 const desc=$('.docs-intro [data-lang-content="'+lang+'"] p');
 $('meta[name=description]').content=desc.textContent;
 const input=$('#docs-search');
 input.placeholder={ru:'Например: обязательный тест',en:'For example: required test',cs:'Například: povinný test'}[lang];
 const fold=v=>v.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const articles=$$('.docs-content > .docs-article');
 const search=()=>{
   const words=fold(input.value).trim().split(/\s+/).filter(Boolean);
   let count=0;
   for(const a of articles){
     const n=$('[data-lang-content="'+lang+'"]',a);
     const text=fold((n?.textContent||'')+' '+a.id);
     a.hidden=!words.every(w=>text.includes(w));
     if(!a.hidden) count++;
   }
   $('#docs-empty').hidden=!(words.length&&!count);
 };
 const topics=$('#docs-topics');
 if(matchMedia('(max-width:767px)').matches)topics.open=false;
 const track=()=>{
   const id=location.hash.slice(1)||'overview';
   $$('#docs-topics a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 };
 const byHash=()=>{
   const target=document.getElementById(location.hash.slice(1));
   if(target?.hidden){input.value='';search();target.scrollIntoView();}
   track();
 };
 input.addEventListener('input',search);
 topics.addEventListener('click',e=>{if(e.target.closest('a')){input.value='';search();if(matchMedia('(max-width:767px)').matches)topics.open=false;}});
 addEventListener('hashchange',byHash);byHash();
}
