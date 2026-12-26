// Renderer-only package for Codex Tweaks v3. No network or OS access.
// The desktop client owns the transcript. Only remove its rows from layout.
const KEY = 'ct-message-bin.v1.';
const HIDE = 'data-ctmb-hidden';
const PANE = '.thread-scroll-container,[data-thread-find-target="conversation"]';
const TURN = '[data-turn-key],[data-chatgpt-conversation-turn-id],[data-content-search-turn-key],[data-thread-row-key]';
const REPLY_TURN = '[data-turn-key],[data-chatgpt-conversation-turn-id],[data-content-search-turn-key],[data-talvt-turn-state]';
const STEPS = '[data-workflow-step],[data-turn-disclosure-button],[data-turn-activity-targets],[data-turn-activity],[data-chatgpt-agent-activity]';
const UNIT = '[data-content-search-unit-key],[data-chatgpt-search-unit-key]';
const USER = '[data-user-message-bubble],.bg-user-message,[data-message-author-role="user"]';
const PROMPT = USER+',[data-content-search-unit-key$=":user"],[data-chatgpt-search-unit-key$=":user"]';
const BOT = '[data-markdown-text-style="assistant-message"],[data-response-body],[data-local-conversation-final-assistant],[data-chatgpt-assistant-response],[data-message-author-role="assistant"]';
const BODIES = USER+','+BOT;
const EXCLUDE = 'nav,aside[role="navigation"],pre,code,form,[contenteditable="true"],[role="textbox"],dialog,[data-chatgpt-composer],[data-ctmb-owned]';
const el = (tag, cls, label) => {
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(label!=null)n.textContent=label;
  return n;
};
const all=(n,s)=>Array.from(n.querySelectorAll(s));
const data=(n,key)=>n?.getAttribute('data-'+key)?.trim() || '';
const own=n=>{n.setAttribute('data-ctmb-owned','');return n;};
function stamp(source) {
  // Opaque local lookup index. The input is normally a platform message ID.
  let a=0x811c9dc5,b=0x85ebca6b,c=0xc2b2ae35,d=0x27d4eb2f;
  for(let i=0;i<source.length;i++){
    const k=source.charCodeAt(i);
    a=Math.imul(a^k,0x01000193);b=Math.imul(b^(k+i),0x5bd1e995);
    c=Math.imul(c^(k+a),0x85ebca6b);d=Math.imul(d^(k+b),0xc2b2ae35);
  }
  return [a,b,c,d].map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
function nextMonth(t) {
  const n=new Date(t), day=n.getDate();
  n.setDate(1); n.setMonth(n.getMonth()+1);
  n.setDate(Math.min(day,new Date(n.getFullYear(),n.getMonth()+1,0).getDate()));
  return +n;
}
function date(t){
  const v=new Date(t), p=s=>String(s).padStart(2,'0');
  return v.getFullYear()+'年'+(v.getMonth()+1)+'月'+v.getDate()+'日 '+p(v.getHours())+':'+p(v.getMinutes());
}
function icon(name){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:16,height:16,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
  path.setAttribute('d',({
    bin:'M4 6h16M9 6V4q0-1 1-1h4q1 0 1 1v2M6 6l1 13q0 2 2 2h6q2 0 2-2l1-13M10 10v7m4-7v7',
    close:'M6 6l12 12M6 18 18 6',
    undo:'M4 4v7h7M4 10a8 8 0 1 1 1 7'
  })[name]);svg.append(path);return svg;
}
function button(name,cls,fn,glyph,caption=name) {
  const b=own(el('button','ctmb-control '+cls));
  b.setAttribute('aria-label',name);b.type='button';b.title=name;
  if(glyph)b.append(icon(glyph));
  if(caption)b.append(el('span','',caption));
  for(const evt of ['pointerdown','mousedown','keydown','keyup','dblclick'])b.addEventListener(evt,e=>e.stopPropagation());
  b.addEventListener('click', e=>{e.stopPropagation();e.preventDefault();if(e.isTrusted&&!b.disabled)fn(b);});
  return b;
}
function makeBinArt(button) {
  const doc = button.ownerDocument;
  const ns = 'http://www.w3.org/2000/svg';
  const prefix = 'bin-' + Math.random().toString(36).slice(2) + '-';
  function el(parent, name, attrs) {
    const node = doc.createElementNS(ns, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    parent.appendChild(node);
    return node;
  }
  const svg = el(button, 'svg', {
    width: 64, height: 72, viewBox: '0 0 64 72',
    'aria-hidden': 'true', focusable: 'false'
  });
  svg.style.cssText = 'display:block;width:64px;height:72px;flex:none;overflow:visible;pointer-events:none';
  const defs = el(svg, 'defs', {});
  function paint(name, coords, stops, radial = false) {
    const id = prefix + name;
    const def = el(defs, radial ? 'radialGradient' : 'linearGradient', { id, ...coords });
    for (const [offset, color, opacity = 1] of stops) {
      el(def, 'stop', { offset, 'stop-color': color, 'stop-opacity': opacity });
    }
    return 'url(#' + id + ')';
  }
  const vertical = { x1: 0, x2: 0, y1: 0, y2: 1 };
  const enamel = paint('coat', {}, [
    [0,'#520713'],[.055,'#900f20'],[.145,'#dc2832'],[.21,'#fa4843'],
    [.29,'#e01c27'],[.48,'#bc0c1d'],[.73,'#8e0614'],[.88,'#620311'],
    [.958,'#a91a25'],[1,'#510513']
  ]);
  const shine = paint('glaze', vertical, [
    [0,'#28000c',.73],[.15,'#60000a',.22],[.24,'#ffb9a2',.13],
    [.45,'#ff8d71',0],[.82,'#42020c',.05],[1,'#23000b',.62]
  ]);
  const metal = paint('metal', {}, [
    [0,'#42282b'],[.065,'#c8a39b'],[.135,'#ffede0'],[.19,'#fffefd'],
    [.28,'#c6a3a0'],[.37,'#f3d9ce'],[.55,'#a48986'],[.77,'#5e4244'],
    [.91,'#bc9894'],[.96,'#f1ded1'],[1,'#473134']
  ]);
  const inner = paint('inner', vertical, [
    [0,'#a34741'],[.14,'#692027'],[.39,'#370c14'],[.83,'#19060c'],[1,'#30060f']
  ]);
  const lidPaint = paint('lid', { x1: .25, x2: .57, y1: 0, y2: 1 }, [
    [0,'#ff8172'],[.24,'#f3383b'],[.64,'#cc1221'],[1,'#8f0615']
  ]);
  const shade = paint('shade', {}, [
    [0,'#1b070c',.48],[.6,'#260710',.26],[1,'#280910',0]
  ], true);
  const oval = (g, cx, cy, rx, ry, fill, extra = {}) =>
    el(g, 'ellipse', { cx, cy, rx, ry, fill, ...extra });
  const path = (g, d, fill, extra = {}) => el(g, 'path', { d, fill, ...extra });
  const line = (g, d, stroke, width, opacity = 1) =>
    path(g, d, 'none', { stroke, 'stroke-width': width, 'stroke-linecap': 'round', opacity });
  const shadow = oval(svg, 33, 65, 26, 6.8, shade);
  const bin = el(svg, 'g', {});
  oval(bin, 32, 61.7, 17.7, 5, '#42050e');
  path(bin, 'M14 59.2L14.3 62C15.4 68.1 48.8 68.1 49.7 62L50 59.2Z', metal);
  const body = 'M10.9 29.6L14.1 60.6C14.9 66.7 49.1 66.7 49.9 60.6L53.1 29.6Z';
  path(bin, body, enamel, { stroke: '#630812', 'stroke-width': .7 });
  for (const t of [-.935, -.76, -.53, -.27, 0, .27, .53, .76, .935]) {
    const curve = Math.sqrt(1 - t*t);
    const x1 = 32 + 20.3*t, x2 = 32 + 17.7*t;
    const y1 = 32.5 + 6.3*curve, y2 = 59 + 3.7*curve;
    const width = 1.05 + 1.65*curve;
    const stroke = dx => 'M' + (x1+dx) + ' ' + y1 + 'L' + (x2+dx*.86) + ' ' + y2;
    line(bin, stroke(0), '#4e0011', width, .32);
    line(bin, stroke(-width*.4), '#53010b', .7, .4);
    line(bin, stroke(width*.48), '#ff9682', .85, .51);
    line(bin, stroke(-width*.65), '#ffb999', .42, .42);
  }
  path(bin, body, shine);
  line(bin, 'M16 36.2L18.2 60', '#fff1d9', 1.15, .26);
  line(bin, 'M50.8 35.7L48.2 60.1', '#ffaba0', .8, .36);
  line(bin, 'M14.5 59.7C17.1 65 47 65 49.5 59.7', '#ff745f', .7, .55);
  path(bin, 'M10.1 29.6V31.2C11 40 53 40 53.9 31.2V29.6Z', enamel,
       { stroke: '#55040f', 'stroke-width': .75 });
  oval(bin, 32, 30, 21.9, 6.85, metal, { stroke: '#610c18', 'stroke-width': .65 });
  const mouth = oval(bin, 32, 30, 20, 5.45, inner, { stroke: '#490c13', 'stroke-width': .65 });
  line(bin, 'M15.1 29.2C21.2 24.5 42.7 24.7 49.2 29.1', '#ff9e88', .65, .34);
  const paper = el(bin, 'g', {});
  path(paper, 'M21 32L23 27L28 25L31 26L34 24L41 26L44 31L40 34.6Q32 36.4 24 34Z',
       '#f5efdf', { stroke: '#a5887f', 'stroke-width': .5, 'stroke-linejoin': 'round' });
  path(paper, 'M21 32L27 30L28 25L31 31L34 24L38 30L41 26L44 31L40 34.6Q31 36 24 34Z', '#c6b9ae');
  path(paper, 'M27 30L31 31L35 34L24 34ZM38 30L41 26L42 31L34 33Z', '#fffdf4');
  path(paper, 'M31 31L38 30L35 34ZM21 32L27 30L24 34Z', '#998682');
  line(bin, 'M12 30C12 37.25 52 37.25 52 30', metal, 1.1);
  line(bin, 'M12 32C15.2 36.1 29.5 36.1 34 36.1', '#fff7eb', .63, .89);
  const lidShade = oval(bin, 32, 31, 21.7, 6.5, '#25030a', { opacity: .42 });
  const lid = el(bin, 'g', {});
  path(lid, 'M9.6 26.5V29.1C10.5 37.9 53.5 37.9 54.4 29.1V26.5Z', metal,
       { stroke: '#560514', 'stroke-width': .8 });
  path(lid, 'M9.6 26.6C10 24 14 23 16 21.7C22 18 42 18 48 21.7C50 23 54 24 54.4 26.6C53.5 35.6 10.5 35.6 9.6 26.6Z',
       enamel, { stroke: '#730714', 'stroke-width': .65 });
  oval(lid, 32, 24, 18.7, 5.25, lidPaint, { stroke: '#f04c47', 'stroke-width': .65 });
  line(lid, 'M14 23.6C17.3 20.5 25 19.5 35 19.4', '#ffcab2', .9, .86);
  line(lid, 'M11 27.5C15 32.4 36 32.9 43 31.6', '#ff9283', .75, .88);
  line(lid, 'M16 24.3C20 29.4 43 29.4 48 24.3', '#6b0210', .95, .59);
  oval(lid, 32, 23, 10.6, 2.4, shade);
  path(lid, 'M24.4 22.5L25.1 17Q25.5 14.5 28.5 14.3H35.5Q38.5 14.5 38.9 17L39.6 22.5H36.4L35.9 18.5Q35.8 17.8 34.8 17.8H29.2Q28.2 17.8 28.1 18.5L27.6 22.5Z',
       enamel, { stroke: '#660613', 'stroke-width': .8, 'stroke-linejoin': 'round' });
  line(lid, 'M25.8 19.2L26.2 16.8Q26.7 15.3 29 15.25H35.4', '#ffc2ab', .84);
  oval(lid, 26, 22.5, 2.85, .95, metal);
  oval(lid, 38, 22.5, 2.85, .95, metal);
  const underside = el(lid, 'g', {});
  oval(underside, 32, 28.9, 21.8, 6.2, metal);
  oval(underside, 32, 28.9, 20.6, 5.35, inner);
  oval(underside, 32, 29.3, 16.4, 3.65, '#84232a', { stroke: '#c45448', 'stroke-width': .6 });
  line(underside, 'M17 30C21 32.9 42 33.2 47 30', '#fc8172', .55, .74);
  oval(bin, 10.9, 28.6, 2.8, 2.55, metal, { stroke: '#6b0d16', 'stroke-width': .7 });
  oval(bin, 10.9, 28.6, 1.25, 1.18, '#810f17');
  oval(bin, 10.5, 28.1, .55, .48, '#ffc7a7');

  let lastOpen, lastImpact, lastFill, lastTint;
  function pose(open, impact, fill, tint) {
    open = Math.min(1, Math.max(0, open || 0));
    impact = Math.min(1, Math.max(-1, impact || 0));
    if (open !== lastOpen) {
      const angle = open * Math.PI / 2;
      const s = Math.sin(angle), c = Math.cos(angle);
      lid.setAttribute('transform', 'translate(10.9 28.6) matrix(' +
        [c, -.56*s, .655*s, .12 + .88*c, 0, 0].join(' ') + ') translate(-10.9 -28.6)');
      underside.setAttribute('opacity', Math.min(1, Math.max(0, (open - .34) * 3)));
      lidShade.setAttribute('opacity', .42 * Math.max(0, 1 - 3*open));
      lastOpen = open;
    }
    if (impact !== lastImpact) {
      bin.setAttribute('transform', 'translate(32 65) rotate(' + (impact*2.1) +
        ') scale(' + (1+.024*impact) + ' ' + (1-.052*impact) + ') translate(-32 -65)');
      shadow.setAttribute('rx', 26 + impact);
      lastImpact = impact;
    }
    if(tint&&lastTint!==tint){
      const shades=[.96,.76,1.12,.58];
      for(let i=0;i<shades.length;i++){
        const rgb=tint.map(c=>Math.min(255,Math.round(c*shades[i]+(i===2?24:0))));
        paper.children[i].setAttribute('fill','rgb('+rgb.join(',')+')');
      }
      lastTint=tint;
    }
    if (!!fill !== lastFill) {
      paper.setAttribute('display', fill ? 'inline' : 'none');
      lastFill = !!fill;
    }
  }
  pose(0, 0, false);
  return { pose, mouth };
}

const dockStyle = `
button.ctmb-bin[data-ctmb-bin]{
  position:relative!important;z-index:2;box-sizing:border-box;overflow:visible!important;
  padding:0!important;margin:0 0 0 var(--ctmb-gap,5px)!important;border:0!important;gap:0;line-height:0;
  width:26px!important;height:29.25px!important;flex:0 0 26px!important;align-self:center;
  min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;
  background:transparent!important;box-shadow:none;border-radius:11px;touch-action:manipulation;
  -webkit-app-region:no-drag;isolation:isolate;
}
button.ctmb-bin[data-ctmb-bin]>svg{
  display:block!important;width:100%!important;height:100%!important;overflow:visible!important;
  max-width:none!important;max-height:none!important;pointer-events:none;
}
button.ctmb-bin[data-ctmb-bin]:hover>svg{filter:brightness(1.09) saturate(1.07)}
button.ctmb-bin[data-ctmb-bin]:active>svg{filter:brightness(.93)}
button.ctmb-bin[data-ctmb-bin][hidden],.ctmb-bin>.ctmb-count[hidden]{display:none!important}
.ctmb-bin>.ctmb-count{
  position:absolute;right:0;top:0;pointer-events:none;display:grid;place-items:center;
  box-sizing:border-box;min-width:12px;height:12px;padding:0 2px;border-radius:7px;
  color:#fff;background:#b51129;box-shadow:0 0 0 1px var(--surface);
  font:600 8px/1 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums;letter-spacing:0;
}
[data-ctmb-title-fit]{flex:0 1 auto!important;min-width:0!important;width:fit-content!important;max-width:calc(100% - 36px)!important}
[data-ctmb-title-line]{display:flex!important;align-items:center!important;min-width:0}
button.ctmb-bin[data-ctmb-push]{margin-right:auto!important}
button.ctmb-bin[data-ctmb-gapless]{margin-left:0!important}
`;

const TITLE_HEADERS='[data-app-shell-page-header],[data-app-shell-inline-page-header],[data-app-shell-main-titlebar],[data-app-shell-panel-header],header,[role="toolbar"]';
const TAB_PANEL='[data-app-shell-tab-panel-controller],[role="tabpanel"]';
const TAB_NODE='[data-app-shell-tab-controller],[role="tab"]';
function titleFor(port){
  const viewport=port.getBoundingClientRect();
  if(viewport.width<40||port.closest('[inert],[aria-hidden=true],[hidden]'))return null;
  const eligible=node=>{
    if(!node||node.closest('[data-ctmb-owned],[inert],[hidden],[aria-hidden=true],nav,[role="navigation"],[data-app-action-sidebar-thread-id]'))return false;
    if(port.contains(node)&&!node.closest('[data-app-shell-inline-page-header]'))return false;
    const r=node.getBoundingClientRect();
    return r.width>0&&r.height>0&&r.bottom>0&&r.left>=viewport.left-18&&
      r.left<viewport.right-12&&r.top<Math.max(122,viewport.top+40);
  };
  const tab=n=>n?.closest('[data-app-shell-tab-controller]')||n;
  // A side tab and its panel may be rendered by separate portal roots.
  const panel=port.closest(TAB_PANEL);
  if(panel){
    const labelled=document.getElementById(panel.getAttribute('aria-labelledby')||'');
    if(labelled&&labelled.closest(TAB_NODE)&&eligible(tab(labelled)))return tab(labelled);
    const id=data(panel,'tab-id'),controller=data(panel,'app-shell-tab-panel-controller');
    if(id){
      const match=all(document,'[data-app-shell-tab-controller][data-tab-id]').find(n=>
        data(n,'tab-id')===id&&(!controller||data(n,'app-shell-tab-controller')===controller)&&eligible(n));
      if(match)return match;
    }
  }
  const choose=scope=>{
    for(const selector of [
      '[data-chat-title-menu]','[role="tab"][aria-selected=true]','[data-app-shell-tab-controller][data-state="active"]',
      '[data-thread-title-trigger],[data-conversation-title],[data-thread-title]',
      'button[aria-haspopup=menu],[role=button][aria-haspopup=menu]',
      'h1,h2,[role=heading],button,[role=button],.truncate'
    ]){
      for(const n of all(scope,selector)){
        if(!eligible(n)||n.closest('aside,[data-app-shell-tab-actions],[data-app-shell-tab-close-button]'))continue;
        if(n.matches(TAB_NODE))return tab(n);
        if(!n.matches('[data-chat-title-menu]')&&!n.textContent.replace(/[\s+×›<>·⋯.＋…•]/gu,''))continue;
        if(n.closest('[role=tab],[data-app-shell-tab-controller]'))continue;
        const action=n.closest('button,[role=button]');
        return action&&scope.contains(action)?action:n;
      }
    }
    // Some hosts expose a plain text title directly in the header.
    return [...scope.childNodes].find(n=>n.nodeType===3&&n.textContent.trim())||null;
  };
  for(const n of all(document,'[data-chat-title-menu]'))if(eligible(n))return n.closest('button,[role=button]')||n;
  for(const h of all(document,'[data-app-shell-page-header],[data-app-shell-inline-page-header],[data-app-shell-panel-header],[data-app-shell-main-titlebar],header,[role="toolbar"]')){
    if(port.contains(h)&&!h.hasAttribute('data-app-shell-inline-page-header'))continue;
    if(h.closest('nav,aside,[role=navigation],[aria-hidden=true],[inert],[hidden]'))continue;
    const r=h.getBoundingClientRect();
    if(!r.width||!r.height||r.bottom<0||r.top>Math.max(122,viewport.top+40)||r.right<=viewport.left||r.left>=viewport.right)continue;
    const chosen=choose(h);
    if(chosen&&(!chosen.parentElement.closest('[data-ctmb-owned]')))return chosen;
  }
  return null;
}
function makeDock(pane, onClick) {
  const b=button('回收箱','ctmb-bin',onClick,null,'');
  b.setAttribute('data-ctmb-bin','');
  b.hidden=true;
  const art=makeBinArt(b);
  const badge=el('span','ctmb-count');
  badge.setAttribute('aria-hidden','true');
  b.append(badge);
  const port=pane.matches('.thread-scroll-container')?pane:
    pane.querySelector('.thread-scroll-container')||pane.closest('.thread-scroll-container')||pane;
  let dead=false,frame=0,count=-1,opened=0,kick=0,bottom=0,anchor=null,host=null;
  const schedule=()=>{
    if(!dead&&!frame)frame=requestAnimationFrame(()=>{frame=0;update();});
  };
  const observer=new ResizeObserver(schedule);
  observer.observe(port);
  function unbind(){
    if(anchor?.nodeType===1)anchor.removeAttribute('data-ctmb-title-fit');
    if(host){
      host.removeAttribute('data-ctmb-title-line');
      observer.unobserve(host);
    }
    anchor=host=null;
  }
  function update(){
    if(dead)return;
    const next=pane.isConnected?titleFor(port):null;
    if(!next){
      unbind();b.hidden=true;
      if(!b.isConnected)document.body.append(b);
      return;
    }
    if(anchor!==next||host!==next.parentElement||b.previousSibling!==next){
      unbind();
      anchor=next;host=next.parentElement;
      const css=getComputedStyle(host),gap=parseFloat(css.columnGap)||0;
      const fill=css.justifyContent==='space-between';
      b.toggleAttribute('data-ctmb-gapless',gap>=4);
      b.toggleAttribute('data-ctmb-push',fill);
      if(!/flex|grid/.test(css.display))host.setAttribute('data-ctmb-title-line','');
      if(next.nodeType===1&&!next.matches(TAB_NODE)){
        next.setAttribute('data-ctmb-title-fit','');
      }
      if(next.nextSibling!==b)host.insertBefore(b,next.nextSibling);
      observer.observe(host);
    }
    b.hidden=false;
  }
  function edge(){
    const r=port.getBoundingClientRect();
    bottom=Math.min(innerHeight,r.bottom);
    for(const f of all(port,'[data-thread-scroll-footer],[class*="ComposerChrome-"],[data-chatgpt-composer],[data-thread-composer-backdrop],[class*="ComposerLayoutBody-"]')){
      const rect=f.getBoundingClientRect();
      if(rect.height>=5&&rect.top>r.top+32&&rect.width>=r.width*.32)bottom=Math.min(bottom,rect.top);
    }
    return bottom;
  }
  let pending=0,displayed=-1,paperTint;
  function pose(open,impact,inFlight=0) {
    if(dead)return;
    opened=open; kick=impact;pending=inFlight;
    const total=Math.max(0,count-pending);
    if(displayed!==total){
      displayed=total;
      badge.hidden=!total;
      badge.textContent=total>99?'99+':String(total);
    }
    art.pose(open,impact,total>0,paperTint);
  }
  function setCount(n) {
    n=Math.max(0,Math.floor(Number(n)||0));
    if (dead||count===n) return;
    count=n;
    const label='消息回收箱（仅本机）'+(n?'，'+n+' 条':'');
    b.title=label;
    b.setAttribute('aria-description',label);
    pose(opened,kick,pending);
  }
  function dispose() {
    if (dead) return;
    dead=true;
    if (frame) cancelAnimationFrame(frame);
    unbind();observer.disconnect();
    window.removeEventListener('resize',schedule);
    window.visualViewport?.removeEventListener('resize',schedule);
    b.remove();
  }
  window.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  setCount(0);update();
  return {button:b, port, art, update, schedule, setCount, pose, dispose, edge,
    setPaper(tint){paperTint=tint;}};
}

const clamp01=t=>Math.max(0,Math.min(1,t));
const ease=t=>(t=clamp01(t))*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;

// Resolve the painted bubble before its row disappears. Compositing a single
// pixel handles translucent theme colours, including color-mix and OKLCH.
function paperColour(body,role){
  const sample=el('canvas');
  sample.width=sample.height=1;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  let bubble=body;
  if(role==='user')bubble=body.querySelector('.bg-user-message,[data-user-message-bubble]')||body;
  const layers=[];
  for(let n=bubble;n;n=n.parentElement){
    const s=getComputedStyle(n);
    if(s.backgroundImage.includes('gradient(')){
      const stops=s.backgroundImage.match(/(?:rgba?|hsla?|oklch|oklab|color)\([^()]+\)/g);
      if(stops?.length){
        const g=ctx.createLinearGradient(0,0,1,0);
        stops.forEach((col,i)=>g.addColorStop(i/Math.max(1,stops.length-1),col));
        layers.push(g);
      }
    }
    layers.push(s.backgroundColor);
    if(/^rgb\(/.test(s.backgroundColor))break;
  }
  const scheme=getComputedStyle(body).colorScheme;
  ctx.fillStyle=(scheme==='dark'||(scheme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches))?'#28292d':'#fff';
  ctx.fillRect(0,0,1,1);
  for(const colour of layers.reverse()){ctx.fillStyle=colour;ctx.fillRect(0,0,1,1);}
  return [...ctx.getImageData(0,0,1,1).data.slice(0,3)];
}

// Copy only visible glyphs, using their line boxes. The ink lives in memory
// for one animation. No serialization, window capture or network resources.
function paperInk({body,role,bodies},port,edge){
  const clip=port.getBoundingClientRect();
  const visible=(bodies||[body]).map(n=>({node:n,box:n.getBoundingClientRect()}))
    .filter(({box:b})=>b.width&&b.height&&b.bottom>clip.top&&b.top<Math.min(edge,clip.bottom));
  if(!visible.length)return;
  const r={left:Math.min(...visible.map(v=>v.box.left)),right:Math.max(...visible.map(v=>v.box.right)),
    top:Math.min(...visible.map(v=>v.box.top)),bottom:Math.max(...visible.map(v=>v.box.bottom))};
  const pad=role==='user'?2:10;
  const left=Math.max(clip.left,0,r.left-pad), right=Math.min(clip.right,innerWidth,r.right+pad);
  const bottom=Math.min(clip.bottom,innerHeight,edge,r.bottom+pad);
  const top=Math.max(clip.top,0,r.top-pad,bottom-740);
  if(right-left<4||bottom-top<3)return;
  const width=Math.max(right-left,45),height=Math.max(bottom-top,34);
  const cx=(left+right)/2,cy=(top+bottom)/2;
  const sheet=el('canvas'),scale=Math.min(2,Math.sqrt(820000/(width*height)));
  sheet.width=Math.ceil(width*scale);sheet.height=Math.ceil(height*scale);
  const ctx=sheet.getContext('2d',{willReadFrequently:true});
  const tint=paperColour(body,role);
  ctx.fillStyle='rgb('+tint.join(',')+')';
  ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.scale(scale,scale);
  ctx.translate(width/2-cx,height/2-cy);
  ctx.textBaseline='middle';
  const range=document.createRange();
  let drawn=0,visited=0;
  for(const {node,box} of visible){
    if(box.bottom<=top||box.top>=bottom)continue;
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    for(let n;visited++<900&&(n=walker.nextNode());){
      const p=n.parentElement;
      if(!n.data.trim()||p.closest('[data-ctmb-owned],button,[aria-hidden=true],.sr-only,svg,style,script'))continue;
      range.selectNodeContents(n);
      const box=range.getBoundingClientRect();
      if(box.bottom<=top||box.top>=bottom||box.width===0)continue;
      const style=getComputedStyle(p);
      if(style.visibility!=='visible'||+style.opacity===0)continue;
      const fontSize=parseFloat(style.fontSize)||15;
      ctx.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      ctx.fillStyle=style.color;
      const lines=range.getClientRects();
      // Locate the displayed substrings using the layout engine's own line breaks.
      let start=0;
      for(let k=0;k<lines.length&&drawn<240;k++){
        const line=lines[k];
        if(line.top>=bottom)break;
        if(line.width<.5||line.bottom<=top)continue;
        const caret=x=>document.caretPositionFromPoint?.(x,line.top+line.height*.5)
          ||document.caretRangeFromPoint?.(x,line.top+line.height*.5);
        const offset=v=>(v?.offsetNode||v?.startContainer)===n?(v.offset??v.startOffset):null;
        let end=n.length;
        if(lines.length>1){
          const a=offset(caret(line.left+.1)), b=offset(caret(line.right-.1));
          if(a!=null&&b!=null&&a!==b){start=Math.min(a,b);end=Math.max(a,b);}
          else if(k<lines.length-1){
            const estimate=Math.max(1,Math.round(line.width/fontSize));
            end=Math.min(n.length,start+estimate*3);
            let lo=start+1,hi=end;
            while(lo<hi){
              const mid=Math.ceil((lo+hi)/2);
              if(ctx.measureText(n.data.substring(start,mid)).width>line.width+.5)hi=mid-1;
              else lo=mid;
            }
            end=lo;
          }
        }
        const text=n.data.substring(start,Math.min(start+2000,end)).replace(/[\r\n\t]/g,' ');
        if(text.trim()) {
          ctx.fillText(text,line.left,line.top+.5*line.height+fontSize*.035,line.width+.5);
          drawn++;
        }
        start=end;
      }
      if(drawn>=240)break;
    }
    if(drawn>=240||visited>=900)break;
  }
  if(!drawn){
    ctx.fillStyle='#b8bbbf';
    for(let i=0;i<3;i++)ctx.fillRect(left+10,cy-8+7*i,(width-20)*[.72,.88,.5][i],2);
  }
  const ink=ctx.getImageData(0,0,sheet.width,sheet.height);
  sheet.width=0;
  return {width,height,cx,cy,ink,tint};
}

// Each vertex keeps a point on the original page and a point on a rumpled
// closed surface. Shared seam vertices keep the ball watertight as it turns.
function paperMesh({width:w,height:h,ink,tint},canvas){
  const [red,green,blue]=tint;
  const cols=24,rows=16,points=[],faces=[],pi=Math.PI;
  const random=()=>Math.random()-.5;
  const fold=(t)=>Math.asin(Math.sin(t))*2/pi;
  const phase=Math.random()*pi;
  for(let j=0;j<=rows;j++){
    for(let i=0;i<=cols;i++){
      const u=(i+(i&&i<cols?.64*random():0))/cols;
      const v=(j+(j&&j<rows?.66*random():0))/rows;
      const x=u*2-1,y=v*2-1;
      const ridge=fold(x*16+Math.sin(y*6)+phase)*.6+fold(y*13-x*6)*.5+.55*random();
      const a=x*pi+.28*Math.sin(y*6)+.12*random(),b=y*pi*.5;
      const radius=.89+ridge*.13+.21*random();
      const q={
        u:u*(ink.width-1),v:v*(ink.height-1),x,y,ridge,
        ax:Math.sin(a)*Math.cos(b)*radius,ay:Math.sin(b)*radius*.93,az:Math.cos(a)*Math.cos(b)*radius,
        dx:random(),dy:random(),px:0,py:0,pz:0
      };
      const seam=i===cols?points[points.length-cols]:j===0?points[0]:j===rows?points[rows*(cols+1)]:null;
      if(seam){q.ax=seam.ax;q.ay=seam.ay;q.az=seam.az;}
      points.push(q);
      if(i&&j){
        const n=points.length-1,A=points[n-cols-2],B=points[n-cols-1],C=points[n-1];
        if(random()>0)faces.push(A,B,C,B,q,C);else faces.push(A,B,q,A,q,C);
      }
    }
  }
  const ctx=canvas.getContext('2d',{alpha:true});
  const tex=ink.data, stride=ink.width;
  let stage=-1,W,H,rgba,pixels,depth;
  function size(index,width,height){
    if(index===stage)return;
    stage=index;
    W=canvas.width=Math.ceil(width);H=canvas.height=Math.ceil(height);
    rgba=ctx.createImageData(W,H);pixels=new Uint32Array(rgba.data.buffer);
    depth=new Float32Array(W*H);
  }
  // A small depth buffer resolves interleaved folds. Shading comes from the
  // normal of each facet, with cool shadows and darkening inside the creases.
  function triangle(a,b,c,folded,contrast,rad){
    const dx=b.px-a.px,dy=b.py-a.py,ex=c.px-a.px,ey=c.py-a.py;
    const dz=b.pz-a.pz,ez=c.pz-a.pz;
    const det=dx*ey-ex*dy;
    if(Math.abs(det)<.005)return;
    const l=Math.max(0,Math.ceil(Math.min(a.px,b.px,c.px)));
    const r=Math.min(W-1,Math.floor(Math.max(a.px,b.px,c.px)));
    const t=Math.max(0,Math.ceil(Math.min(a.py,b.py,c.py)));
    const bottom=Math.min(H-1,Math.floor(Math.max(a.py,b.py,c.py)));
    const nx=(dy*ez-dz*ey)/det,ny=(dz*ex-dx*ez)/det;
    const lambert=(.74-.4*nx-.54*ny)/Math.sqrt(nx*nx+ny*ny+1);
    const cavity=(a.ridge+b.ridge+c.ridge)/3;
    const facing=(a.pz+b.pz+c.pz)/(3*rad);
    const light=lerp(1,.718+.36*lambert+.082*cavity+folded*.096*(facing-.38),contrast);
    const inkWeight=det<0?0:1-.82*folded;
    const bu=ey/det,bv=-ex/det,cu=-dy/det,cv=dx/det;
    const du=b.u-a.u,dv=b.v-a.v,eu=c.u-a.u,ev=c.v-a.v;
    const shine=Math.max(0,light-.89)*88*contrast;
    const baseR=red*(1-inkWeight),baseG=green*(1-inkWeight),baseB=blue*(1-inkWeight);
    for(let y=t;y<=bottom;y++){
      let f=(l-a.px)*bu+(y-a.py)*bv,g=(l-a.px)*cu+(y-a.py)*cv;
      for(let x=l,k=y*W+l;x<=r;x++,k++,f+=bu,g+=cu){
        if(f<-.00001||g<-.00001||f+g>1.00001)continue;
        const z=a.pz+dz*f+ez*g;
        if(z<=depth[k])continue;
        depth[k]=z;
        const u=(a.u+du*f+eu*g+.5)|0,v=(a.v+dv*f+ev*g+.5)|0;
        const idx=(v*stride+u)*4;
        const R=Math.min(255,light*(baseR+tex[idx]*inkWeight)+shine)|0;
        const G=Math.min(255,light*(baseG+tex[idx+1]*inkWeight)+shine)|0;
        const B=Math.min(255,light*(baseB+tex[idx+2]*inkWeight)+shine)|0;
        pixels[k]=0xff000000|(B<<16)|(G<<8)|R;
      }
    }
  }
  return (time,fly,rad)=>{
    const pinch=ease(time/.91),gather=ease((time-.11)/.89);
    const round=ease((time-.36)/.64),wrinkle=Math.sin(time*pi);
    const yaw=.52*pinch+fly*8.2,pitch=-.32*gather-fly*5.6,roll=-.082*wrinkle+.32*round+fly*2.6;
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch),cc=Math.cos(roll),sc=Math.sin(roll);
    let extentX=1,extentY=1;
    for(const q of points){
      // Crimp the two sides at different rates, then gather the corners under.
      const corner=q.x*q.y;
      const x=lerp(q.x*lerp(w*.5,rad,pinch)*(1-.31*wrinkle*q.y*q.y)
        +wrinkle*(q.dx*11+q.ridge*7+corner*9),q.ax*rad,round);
      const y=lerp(q.y*lerp(h*.5,rad,gather)*(1-.36*wrinkle*q.x*q.x)
        +wrinkle*(q.dy*12-q.ridge*4+Math.sin(8*q.x+q.y)*6),q.ay*rad,round);
      const z=lerp(wrinkle*(q.ridge*19+10-26*(q.x*q.x+q.y*q.y)+6*corner),q.az*rad,round);
      const a=x*ca+z*sa,b=z*ca-x*sa,c=y*cb-b*sb;
      const depth=y*sb+b*cb;
      const lens=1/(1-depth/Math.max(550,w,h));
      q.px=lens*(a*cc-c*sc);q.py=lens*(a*sc+c*cc);q.pz=depth;
      extentX=Math.max(extentX,Math.abs(q.px));extentY=Math.max(extentY,Math.abs(q.py));
    }
    // Reuse the buffers. Only switch resolution as the page contracts.
    if(time<.4) {
      const ratio=Math.min(1.55,Math.sqrt(300000/((w+48)*(h+48))));
      size(0,(w+48)*ratio,(h+48)*ratio);
    }else if(time<.73)size(1,Math.min(540,w*.86+92),Math.min(425,h+84));
    else size(2,168,168);
    const scale=Math.min((W-3)/(extentX*2),(H-3)/(extentY*2),3.25);
    const cw=W/scale,ch=H/scale;
    for(const p of points){
      p.px=p.px*scale+W*.5;p.py=p.py*scale+H*.5;p.pz*=scale;
    }
    pixels.fill(0);depth.fill(-Infinity);
    const contrast=ease(time*2.65);
    for(let i=0;i<faces.length;i+=3)triangle(faces[i],faces[i+1],faces[i+2],round,contrast,rad*scale);
    ctx.putImageData(rgba,0,0);
    return {cw,ch};
  };
}

// Animate only the elements following the deleted item. The previous message
// stays in normal flow and is never transformed while keepPlace measures it.
function reflowRows(item,place){
  const {port,before}=place;
  if(!before)return [];
  const limit=port.getBoundingClientRect().bottom+item.row.getBoundingClientRect().bottom-messageTop(item);
  const out=[];
  for(let n=item.row;n&&n!==port&&n!==item.pane;n=n.parentElement){
    for(let s=n.nextElementSibling;s&&out.length<24;s=s.nextElementSibling){
      if(s.matches('[data-ctmb-owned],[data-ctmb-hidden],header,footer,form,[data-chatgpt-composer],[data-thread-scroll-footer]'))continue;
      const r=s.getBoundingClientRect();
      if(!r.height)continue;
      if(r.top>limit)return out;
      if(s.matches(TURN+','+UNIT+','+BODIES)||s.querySelector(BODIES+','+UNIT+',[data-workflow-step]'))out.push([s,r.top]);
    }
  }
  return out;
}
function motionFor(dock,pane){
  const flights=new Set(),slides=new Set(),media=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,scope='',url='';
  function clearSlides(){for(const a of slides)a.cancel();slides.clear();}
  function finish(f){
    f.canvas.remove();f.canvas.width=f.canvas.height=0;
    flights.delete(f);
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    for(const f of flights)finish(f);
    clearSlides();
    dock.pose(0,0);
  }
  function advance(f,now,target){
    const ms=Math.max(0,now-f.start);
    // Ease through the smaller mouth, keeping contact visible for several frames.
    const elapsed=ms-82*ease((ms-1019)/142);
    if(elapsed>=1360){finish(f);return;}
    // The launch overlaps the last folds. Both halves of the arc share a
    // horizontal tangent at the apex, with more ascent time for tall throws.
    const fold=clamp01(elapsed/482);
    const raw=clamp01((elapsed-383)/673);
    const fly=raw<.12?raw*raw/.2256:(raw-.06)/.94;
    const {cx,cy}=f;
    const endX=target.left+target.width*.5,mouthY=target.top+target.height*30/72;
    const endY=mouthY+target.width*.27;
    const distance=Math.hypot(endX-cx,endY-cy);
    const drift=Math.min(19,Math.max(0,(cy-f.ceiling)*.14))*ease(fold);
    const launchY=cy-drift, finalRadius=target.width*.182;
    const clearance=Math.max(target.width*.48,Math.min(58,9+Math.sqrt(distance)*1.12));
    // The title bar often leaves only a few pixels above the open lid.
    const apexY=Math.max(3+finalRadius*1.36,Math.min(launchY-12,mouthY-clearance));
    const apex=.695+.11*clamp01((launchY-apexY)/660);
    const aligned=apex+.045;
    const u=clamp01(fly/aligned);
    const y=fly<apex
      ? lerp(apexY,launchY,(1-fly/apex)**2)
      : lerp(apexY,endY,((fly-apex)/(1-apex))**2);
    // A little sideways motion gives nearly vertical tosses a readable arc.
    // Lateral velocity reaches zero above the opening, before the final drop.
    const bend=(endX<innerWidth/2?1:-1)*Math.min(34,distance*.115)*
      (1-ease(Math.abs(endX-cx)/120))*Math.sin(Math.PI*u)*(1-u)*1.6;
    const x=lerp(cx,endX,1-(1-u)**2*(1+u))+bend;
    const shrink=ease((fly-.055)/(apex-.085));
    const desired=lerp(f.radius,finalRadius,shrink)+Math.sin(Math.PI*fly)*3*(1-shrink);
    const space=Math.min(x,innerWidth-x,y,innerHeight-y);
    const radius=Math.min(desired,Math.max(finalRadius,(space-2)/1.35));
    const open=ease((elapsed-595)/270)*(1-ease((elapsed-1050)/208));
    const t=Math.max(0,elapsed-1049);
    const kick=Math.sin(t*.042)*Math.exp(-t*.012)*1.36;
    const rebound=.092*Math.sin(Math.PI*clamp01((elapsed-1258)/100));
    f.open=open+rebound;f.kick=kick;
    if(f.gone)return;
    const lip=mouthY+target.width*.078;
    if(fly>.91&&y-radius*1.24>=lip||fly>=1){
      f.canvas.hidden=true;f.gone=true;dock.setPaper(f.tint);return;
    }
    const {cw,ch}=f.draw(fold,fly,radius);
    const style=f.canvas.style;
    style.width=cw+'px';style.height=ch+'px';
    style.transform='translate3d('+(x-cw/2)+'px,'+(y-ch/2)+'px,0)';
    const lift=ease(fold*1.3)*(1-ease((fly-.75)/.25));
    style.filter='drop-shadow(0 '+(1+lift*5)+'px '+(1.4+lift*4.2)+'px rgba(21,19,26,'+(.19+.1*lift)+'))';
    if(fly>=aligned&&y+ch/2>lip){
      // The ellipse at the front of the bin occludes the falling paper.
      const dx=endX-x+cw/2,dy=mouthY-y+ch/2;
      const rx=target.width*.309,ry=target.width*.081;
      let poly='0px 0px,100% 0px,100% '+dy+'px';
      for(let i=0;i<=16;i++){
        const a=i*Math.PI/16;
        poly+=','+(dx+rx*Math.cos(a))+'px '+(dy+ry*Math.sin(a))+'px';
      }
      style.clipPath='polygon('+poly+',0px '+dy+'px)';
    }else style.clipPath='none';
  }
  function tick(now){
    frame=0;
    if(!flights.size)return;
    if(!dock.button.isConnected||!pane.isConnected||document.hidden||media.matches||url!==location.href||dock.button.hidden)return stop();
    const target=dock.button.getBoundingClientRect();
    let open=0,kick=0,pending=0;
    for(const f of flights){
      try{advance(f,now,target);}catch{finish(f);continue;}
      if(flights.has(f)){open=Math.max(open,f.open);kick+=f.kick;if(!f.gone)pending++;}
    }
    dock.pose(open,kick,pending);
    if(flights.size)frame=requestAnimationFrame(tick);
  }
  function prepare(item,place){
    clearSlides();
    if(media.matches||document.hidden)return;
    dock.update();
    if(dock.button.hidden)return;
    const sheet=paperInk(item,place.port,dock.edge());
    if(!sheet)return;
    const rows=reflowRows(item,place);
    const canvas=own(el('canvas'));
    canvas.setAttribute('data-ctmb-paper','');canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='pointer-events:none!important;position:fixed!important;left:0!important;top:0!important;z-index:99;margin:0!important;padding:0!important;border:none;max-width:none!important;max-height:none!important;will-change:transform;user-select:none';
    const f={canvas,draw:paperMesh(sheet,canvas),cx:sheet.cx,cy:sheet.cy,tint:sheet.tint,
      radius:Math.min(34,Math.max(23,Math.sqrt(sheet.width*sheet.height)*.123)),
      ceiling:Math.max(0,place.port.getBoundingClientRect().top)};
    return ()=>{
      scope=item.scope;url=location.href;
      const box=place.port.getBoundingClientRect();
      const shifts=rows.map(([node,top])=>[node,top,node.getBoundingClientRect()]);
      f.start=performance.now();flights.add(f);
      document.body.append(canvas);
      if(frame)cancelAnimationFrame(frame);
      tick(f.start);
      for(const [node,old,r] of shifts){
        if(!node.isConnected||!r.height||r.top>box.bottom||r.bottom<box.top||old-r.top<2)continue;
        const dy=Math.min(old-r.top,box.height*.85);
        const anim=node.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],
          {duration:330,delay:54,easing:'cubic-bezier(.29,.03,.19,1)',fill:'backwards'});
        slides.add(anim);anim.onfinish=anim.oncancel=()=>slides.delete(anim);
      }
    };
  }
  return {stop,clearSlides,prepare,check(){
    if(flights.size&&(!pane.isConnected||url!==location.href||conversation(pane)!==scope))stop();
  }};
}

