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
  document.dispatchEvent(new CustomEvent("atlas-public-config", {detail: {live: cfg.officialReleaseApproved === true && cfg.releaseAcceptancePassed === true}}));
  $$('[data-url]').forEach(a=>{const url=https(cfg[a.dataset.url]); if(url){setLink(a,url);if(a.hasAttribute('data-hide-until-video'))a.hidden=true;}else if(a.hidden) a.remove();});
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
  initVideo(cfg);
}
function initVideo(cfg) {
  if(typeof cfg.videoId!=='string' || !/^[\w-]{11}$/.test(cfg.videoId)) return;
  const dialog=$('dialog'), modal=$('[data-modal-screen]'), inline=$('[data-inline-screen]');
  const inlinePlay=$('[data-inline-play]');
  const playButtons=$$('[data-watch], [data-video-anchor]');
  $('.player-controls').hidden=false;
  const topVideo=$('[data-hide-until-video]');
  if(topVideo?.hasAttribute('href'))topVideo.hidden=false;
  const captionNote=$('[data-demo-caption]'); if(captionNote)captionNote.textContent=document.body.dataset.videoCaption;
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
  const posterPlay=$('.poster-toggle',inline);
  if(posterPlay){posterPlay.disabled=false;posterPlay.setAttribute('aria-label',document.body.dataset.watchText);posterPlay.addEventListener('click',()=>setFrame(inline,0));}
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
 let raf=0;
 const onScroll=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;setSection();});};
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

// Official release UI. The date never sets download/access flags.
const ATLAS_RELEASE_ISO = '2026-12-25T00:00:00+01:00';
const ATLAS_RELEASE_MS = Date.parse(ATLAS_RELEASE_ISO);
function atlasReleaseSnapshot(now, confirmed = false) {
  const ms = Math.max(0, ATLAS_RELEASE_MS - now);
  const seconds = Math.ceil(ms / 1000);
  return {
    state: ms > 0 ? 'PRE_RELEASE' : confirmed ? 'RELEASE_LIVE' : 'RELEASE_PENDING',
    parts: [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60],
  };
}
(function prepareReleaseClock() {
  const box = document.querySelector('[data-release-clock]');
  if (!box) return;
  const face = box.querySelector('[data-clock-face]');
  const pending = box.querySelector('[data-clock-pending]');
  const live = box.querySelector('[data-clock-live]');
  const local = box.querySelector('[data-clock-local]');
  const values = [...box.querySelectorAll('[data-tick]')];
  let base = null, confirmed = false, inFlight = false, lastAttempt = -Infinity;
  let previousMono = performance.now(), previousWall = Date.now();
  function render() {
    const mono = performance.now(), wall = Date.now();
    // Some platforms stop their monotonic clock during system sleep.
    if (Math.abs((wall - previousWall) - (mono - previousMono)) > 2500) {
      base = null;
      if (!document.hidden) void sync(true);
    }
    previousMono = mono;
    previousWall = wall;
    const now = base ? base.at + mono - base.mono : wall;
    const {state,parts} = atlasReleaseSnapshot(now, confirmed);
    box.dataset.state = state;
    face.hidden = state !== 'PRE_RELEASE';
    pending.hidden = state !== 'RELEASE_PENDING';
    live.hidden = state !== 'RELEASE_LIVE';
    local.hidden = Boolean(base);
    // Keep changing digits out of live regions; the absolute date is always readable.
    parts.forEach((value,i) => {
      const next = String(value).padStart(2,'0');
      if (values[i].textContent !== next) values[i].textContent = next;
    });
  }
  async function sync(force = false) {
    const mono = performance.now();
    const wall = Date.now();
    if (inFlight || (!force && mono - lastAttempt < 45_000)) return;
    inFlight = true;
    lastAttempt = mono;
    const control = new AbortController();
    const timeout = setTimeout(() => control.abort(), 3500);
    try {
      const url = new URL('./site.config.json',location.href);
      url.searchParams.set('atlas-clock', String(wall));
      const response = await fetch(url,{
        method:'HEAD', cache:'no-store', credentials:'omit', redirect:'error', signal:control.signal,
      });
      const end = performance.now(), rtt = end - mono;
      const date = Date.parse(response.headers.get('Date') || '');
      const age = Number(response.headers.get('Age') || '0');
      const cacheState = (response.headers.get('X-Cache') || '').toUpperCase();
      // Same-origin HTTPS; reject cached/stale samples and unusually slow responses.
      if (location.protocol !== 'https:' || !response.ok || age !== 0 || /HIT|STALE/.test(cacheState) ||
          rtt > 2000 || rtt < 0 || Math.abs(Date.now()-wall-rtt) > 2500 ||
          !Number.isFinite(date) || date < Date.UTC(2026,0,1)) return;
      base = {at: date + rtt/2, mono:end};
    } catch { /* Device time is the visible fallback. */ }
    finally {clearTimeout(timeout); inFlight = false; render();}
  }
  document.addEventListener('atlas-public-config', event => {confirmed = event.detail.live === true; render();});
  document.addEventListener('visibilitychange', () => {if (!document.hidden) {render(); void sync();}});
  window.addEventListener('pageshow', event => {if(event.persisted){render(); void sync();}});
  render();
  void sync();
  setInterval(render, 250);
  setInterval(() => {if (!document.hidden) void sync();}, 12*60*1000);
})();
(function prepareEarlyAccess() {
  const form=document.querySelector('#ea-form');
  if(!form) return;
  const receipt=document.querySelector('[data-ea-receipt]');
  const status=form.querySelector('[data-ea-status]');
  const button=form.querySelector('button[type="submit"]');
  const address=form.elements.namedItem('EMAIL');
  const name=form.elements.namedItem('EA_APP_ALIAS');
  const endpoint=new URL(form.action);
  if(endpoint.protocol!=='https:' || endpoint.hostname!=='2a6cb699.sibforms.com' ||
     endpoint.username || endpoint.password || endpoint.port || endpoint.search || endpoint.hash ||
     !/^\/serve\/[A-Za-z0-9_=-]+\/?$/.test(endpoint.pathname)) return;
  endpoint.searchParams.set('isAjax','1');
  let busy=false, complete=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||complete) return;
    name.value=name.value.trim();
    address.value=address.value.trim().toLowerCase();
    if(!form.reportValidity()) return;
    busy=true;
    button.disabled=true;
    form.setAttribute('aria-busy','true');
    status.textContent=form.dataset.send;
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),18000);
    try{
      const response=await fetch(endpoint,{
        method:'POST', body:new FormData(form), credentials:'omit', cache:'no-store',
        redirect:'error', referrerPolicy:'no-referrer', signal:abort.signal,
      });
      if(!response.ok || !(response.headers.get('Content-Type')||'').includes('application/json')) throw Error('unconfirmed');
      if((await response.json())?.success!==true) throw Error('unconfirmed');
      complete=true;
      form.reset();
      form.hidden=true;
      status.textContent='';
      receipt.hidden=false;
      receipt.focus();
    }catch{status.textContent=form.dataset.fail;}
    finally{
      clearTimeout(timer);
      busy=false;
      form.removeAttribute('aria-busy');
      button.disabled=complete;
    }
  });
  button.disabled=false;
})();
