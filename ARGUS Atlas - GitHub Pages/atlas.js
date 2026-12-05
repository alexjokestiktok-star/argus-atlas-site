'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const lang = document.documentElement.lang;
const page = document.body.dataset.page;
const langKey = 'atlas-language';
const mode = matchMedia('(prefers-reduced-motion: reduce)');
const routes = {ru:'index.html',en:'en.html',cs:'cz.html'};
try {
  const saved = localStorage.getItem(langKey);
  if (page === 'landing' && /\/$/.test(location.pathname) && saved && routes[saved] && saved !== lang && !location.hash) location.replace('./'+routes[saved]);
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {try {localStorage.setItem(langKey,a.dataset.pick);}catch{}}));
} catch {}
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
  $$('[data-url]').forEach(a=>setLink(a,https(cfg[a.dataset.url])));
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
  const telegram=https(cfg.telegramUrl);
  if(telegram && new URL(telegram).hostname === 't.me') {
    const aside=$('.contact'), trigger=$('[data-contact]'), card=$('#contact-card');
    const toggle=open=>{card.hidden=!open;trigger.setAttribute('aria-expanded',String(open)); if(open) $('[data-contact-close]').focus();else trigger.focus();};
    const show=()=>{if(scrollY >= Math.min($('#demo').offsetTop,document.documentElement.scrollHeight*0.42)-innerHeight*0.4){aside.hidden=false;removeEventListener('scroll',show);}};
    addEventListener('scroll',show,{passive:true});show();
    trigger.addEventListener('click',()=>toggle(card.hidden));
    $('[data-contact-close]').addEventListener('click',()=>toggle(false));
    aside.addEventListener('keydown',e=>{if(e.key==='Escape' && !card.hidden) toggle(false);});
  }
  initForm(cfg);
  initVideo(cfg);
}
function initForm(cfg) {
  const endpoint=https(cfg.formEndpoint);
  if(!endpoint || !cfg.legalName || !cfg.privacyContact) return;
  const form=$('form'), status=$('[data-form-status]'), fields=$('fieldset');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!form.reportValidity() || fields.disabled) return;
    const fd=new FormData(form);
    const body=new URLSearchParams();
    ['email','agent','consent'].forEach(k=>{if(fd.get(k)) body.set(k,fd.get(k));});
    fields.disabled=true;
    try {
      const r=await fetch(endpoint,{method:'POST',body,credentials:'omit',headers:{Accept:'application/json'},redirect:'error',referrerPolicy:'no-referrer'});
      if(!r.ok) throw Error('Request failed');
      form.reset();status.textContent=document.body.dataset.success;
    } catch {status.textContent=document.body.dataset.error;}
    finally {fields.disabled=false;}
  });
  fields.disabled=false;
  $('[data-beta-notice]').hidden=true;
}
function initVideo(cfg) {
  if(typeof cfg.videoId!=='string' || !/^[\w-]{11}$/.test(cfg.videoId)) return;
  const dialog=$('dialog'), modal=$('[data-modal-screen]'), inline=$('[data-inline-screen]');
  const inlinePlay=$('[data-inline-play]');
  const playButtons=$$('[data-watch]');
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
  function showModal(e){opener=e.currentTarget;dialog.showModal();setFrame(modal,0);}
  playButtons.forEach(b=>{b.disabled=false;b.addEventListener('click',showModal);});
  $$('[data-watch-label]').forEach(n=>n.textContent=document.body.dataset.watchText);
  $('[data-player-state]').textContent=document.body.dataset.watchText;
  inlinePlay.disabled=false;inlinePlay.addEventListener('click',()=>setFrame(inline,0));
  const placeholder=$('.placeholder',inline);
  const placeholderLabel=$('strong',placeholder);
  placeholderLabel.textContent=document.body.dataset.watchText;
  const overlay=document.createElement('button');overlay.type='button';overlay.className='poster-play';overlay.textContent=document.body.dataset.watchText;
  overlay.addEventListener('click',()=>setFrame(inline,0));placeholderLabel.replaceWith(overlay);
  $('[data-teaser-label]').textContent=document.body.dataset.watchText;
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
  if(!clip) return;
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