const styleText = [
  '[data-ctmb-hidden="row"]{display:none!important;block-size:0!important;margin:0!important;padding:0!important}',
  '[data-ctmb-reading]{overflow-anchor:none!important;scroll-behavior:auto!important;scroll-snap-type:none!important}',
  '.ctmb-control,.ctmb-pop{--danger:light-dark(#cf2634,#ff767c);--surface:light-dark(#fff,#242427);--fg:light-dark(#202124,#f3f3f4);--dim:light-dark(#666971,#bdbdc4);--line:light-dark(#e7e7eb,#46464d);--soft:light-dark(#f5f5f7,#323237);font-family:"Segoe UI","Microsoft YaHei UI",sans-serif}',
  '.ctmb-control{appearance:none;display:inline-flex!important;align-items:center;justify-content:center;vertical-align:middle;box-sizing:border-box;flex:none;gap:5px;min-width:0;min-height:0;border:0;border-radius:9px;background:transparent;color:var(--fg);font-size:13px;font-weight:500;line-height:1.35;letter-spacing:normal;padding:7px 12px;cursor:pointer;pointer-events:auto!important;white-space:nowrap;user-select:none;-webkit-app-region:no-drag}',
  '.ctmb-control svg{display:block;flex-shrink:0;pointer-events:none}.ctmb-control:hover{background:var(--soft)}.ctmb-control:focus-visible{outline:2px solid #4283ce;outline-offset:1px}',
  'button.ctmb-trash{color:var(--danger)!important;border-radius:8px;padding:5px;width:27px;height:27px;margin:0 2px;align-self:center}.ctmb-trash:hover{background:light-dark(#fff0f1,#522e34)}',
  '.ctmb-tray{display:flex;flex-shrink:0;align-items:center;margin-block:2px;min-width:0;align-self:stretch;line-height:0}.ctmb-tray.mine{justify-content:flex-end}',
  dockStyle,
  'button.ctmb-trash[data-ctmb-action="assistant"]{opacity:0!important;pointer-events:none!important}',
  '[data-ctmb-reply]:hover button.ctmb-trash[data-ctmb-action="assistant"],button.ctmb-trash[data-ctmb-action="assistant"]:focus-visible{opacity:1!important;pointer-events:auto!important}',
  '@media(hover:none){button.ctmb-trash[data-ctmb-action="assistant"]{opacity:1!important;pointer-events:auto!important}}',
  '.ctmb-pop{max-height:min(78vh,740px);max-width:min(94vw,490px);width:calc(100vw - 36px);padding:0;margin:auto;box-sizing:border-box;background:var(--surface);color:var(--fg);border:1px solid var(--line);border-radius:20px;box-shadow:0 14px 64px #0002;font-size:14px;line-height:1.55;text-align:left;overflow:auto;overscroll-behavior:contain}',
  '.ctmb-pop *{box-sizing:border-box}.ctmb-pop:not([open]){display:none!important}.ctmb-pop::backdrop{background:rgba(20,21,30,.36)}',
  '.ctmb-title,.ctmb-flex,.ctmb-foot{display:flex;align-items:center;gap:10px}.ctmb-title{padding:20px 22px 0;font-size:17px;font-weight:600}.ctmb-title>svg{width:22px;height:22px;color:var(--danger)}.ctmb-x{margin-left:auto;padding:7px;color:var(--dim)}',
  '.ctmb-description{font-size:13px;line-height:1.7;color:var(--dim);margin:12px 22px 15px}.ctmb-sample{padding:14px 16px;background:var(--soft);border-radius:12px;margin:0 22px;max-height:28vh;overflow:auto}.ctmb-body{white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;font-size:14px;line-height:1.65;margin-top:5px;user-select:text}.ctmb-author{font-size:13px;font-weight:600}',
  '.ctmb-foot{padding:20px 22px 22px;justify-content:flex-end}.ctmb-plain{border:1px solid var(--line)}.ctmb-yes,.ctmb-yes:hover{background:#ca2332;color:white;padding:8px 15px}.ctmb-yes:hover{background:#ad1822}',
  '.ctmb-list{padding:0 22px 12px;max-height:50vh;overflow:auto}.ctmb-row{padding:12px 0;border-top:1px solid var(--line)}.ctmb-flex{justify-content:space-between}.ctmb-meta{font-size:12px;color:var(--dim);margin-top:2px}.ctmb-empty{text-align:center;color:var(--dim);padding:24px 0}.ctmb-status{color:var(--danger);margin:0 22px;font-size:13px}.ctmb-status:empty{display:none}',
  '.ctmb-pop details summary{cursor:pointer;color:var(--dim);font-size:12px}.ctmb-pop details{margin-top:6px}'
].join('\n');

function stable(val){
  return val && !/^(?:true|false|null|undefined|fallback-turn-\d+|active|current)$/i.test(val) ? val : '';
}
function searchId(node,key){
  return stable(data(node,key).replace(/[\[\]"]/g,'').split(/[\s,]+/)[0]);
}
function oldRoute(){
  return stable(location.pathname.match(/\/(?:local|c|threads?|tasks?|conversation)\/([^/?#]+)/)?.[1]);
}
const unnamedPanes=new WeakMap();
function conversation(pane){
  const panel=pane.closest(TAB_PANEL);
  // A split view can have a single window URL but several independent chats.
  for(const key of ['chatgpt-conversation-selection-target','chatgpt-selection-conversation-id','conversation-id','thread-id','above-composer-conversation-id']){
    const s='[data-'+key+']';
    const ancestor=pane.closest(s);
    const id=stable(data(pane,key))||stable(data(pane.querySelector(s),key))||
      (ancestor&&(!panel||panel.contains(ancestor))&&ancestor.querySelectorAll('.thread-scroll-container').length<2&&stable(data(ancestor,key)));
    if(id)return id;
  }
  for(let host=pane.parentElement;host&&host!==document.body;host=host.parentElement){
    if(host.querySelectorAll('.thread-scroll-container').length>1)break;
    const composer=host.querySelector('[data-above-composer-conversation-id]');
    const id=stable(data(composer,'above-composer-conversation-id'));
    if(id)return id;
    if(host===panel)break;
  }
  const tabId=stable(data(panel,'tab-id'));
  if(tabId)return 'tab/'+tabId;
  const first=pane.querySelector('[data-turn-key],[data-chatgpt-conversation-turn-id],[data-content-search-turn-key],[data-message-id],[data-chatgpt-search-message-ids]');
  const prev=unnamedPanes.get(pane);
  const id=first&&['turn-key','chatgpt-conversation-turn-id','content-search-turn-key','message-id','chatgpt-search-message-ids']
    .map(k=>stable(data(first,k))).find(Boolean);
  if(prev&&prev.root===first&&prev.id===id)return prev.scope;
  const scope=id?'first/'+id:'temporary/'+crypto.randomUUID();
  unnamedPanes.set(pane,{root:first,id,scope});
  return scope;
}
const bucket=scope=>KEY+stamp('conversation/'+scope)+'.';
const priorOwners=new Map();
function markKeys(scope,marks){
  const prefix=bucket(scope);
  // Previously a second pane could share the main URL's bucket. Only adopt
  // old keys when a matching durable message/turn is actually in this pane.
  const previous=[...new Set([scope,oldRoute(),'desktop'].filter(Boolean))].map(s=>KEY+stamp(s)+'.');
  return (name,legacyName)=>{
    const hash=stamp(name),fresh=prefix+hash;
    if(marks.size&&!marks.has(fresh)){
      for(const old of previous){
        const legacy=old+(legacyName?stamp(legacyName(old)):hash);
        if(marks.has(legacy)&&(!priorOwners.has(legacy)||priorOwners.get(legacy)===prefix)){
          priorOwners.set(legacy,prefix);
          return legacy;
        }
      }
    }
    return fresh;
  };
}
function roots(){
  const out=all(document,PANE).filter(n=>!n.closest(EXCLUDE));
  return out.filter(n=>!n.parentElement?.closest(PANE));
}
function contentText(node) {
  if(!node)return '';
  const text=(node.textContent||'').trim();
  return text||all(node,'img[alt]').map(x=>x.alt).join(' ')||'图片或附件';
}
function getControls(row,body){
  const afterBody=n=>body===row||!!(body.compareDocumentPosition(n)&4);
  // On desktop the copy and read-aloud buttons can be in a nested hover row.
  for(const bar of all(row,'[class*="--actions-opacity"]').reverse()){
    if(!bar.matches('button,[role=button]')&&afterBody(bar)&&!bar.contains(body)&&
       !bar.closest('pre,code,'+STEPS)&&bar.querySelector('button:not([data-ctmb-owned])'))return bar;
  }
  for(const action of all(row,'button[data-turn-action-width],button[data-testid="copy-turn-action-button"]').reverse()){
    if(!afterBody(action)||action.closest('pre,code,'+STEPS))continue;
    for(let p=action.parentElement;p&&p!==row&&!p.contains(body);p=p.parentElement){
      if(p.querySelectorAll('button:not([data-ctmb-owned])').length>1&&/flex/.test(getComputedStyle(p).display))return p;
    }
  }
  for(const bar of all(row,'.turn-action-controls,[data-turn-action-width],[data-testid="message-actions"],[data-message-actions]').reverse()){
    if(afterBody(bar)&&!bar.contains(body)&&!bar.closest('pre,code,'+STEPS)&&bar.querySelector('button:not([data-ctmb-owned])'))return bar;
  }
  for(const b of all(row,'button[aria-label],button[title],[data-testid="copy-turn-action-button"]').reverse()){
    if(!afterBody(b))continue;
    if(b.closest('pre,code,[data-ctmb-owned],[data-workflow-step]'))continue;
    const label=b.getAttribute('aria-label')||b.getAttribute('title')||'';
    if(!/^(?:复制消息|复制回复|复制|複製訊息|複製|copy(?: message| response)?)$/i.test(label)&&data(b,'testid')!=='copy-turn-action-button')continue;
    for(let p=b.parentElement;p && p!==row && !p.contains(body);p=p.parentElement){
      if(p.querySelectorAll('button:not([data-ctmb-owned])').length>=2 && /flex/.test(getComputedStyle(p).display))return p;
    }
  }
  return null;
}
// A search unit may be just a progress paragraph. Keep the original unit
// keys for v1.1.1 recoveries, but install controls only on logical messages.
function infer(pane,marks){
  const scope=conversation(pane);
  const byUnit=new Map(),events=[];
  const anchorSelector=USER+','+BOT+', [data-content-search-unit-key$=":user"],[data-content-search-unit-key$=":assistant"],[data-chatgpt-search-unit-key$=":user"],[data-chatgpt-search-unit-key$=":assistant"]';
  for(const seed of all(pane,anchorSelector+','+STEPS)){
    if(seed.closest(EXCLUDE))continue;
    if(seed.matches(STEPS)){
      if(!seed.querySelector(PROMPT)&&!seed.closest(PROMPT)&&!seed.parentElement?.closest(STEPS))events.push({row:seed,role:'activity'});
      if(!seed.matches(BODIES+','+UNIT))continue;
    }
    if(seed.matches(UNIT)&&(seed.querySelector(BODIES)||seed.querySelector(UNIT)))continue;
    if(seed.matches(BOT)&&seed.querySelector('[data-markdown-text-style="assistant-message"]'))continue;
    const unit=seed.closest(UNIT);
    const role=seed.matches(USER)||/(:user)$/.test(data(seed,'content-search-unit-key')||data(seed,'chatgpt-search-unit-key'))?'user':'assistant';
    if(role==='assistant'&&seed.closest(PROMPT))continue;
    const turn=seed.closest(TURN);
    const wrap=seed.closest('[data-chatgpt-search-message-ids],[data-chatgpt-search-unit-key],[data-message-author-role]');
    let row=unit || seed.closest('[data-message-author-role],[data-local-conversation-final-assistant],[data-chatgpt-assistant-response],[data-response-body]') || seed;
    if(wrap&&wrap.contains(row)&&!wrap.querySelector(role==='user'?BOT:USER)&&wrap!==turn)row=wrap;
    // Expand to include the action bar, but never swallow a sibling reply or a workflow step.
    for(let p=row.parentElement;p&&p!==turn&&p!==pane&&p!==document.body;p=p.parentElement){
      if(p.matches(TURN)||p.matches(PANE)||p.querySelector('form,[contenteditable="true"],[data-workflow-step],[data-turn-disclosure-button],[data-turn-activity-targets]'))break;
      if(all(p,BODIES+','+UNIT).some(other=>!other.contains(row)&&!row.contains(other)))break;
      if(p.querySelector('.turn-action-controls,button[aria-label^="复制"],button[aria-label^="Copy"],[data-turn-action-width]')){
        row=p;
        break;
      }
    }
    if(row===pane||row===turn||row.matches('main,body,form')||row.querySelector('form,[contenteditable="true"],[data-chatgpt-composer]'))continue;
    if(row.querySelector(role==='user'?BOT:USER))continue;
    const body=seed.querySelector(role==='user'?USER:'[data-markdown-text-style="assistant-message"]')||seed;
    const earlier=byUnit.get(row);
    if(earlier){
      if(role==='assistant'&&earlier.role===role&&body!==earlier.body&&!earlier.body.contains(body)){
        (earlier.fragments??=[earlier.body]).push(body);earlier.body=body;
      }
      continue;
    }
    const ids=seed.closest('[data-chatgpt-search-message-ids]');
    const local=seed.closest('[data-local-conversation-item-target-ids]');
    const msg=searchId(ids,'chatgpt-search-message-ids')||searchId(seed.closest('[data-chatgpt-selection-message-id]'),'chatgpt-selection-message-id')||
      stable(data(seed.closest('[data-message-id]'),'message-id'))||
      (local&&!local.querySelector(role==='user'?BOT:USER)?searchId(local,'local-conversation-item-target-ids'):'');
    const tk=stable(data(seed.closest('[data-turn-key]'),'turn-key'))||stable(data(seed.closest('[data-chatgpt-conversation-turn-id]'),'chatgpt-conversation-turn-id'))||stable(data(turn,'thread-row-key'))||stable(data(turn,'content-search-turn-key'));
    const uk=(data(unit,'content-search-unit-key')||data(unit,'chatgpt-search-unit-key')).replace(/^fallback-turn-\d+:/,'');
    const base=msg?'m/'+msg:tk?'t/'+tk+'/'+(uk||role):uk && uk.split(':').length>2?'u/'+uk:'';
    byUnit.set(row,{row,role,body,scope,pane,base});
    events.push(byUnit.get(row));
  }
  const counts=new Map();
  const keyFor=markKeys(scope,marks);
  for(const it of byUnit.values()){
    if(!it.base)continue;
    const key=it.role+'/'+it.base;
    const nth=counts.get(key)||0;counts.set(key,nth+1);
    it.key=keyFor(key+'#'+nth);
  }
  return replies(pane,scope,events,marks,keyFor);
}

function replies(pane,scope,events,marks,keyFor){
  const result=new Map(),groups=[],roots=new Map();
  let prompt=null,current=null;
  for(const part of events){
    if(part.role==='user'){
      current=null;
      prompt=part;
      if(part.key)result.set(part.row,part);
      continue;
    }
    const n=part.row;
    let root=n.closest('[data-turn-key],[data-chatgpt-conversation-turn-id]')||n.closest(REPLY_TURN);
    // Nested progress cards may have their own keys. Prefer the enclosing
    // turn that also owns the prompt, without crossing the conversation pane.
    if(prompt&&root&&!root.contains(prompt.row)){
      for(let p=root.parentElement;p&&p!==pane&&pane.contains(p);p=p.parentElement){
        if(p.matches(REPLY_TURN)&&p.contains(prompt.row)){root=p;break;}
      }
    }
    const id=stable(data(root,'turn-key'))||stable(data(root,'chatgpt-conversation-turn-id'))||
      stable(data(root,'content-search-turn-key'))||
      (!root?.contains(prompt?.row||null)?stable(data(n.closest('[data-content-search-turn-key]'),'content-search-turn-key')):'');
    // Some clients use one thread-row-key per activity. Only a genuine turn
    // boundary or another user prompt starts a new answer.
    if(!current||(id&&current.id&&id!==current.id)||
       (!id&&!current.id&&!prompt&&root&&current.root&&root!==current.root)){
      current={prompt,root,id,parts:[],steps:[]};
      groups.push(current);
    }
    if(!current.id&&id)current.id=id;
    if(!current.root&&root)current.root=root;
    if(root){
      if(!roots.has(root))roots.set(root,new Set());
      roots.get(root).add(current);
    }
    if(part.role==='activity')current.steps.push(n);
    else current.parts.push(part);
  }
  // Use the turn identity, independent of the last fragment, its position,
  // or how many progress rows are currently mounted in the virtual list.
  const repeated=new Map();
  for(const g of groups)if(g.id)repeated.set(g.id,(repeated.get(g.id)||0)+1);
  for(const g of groups){
    const first=g.parts.find(p=>p.key);
    const identity=g.id&&repeated.get(g.id)===1?'turn/'+g.id:
      g.prompt?.key?'prompt/'+g.prompt.key:first?'message/'+first.key:'';
    if(!identity)continue;
    const name='assistant/reply/'+identity;
    const key=keyFor(name,identity.startsWith('turn/')?null:old=>name.replace(/ct-message-bin\.v1\.[a-f0-9]+\./,old));
    const visible=g.parts.filter(p=>!marks.has(p.key));
    const anchor=visible.findLast(p=>!p.row.closest(STEPS))||visible.at(-1)||g.parts.at(-1);
    if(!anchor&&!marks.has(key))continue;
    const row=anchor?.row||g.steps.at(-1);
    if(!row||result.has(row))continue;
    const nodes=new Set([...g.steps,...g.parts.map(p=>p.row)]);
    const root=g.root;
    // Include intermediate tool output even if it has no search unit. Limit
    // this expansion to the dedicated answer flow following one user row.
    if(root&&root!==pane&&pane.contains(root)&&!root.matches(PANE)&&
       roots.get(root)?.size===1&&g.prompt&&root.contains(g.prompt.row)&&
       !all(root,PROMPT).some(n=>!g.prompt.row.contains(n)&&!n.contains(g.prompt.row))){
      const protect=PROMPT+',form,[contenteditable="true"],[data-chatgpt-composer],nav,header,footer,[data-thread-scroll-footer]';
      for(let p=g.prompt.row;p&&p!==root;p=p.parentElement){
        for(let sibling=p.nextElementSibling;sibling;sibling=sibling.nextElementSibling){
          if(sibling.matches(protect)||sibling.querySelector(protect))continue;
          if(!sibling.matches('[data-ctmb-owned],script,style'))nodes.add(sibling);
        }
      }
    }
    const bodies=[...new Set(visible.flatMap(p=>p.fragments||[p.body]))];
    result.set(row,{key,row,pane,scope,role:'assistant',body:anchor?.body||row,
      parts:g.parts,bodies,nodes,passive:!visible.length});
  }
  return new Map([...result].sort(([a],[b])=>a===b?0:a.compareDocumentPosition(b)&4?-1:1));
}
function messageTop(item){
  let top=item.row.getBoundingClientRect().top;
  if(item.nodes)for(const node of item.nodes){
    const r=node.getBoundingClientRect();
    if(r.height)top=Math.min(top,r.top);
  }
  return top;
}

// Some desktop versions wrap the actual scroller in a conversation element.
function scrollerFor(row,pane){
  for(let p=row.parentElement;p&&p!==document.body;p=p.parentElement){
    if(p.scrollHeight>p.clientHeight+1 && /^(auto|scroll|overlay)$/.test(getComputedStyle(p).overflowY))return p;
  }
  return pane.closest('.thread-scroll-container')||pane;
}

// Capture before the dialog can change focus. Use the position of real content
// in the viewport, not the old distance from the end of a shrinking transcript.
function bookmark(item,items){
  const {row,pane,key,scope}=item;
  const port=scrollerFor(row,pane);
  const rect=port.getBoundingClientRect(),top=messageTop(item)-rect.top;
  const rows=[...items.values()].filter(x=>x.pane===pane&&!x.row.hasAttribute(HIDE));
  const i=rows.findIndex(x=>x.key===key);
  const before=rows[i-1],after=i>=0?rows[i+1]:null;
  // When the removed reply began above the viewport, its previous neighbour
  // would be offscreen. Bring the join back into the upper part of the view.
  const lift=top < -1 ? Math.min(port.clientHeight*.36,260)-top : 0;
  return {port,pane,scope,key,href:location.href,scroll:port.scrollTop-lift,
    before:before&&{key:before.key,node:before.row,y:before.row.getBoundingClientRect().bottom-rect.top+lift},
    after:after&&{key:after.key,node:after.row}};
}

// A virtual list may measure its rows and try to follow the last message
// several times after a deletion. Keep just this pane stable through those
// measurements. Any new navigation/scroll gesture takes precedence.
function keepPlace(mark,getItems,finish){
  const {port,pane,scope,href,before,after}=mark;
  const ac=new AbortController(),signal=ac.signal;
  const opts={capture:true,passive:true,signal};
  let y=mark.scroll, raf=0, timer=0, observer, writing=false, frames=0;
  const prior=port.getAttribute('data-ctmb-reading');
  const stop=()=>{
    if(signal.aborted)return;
    ac.abort();observer?.disconnect();cancelAnimationFrame(raf);clearTimeout(timer);
    if(prior===null)port.removeAttribute('data-ctmb-reading');
    else port.setAttribute('data-ctmb-reading',prior);
    finish();
  };
  function resolve(ref){
    if(!ref)return null;
    const allItems=getItems();
    if(allItems.get(ref.node)?.key!==ref.key || !ref.node.isConnected){
      ref.node=[...allItems.values()].find(it=>it.pane===pane&&it.key===ref.key)?.row;
    }
    const n=ref.node;
    if(!n?.isConnected||n.hasAttribute(HIDE)||!port.contains(n))return null;
    const r=n.getBoundingClientRect();
    return r.height>0?r:null;
  }
  function repair(){
    if(signal.aborted||writing)return;
    if(!port.isConnected||!pane.isConnected||location.href!==href||document.hidden)return stop();
    const current=port.scrollTop;
    const a=resolve(before),b=a?null:resolve(after);
    if(a||b){
      const r=port.getBoundingClientRect();
      const delta=a?a.bottom-r.top-before.y:b.top-r.top-after.y;
      // A recycled virtual row can be temporarily laid out at the origin.
      // Keep the last measured scroll offset until the real row returns.
      const measured=current+delta;
      if(Number.isFinite(measured)&&Math.abs(measured-y)<Math.max(port.clientHeight,500))y=measured;
    }
    const max=Math.max(0,port.scrollHeight-port.clientHeight);
    const target=Math.min(max,Math.max(0,y));
    if(Math.abs(current-target)>.75){
      writing=true;
      try{port.scrollTo({top:target,behavior:'instant'});}finally{writing=false;}
    }
  }
  const frame=()=>{repair();if(!signal.aborted&&++frames<12)raf=requestAnimationFrame(frame);};
  port.setAttribute('data-ctmb-reading','');
  for(const name of ['wheel','touchstart','pointerdown','keydown','pagehide','popstate','blur'])
    window.addEventListener(name,e=>{if(name!=='blur'||e.target===window)stop();},opts);
  window.addEventListener('scroll',e=>{if(e.target===port)repair();},opts);
  const guard={stop,changed(){
    if(conversation(pane)!==scope)return stop();
    repair();
  }};
  function start(){
    if(signal.aborted)return;
    const b=resolve(after);
    if(b)after.y=b.top-port.getBoundingClientRect().top+port.scrollTop-y;
    observer=new ResizeObserver(repair);
    observer.observe(port);
    const content=pane.querySelector('[data-thread-find-target="conversation"],[class*="transcriptContent-"]')||port.firstElementChild;
    if(content)observer.observe(content);
    repair();queueMicrotask(repair);raf=requestAnimationFrame(frame);
    timer=setTimeout(stop,2400);
  }
  return {guard,start};
}
export function activate({onCleanup}={}){
  let dead=false, running=false, queued=false, active=null, cleanupTimer, reading=null;
  let items=new Map(), bins=new Map(), marks=new Map();
  const previousStyles=new Map();
  const styles=new CSSStyleSheet();
  styles.replaceSync(styleText);
  document.adoptedStyleSheets=[...document.adoptedStyleSheets,styles];
  const pop=own(el('dialog','ctmb-pop'));
  pop.lang='zh-CN';
  document.body.append(pop);
  const alert=el('div','ctmb-status');alert.setAttribute('role','alert');
  const close=()=>{
    if(pop.open)pop.close();
    active=null;pop.replaceChildren();
  };
  const cancel=e=>{e.preventDefault();close();};
  pop.addEventListener('cancel',cancel);
  pop.addEventListener('click',e=>{
    e.stopPropagation();
    if(e.target!==pop)return;
    const r=pop.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  pop.addEventListener('keydown',e=>e.stopPropagation());
  let storageError=false;
  function load(){
    const loaded=new Map();
    try {
      const store=window.localStorage;
      const now=Date.now();
      let next=now+3600000;
      for(let i=0;i<store.length;i++){
        const k=store.key(i);
        if(!k?.startsWith(KEY))continue;
        const v=store.getItem(k);
        if(v==='1'){loaded.set(k,true);continue;}
        let row;
        try{row=JSON.parse(v);}catch{continue;}
        if(!Number.isFinite(row?.until)||!['user','assistant'].includes(row.role))continue;
        if(row.until<=now){
          loaded.set(k,true);
          store.setItem(k,'1');
        }else{
          next=Math.min(next,row.until);
          loaded.set(k,row);
        }
      }
      marks=loaded;
      storageError=false;
      clearTimeout(cleanupTimer);
      cleanupTimer=setTimeout(()=>{load();applyAll();if(active?.view==='bin')showBin(active.pane);},Math.max(50,next-now+5));
    } catch {storageError=true;}
  }
  const relevant=(pane)=>{
    const scope=conversation(pane);
    const local=bucket(scope),known=new Set();
    for(const item of items.values())if(item.pane===pane&&item.scope===scope){
      known.add(item.key);
      for(const p of item.parts||[])if(p.key)known.add(p.key);
    }
    return [...marks.entries()].filter(([key,row])=>(key.startsWith(local)||known.has(key))&&row!==true&&row.until>Date.now())
      .sort((a,b)=>b[1].at-a[1].at);
  };
  const title=t=>{
    const h=el('div','ctmb-title');
    h.append(icon('bin'),el('span','',t),button('关闭','ctmb-x',close,'close',''));
    pop.setAttribute('aria-label',t);alert.textContent='';
    return h;
  };
  const author=r=>r==='user'?'你':'助手';
  function display(item){
    if(!item?.body.isConnected)return '消息暂未加载，恢复后可在原对话查看。';
    if(item.bodies?.length)return item.bodies.map(contentText).join('\n\n');
    return contentText(item.body);
  }
  function showBin(pane){
    bins.get(pane)?.motion.stop();
    load();sync();
    if(!pane.isConnected || dead)return close();
    active={view:'bin',pane,scope:conversation(pane)};
    const rows=relevant(pane),list=el('div','ctmb-list');
    if(!rows.length)list.append(el('div','ctmb-empty',storageError?'请检查客户端的本地存储权限。':'回收箱是空的'));
    for(const [key,record] of rows){
      const card=el('div','ctmb-row'),flex=el('div','ctmb-flex'),left=el('div');
      const parent=[...items.values()].find(x=>x.pane===pane&&(x.key===key||x.parts?.some(p=>p.key===key)));
      const item=parent?.key===key?parent:parent?.parts?.find(p=>p.key===key);
      left.append(el('div','ctmb-author',author(record.role)),el('div','ctmb-meta','可恢复至 '+date(record.until)));
      const restore=button('恢复','ctmb-plain',()=>{
        if(dead||active?.scope!==conversation(pane))return close();
        load();
        const found=marks.get(key);
        if(found===true||found?.until<=Date.now()){showBin(pane);alert.textContent='该条消息已过恢复期。';return;}
        try{localStorage.removeItem(key);}catch{alert.textContent='暂时无法写入本机存储。';return;}
        marks.delete(key);sync();
        if(relevant(pane).length)showBin(pane);
        else close();
      },'undo');
      flex.append(left,restore);
      const msg=display(item),body=el('div','ctmb-body',msg.slice(0,140)+(msg.length>140?'…':''));
      body.dir='auto';card.append(flex,body);
      if(msg.length>140){
        const more=el('details'),summary=el('summary','','展开全文');
        more.addEventListener('toggle',()=>{
          body.textContent=more.open?msg:msg.slice(0,140)+'…';
          summary.textContent=more.open?'收起':'展开全文';
        });
        more.append(summary);card.append(more);
      }
      list.append(card);
    }
    pop.replaceChildren(title('消息回收箱'),el('p','ctmb-description',
      '本机移除的消息可在一个月内恢复。到期后继续隐藏，账号原文仍保留。'),alert,list);
    if(!pop.open)pop.showModal();
    pop.querySelector('.ctmb-x').focus({preventScroll:true});
  }
  function confirm(item){
    if(dead||pop.open||!item.row.isConnected||marks.has(item.key))return;
    reading?.stop();
    bins.get(item.pane)?.motion.clearSlides();
    const place=bookmark(item,items);
    item.button.focus({preventScroll:true});
    const message=display(item);
    const reply=item.role==='assistant';
    active={view:'confirm',pane:item.pane,scope:item.scope,key:item.key};
    const footer=el('div','ctmb-foot'),sample=el('div','ctmb-sample');
    const preview=el('div','ctmb-body',message.length>190?message.slice(0,190)+'…':message);
    preview.dir='auto';
    sample.append(el('div','ctmb-author',reply?'助手 · 整次回复':author(item.role)),preview);
    const no=button('取消','ctmb-plain',close);
    const yes=button('移入回收箱','ctmb-yes',()=>{
      const fresh=infer(item.pane,marks).get(item.row);
      if(!fresh || fresh.key!==item.key || !item.row.isConnected || display(fresh)!==message){
        alert.textContent='这条消息已更新，请关闭后重新选择。';return;
      }
      const now=Date.now(), record={role:item.role,at:now,until:nextMonth(now)};
      try{
        if(localStorage.getItem(item.key)===null)localStorage.setItem(item.key,JSON.stringify(record));
      }catch{alert.textContent='本机存储写入失败，消息仍保留在原位。';return;}
      const hold=keepPlace(place,()=>items,()=>{reading=null;});
      reading=hold.guard;
      let play;
      try{
        close();
        try{play=bins.get(item.pane)?.motion.prepare(fresh,place);}catch{}
        load();applyAll();hold.start();
      }
      catch(error){hold.guard.stop();throw error;}
      try{play?.();}catch{bins.get(item.pane)?.motion.stop();}
    });
    footer.append(no,yes);
    pop.replaceChildren(title(reply?'将整次回复移入回收箱？':'将这条消息移入回收箱？'),
      el('p','ctmb-description',reply?'本次回复的进度说明、执行步骤和最终答案将一起从本机移除，一个月内可整组恢复。你的消息会保留，账号仍保留原文。':'仅从本机对话中移除，一个月内可恢复。账号保留原文，后续回复仍可能使用它。'),
      sample,alert,footer);
    pop.showModal();no.focus({preventScroll:true});
  }
  function release(node){
    if(!previousStyles.has(node))return;
    const old=previousStyles.get(node);previousStyles.delete(node);
    if(old===null)node.removeAttribute(HIDE);else node.setAttribute(HIDE,old);
  }
  function applyAll(){
    const hidden=new Set();
    for(const it of items.values()){
      if(marks.has(it.key)){
        if(it.nodes)for(const node of it.nodes)hidden.add(node);
        else hidden.add(it.row);
      }else if(it.parts){
        // Deletions made before whole-reply grouping keep their original scope.
        for(const part of it.parts)if(marks.has(part.key))hidden.add(part.row);
      }
    }
    for(const node of previousStyles.keys())if(!hidden.has(node))release(node);
    for(const node of hidden){
      if(!previousStyles.has(node))previousStyles.set(node,node.getAttribute(HIDE));
      if(data(node,'ctmb-hidden')!=='row')node.setAttribute(HIDE,'row');
    }
    for(const [pane,dock] of bins)dock.setCount(relevant(pane).length);
  }
  function attach(item){
    const b=button('删除这条消息','ctmb-trash',()=>confirm(item),'bin','');
    if(item.role==='assistant')item.row.setAttribute('data-ctmb-reply','');
    b.setAttribute('data-ctmb-action',item.role);
    b.title=item.role==='assistant'?'删除整次回复（仅本机）':'删除这条消息（仅本机）';
    if(item.role==='assistant')b.setAttribute('aria-description','包含本次回复中的进度说明、执行步骤和最终答案');
    const bar=getControls(item.row,item.body);
    if(bar){
      bar.append(b);
      item.mount=b;
    }else{
      const line=own(el('div','ctmb-tray'+(item.role==='user'?' mine':'')));
      line.append(b);item.row.append(line);item.mount=line;
    }
    item.button=b;
  }
  function detach(it){
    it.mount?.remove();
    if(it.role==='assistant')it.row.removeAttribute('data-ctmb-reply');
  }
  function sync(){
    if(dead||running)return;
    running=true;
    try{
      const panes=roots(),next=new Map();
      for(const pane of panes){
        for(const [node,item] of infer(pane,marks)){
          const old=items.get(node);
          if(old&&old.key===item.key&&old.pane===pane&&old.body===item.body&&!item.passive&&node.contains(old.button)&&
             (old.mount===old.button||node.lastElementChild===old.mount)){
            Object.assign(old,item);next.set(node,old);
          }else next.set(node,item);
        }
      }
      for(const [node,old] of items)if(next.get(node)!==old)detach(old);
      // Virtual row copies can still contain buttons without their listeners.
      const kept=new Set([...next.values()].map(it=>it.button).filter(Boolean));
      for(const stale of all(document,'[data-ctmb-owned][data-ctmb-action]')){
        if(!kept.has(stale))(stale.closest('.ctmb-tray[data-ctmb-owned]')||stale).remove();
      }
      for(const clone of all(document,'[data-ctmb-hidden="row"]')){
        if(!previousStyles.has(clone))clone.removeAttribute(HIDE);
      }
      for(const item of next.values())if(!item.button&&!item.passive)attach(item);
      items=next;
      for(const [pane,dock] of bins)if(!panes.includes(pane)||!dock.button.isConnected||!dock.port.isConnected){
        dock.motion.stop();dock.dispose();bins.delete(pane);
      }
      for(const pane of panes){
        const old=bins.get(pane);
        if(old){old.motion.check();old.schedule();continue;}
        const dock=makeDock(pane,()=>showBin(pane));
        dock.motion=motionFor(dock,pane);
        bins.set(pane,dock);
      }
      applyAll();
      reading?.changed();
      if(active&&(!active.pane.isConnected||conversation(active.pane)!==active.scope))close();
    }finally{running=false;}
  }
  const queue=()=>{
    if(queued||dead)return;
    queued=true;queueMicrotask(()=>{queued=false;sync();});
  };
  const observer=new MutationObserver(entries=>{
    for(const e of entries){
      if(e.target.closest?.('[data-ctmb-owned]'))continue;
      if(e.type==='childList'&&e.addedNodes.length&&!e.removedNodes.length&&
        Array.from(e.addedNodes).every(n=>n.matches?.('[data-ctmb-owned]')))continue;
      queue();return;
    }
  });
  const refresh=()=>{if(!dead){load();sync();if(active?.view==='bin')showBin(active.pane);}};
  const onStorage=e=>{if(!e.key||e.key.startsWith(KEY))refresh();};
  const visibility=()=>{
    if(!document.hidden)refresh();
    else for(const dock of bins.values())dock.motion.stop();
  };
  function dispose(){
    if(dead)return;
    dead=true;reading?.stop();observer.disconnect();clearTimeout(cleanupTimer);
    window.removeEventListener('storage',onStorage);
    window.removeEventListener('popstate',queue);
    document.removeEventListener('visibilitychange',visibility);
    close();pop.remove();
    for(const item of items.values())detach(item);
    for(const dock of bins.values()){dock.motion.stop();dock.dispose();}
    for(const n of previousStyles.keys())release(n);
    document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==styles);
    items.clear();bins.clear();marks.clear();priorOwners.clear();
  }
  if(onCleanup)onCleanup(dispose);
  try{
    load();sync();
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:[
      'data-turn-key','data-message-id','data-content-search-unit-key','data-chatgpt-search-message-ids',
      'data-local-conversation-item-target-ids','data-user-message-bubble','data-chatgpt-conversation-selection-target',
      'data-chatgpt-selection-conversation-id','data-chatgpt-selection-message-id','data-conversation-id',
      'data-chatgpt-search-unit-key','data-markdown-text-style','data-thread-find-target','data-chatgpt-conversation-turn-id',
      'data-content-search-turn-key','data-thread-row-key','data-message-author-role','data-workflow-step','data-turn-disclosure-button',
      'data-thread-id','data-above-composer-conversation-id','data-tab-id','data-chat-title-menu','aria-selected','aria-labelledby'
    ]});
    window.addEventListener('storage',onStorage);
    window.addEventListener('popstate',queue);
    document.addEventListener('visibilitychange',visibility);
  }catch(err){dispose();throw err;}
  if(!onCleanup)return dispose;
}
