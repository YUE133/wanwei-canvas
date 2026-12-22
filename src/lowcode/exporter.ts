import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { toPng } from 'html-to-image'
import { ElementView } from './ElementView'
import { resolveComponentElement } from './components'
import { initialVariables, resolveRuntimeElement } from './runtime'
import { EFFECT_CSS } from './effects'
import { fontStack } from './shared'
import { getTheme } from './themes'
import { VISUAL_CSS } from './visual'
import type { DesignPage, DesignProject, Interaction } from './types'

/* -------------------------------------------------------------------------- */
/*                                通用下载工具                                 */
/* -------------------------------------------------------------------------- */

export function safeFilename(name: string): string {
  return (
    name
      .replace(/[\\/:*?"<>|\r\n]/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 64) || '万维画布项目'
  )
}

function clickDownload(href: string, filename: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  clickDownload(url, filename)
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/* -------------------------------------------------------------------------- */
/*                              项目 JSON 导出                                 */
/* -------------------------------------------------------------------------- */

export function buildProjectJson(project: DesignProject): string {
  return JSON.stringify(
    {
      format: 'wanwei-canvas-project',
      version: 1,
      exportedAt: new Date().toISOString(),
      generator: '万维画布 · 低代码页面设计平台',
      project,
    },
    null,
    2,
  )
}

export function downloadProjectJson(project: DesignProject) {
  downloadBlob(`${safeFilename(project.name)}.wanwei.json`, new Blob([buildProjectJson(project)], { type: 'application/json;charset=utf-8' }))
}

/* -------------------------------------------------------------------------- */
/*                            独立 HTML 原型导出                               */
/* -------------------------------------------------------------------------- */

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}

function renderPageForExport(page: DesignPage, vars: Record<string, string | number | boolean>, defs: NonNullable<DesignProject['variables']>): string {
  return page.elements
    .filter((el) => !el.hidden)
    .map((el) => {
      const eff = resolveRuntimeElement(resolveComponentElement(el), vars, defs)
      return renderToStaticMarkup(createElement(ElementView, { element: eff, mode: 'export' }))
    })
    .join('\n')
}

export function buildExportHtml(project: DesignProject): string {
  const actions: Record<string, Record<string, Interaction>> = {}
  for (const pg of project.pages) {
    const map: Record<string, Interaction> = {}
    for (const el of pg.elements) {
      if (!el.hidden && el.interaction && el.interaction.action !== 'none') map[el.id] = el.interaction
    }
    actions[pg.id] = map
  }
  const firstId = project.pages[0]?.id || ''
  const defs = project.variables || []
  const initVars = initialVariables(defs)
  const shells = project.pages
    .map((pg, i) => {
      const markup = renderPageForExport(pg, initVars, defs)
      const themeFont = getTheme(pg.themeId).fontFamily
      const forceFont = !!themeFont && themeFont !== 'sans'
      return `<div class="export-shell" data-shell="${escapeHtml(pg.id)}" style="${i === 0 ? '' : 'display:none;'}"><div class="export-page" data-page="${escapeHtml(pg.id)}" data-w="${pg.width}" data-h="${pg.height}"${forceFont ? ` data-theme-font="${escapeHtml(themeFont)}"` : ''} style="width:${pg.width}px;height:${pg.height}px;background:${escapeHtml(pg.background)};border-radius:${pg.radius}px;${forceFont ? `--lc-theme-font:${escapeHtml(fontStack(themeFont)).replace(/"/g, "'")};` : ''}">${markup}</div></div>`
    })
    .join('\n')

  const safeActions = JSON.stringify(actions).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
  const safeFirst = JSON.stringify(firstId).replace(/</g, '\\u003c')
  const safeVars = JSON.stringify({ defs, initial: initVars }).replace(/</g, '\\u003c')
  const layoutsMeta: Record<string, { parents: Record<string, string>; rects: Record<string, { x: number; y: number; w: number; h: number }> }> = {}
  for (const pg of project.pages) {
    const parents: Record<string, string> = {}
    const rects: Record<string, { x: number; y: number; w: number; h: number }> = {}
    for (const e of pg.elements) { if (e.parentId) parents[e.id] = e.parentId; rects[e.id] = { x: e.x, y: e.y, w: e.w, h: e.h } }
    layoutsMeta[pg.id] = { parents, rects }
  }
  const safeMeta = JSON.stringify(layoutsMeta).replace(/</g, '\\u003c')
  const title = escapeHtml(project.name)

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} · 可交互原型</title>
<meta name="generator" content="万维画布 Wanwei Canvas">
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{background:radial-gradient(900px 560px at 82% -12%,rgba(243,193,124,.15),transparent 62%),radial-gradient(760px 560px at 0% 108%,rgba(47,107,87,.42),transparent 62%),#0C1E1A;color:#F7F4EA;font-family:"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.export-stage{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:20px}
.export-shell{flex:none;position:relative}
.export-page{position:relative;overflow:hidden;transform-origin:top left;box-shadow:0 42px 96px -30px rgba(0,0,0,.68),0 12px 32px rgba(0,0,0,.28)}
.export-page .lc-el[data-interactive="true"]{cursor:pointer}
.export-page .lc-el[data-interactive="true"]:hover{filter:brightness(1.04);outline:2px solid rgba(243,193,124,.9);outline-offset:3px}
.export-page .lc-el[data-interactive="true"]:active{filter:brightness(.97)}
.export-toast{position:fixed;left:50%;bottom:38px;transform:translate(-50%,16px) scale(.96);opacity:0;pointer-events:none;display:flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;background:rgba(252,249,240,.97);color:#1E2B27;font-size:13.5px;font-weight:600;letter-spacing:.3px;box-shadow:0 16px 40px rgba(0,0,0,.35),0 2px 6px rgba(0,0,0,.2);transition:opacity .24s ease,transform .3s cubic-bezier(.2,.8,.2,1);z-index:99;max-width:calc(100vw - 40px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.export-toast.is-show{opacity:1;transform:translate(-50%,0) scale(1)}
.export-credit{position:fixed;right:18px;bottom:14px;font-size:11px;letter-spacing:.4px;color:rgba(247,244,234,.38);pointer-events:none}

/* ── 第二季原型运行时：变量绑定、浮层抽屉、页面转场 ── */
.export-page [data-overlay-owned="true"]{display:none !important}
.export-overlay-layer{position:absolute;inset:0;z-index:90;background:rgba(8,15,13,.46);overflow:hidden}
.export-overlay-panel{position:absolute;transform-origin:center;filter:drop-shadow(0 24px 48px rgba(0,0,0,.34))}
.export-ov-in-modal{animation:expOvModal var(--ov-ms,300ms) cubic-bezier(.2,.8,.2,1) both}
.export-ov-in-drawerRight{animation:expOvRight var(--ov-ms,300ms) cubic-bezier(.2,.8,.2,1) both}
.export-ov-in-drawerLeft{animation:expOvLeft var(--ov-ms,300ms) cubic-bezier(.2,.8,.2,1) both}
.export-ov-in-drawerBottom{animation:expOvBottom var(--ov-ms,300ms) cubic-bezier(.2,.8,.2,1) both}
@keyframes expOvModal{from{opacity:0;transform:scale(.92) translateY(12px)}to{opacity:1;transform:none}}
@keyframes expOvRight{from{opacity:.4;transform:translateX(100%)}to{opacity:1;transform:none}}
@keyframes expOvLeft{from{opacity:.4;transform:translateX(-100%)}to{opacity:1;transform:none}}
@keyframes expOvBottom{from{opacity:.4;transform:translateY(100%)}to{opacity:1;transform:none}}
.export-shell.export-anim-fade{animation:expFade var(--exp-ms,360ms) ease both}
.export-shell.export-anim-slideLeft{animation:expSlideLeft var(--exp-ms,360ms) cubic-bezier(.2,.8,.2,1) both}
.export-shell.export-anim-slideRight{animation:expSlideRight var(--exp-ms,360ms) cubic-bezier(.2,.8,.2,1) both}
.export-shell.export-anim-slideUp{animation:expSlideUp var(--exp-ms,360ms) cubic-bezier(.2,.8,.2,1) both}
.export-shell.export-anim-zoom{animation:expZoom var(--exp-ms,360ms) cubic-bezier(.2,.8,.2,1) both}
.export-shell.export-anim-flip{animation:expFlip var(--exp-ms,440ms) cubic-bezier(.2,.8,.2,1) both;transform-style:preserve-3d}
@keyframes expFade{from{opacity:0}to{opacity:1}}
@keyframes expSlideLeft{from{opacity:.2;transform:translateX(48px)}to{opacity:1;transform:none}}
@keyframes expSlideRight{from{opacity:.2;transform:translateX(-48px)}to{opacity:1;transform:none}}
@keyframes expSlideUp{from{opacity:.2;transform:translateY(48px)}to{opacity:1;transform:none}}
@keyframes expZoom{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@keyframes expFlip{from{opacity:0;transform:perspective(900px) rotateY(38deg)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.export-shell[class*="export-anim-"],.export-overlay-panel[class*="export-ov-in-"]{animation:none !important}}

${EFFECT_CSS}
${VISUAL_CSS}
</style>
</head>
<body>
<main class="export-stage">
${shells}
</main>
<div class="export-toast" id="export-toast" role="status" aria-live="polite"></div>
<div class="export-credit">万维画布 · 可交互原型导出</div>
<script>
(function(){
  var ACTIONS=${safeActions};
  var VARDEF=${safeVars};
  var META=${safeMeta};
  var current=${safeFirst};
  var vars={}, toastTimer=null, holdTimer=null, lastHover=null, overlaySeq=0;
  function resetVars(){vars={};for(var i=0;i<VARDEF.defs.length;i++){var d=VARDEF.defs[i];vars[d.id]=d.type==='boolean'?d.initial===true:d.type==='number'?Number(d.initial)||0:String(d.initial==null?'':d.initial)}}
  resetVars();
  function defOf(id){for(var i=0;i<VARDEF.defs.length;i++)if(VARDEF.defs[i].id===id)return VARDEF.defs[i];return null}
  function coerce(def,raw){if(!def)return String(raw==null?'':raw);if(def.type==='number')return Number(raw)||0;if(def.type==='boolean')return raw===true||raw==='true'||raw===1||raw==='1';return String(raw==null?'':raw)}
  function display(v){if(v===undefined)return '';if(typeof v==='boolean')return v?'true':'false';return String(v)}
  function toggleVal(def,cur){if(!def)return !cur;if(def.type==='boolean')return !(cur===true||cur==='true');if(def.type==='number')return cur?0:1;return cur?'':'已开启'}
  function evalCond(c){if(!c)return true;var def=defOf(c.variableId),actual=vars[c.variableId];
    if(c.op==='truthy')return def&&def.type==='boolean'?!!actual:def&&def.type==='number'?Number(actual)!==0:String(actual==null?'':actual).trim()!=='';
    if(c.op==='falsy')return def&&def.type==='boolean'?!actual:def&&def.type==='number'?Number(actual)===0:String(actual==null?'':actual).trim()==='';
    if(def&&(def.type==='number'||def.type==='boolean')){var a=coerce(def,actual),b=coerce(def,c.value);if(c.op==='eq')return a===b;if(c.op==='neq')return a!==b;if(c.op==='gt')return Number(a)>Number(b);if(c.op==='lt')return Number(a)<Number(b);return String(a).indexOf(String(b))>=0}
    var x=String(actual==null?'':actual),y=String(c.value==null?'':c.value);if(c.op==='eq')return x===y;if(c.op==='neq')return x!==y;if(c.op==='gt')return Number(x)>Number(y);if(c.op==='lt')return Number(x)<Number(y);return x.indexOf(y)>=0}
  function applyVars(){var nodes=document.querySelectorAll('[data-bind-var]');for(var i=0;i<nodes.length;i++){var el=nodes[i],id=el.getAttribute('data-bind-var'),val=display(vars[id]),spans=el.querySelectorAll('.lc-content span'),holder=null;for(var j=0;j<spans.length;j++){if(!spans[j].children.length){holder=spans[j];break}}if(!holder)holder=el.querySelector('.lc-content');if(holder)holder.textContent=val}}
  function fit(){var pages=document.querySelectorAll('.export-page');for(var i=0;i<pages.length;i++){var p=pages[i],w=Number(p.dataset.w),h=Number(p.dataset.h),s=Math.min(1,(window.innerWidth-40)/w,(window.innerHeight-40)/h);p.style.transform='scale('+s+')';var shell=p.parentElement;shell.style.width=(w*s)+'px';shell.style.height=(h*s)+'px'}}
  function showToast(msg){var t=document.getElementById('export-toast');if(!msg){t.classList.remove('is-show');return}t.textContent=msg;t.classList.add('is-show');if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove('is-show')},2600)}
  function closeOverlay(page){if(!page)return;var layer=page.querySelector(':scope > .export-overlay-layer');if(layer)layer.remove()}
  function showPage(id,kind,duration){var pages=document.querySelectorAll('.export-page');for(var i=0;i<pages.length;i++){var p=pages[i],on=p.dataset.page===id;closeOverlay(p);p.parentElement.style.display=on?'':'none';if(on){var shell=p.parentElement;shell.classList.remove('export-anim-fade','export-anim-slideLeft','export-anim-slideRight','export-anim-slideUp','export-anim-zoom','export-anim-flip');if(kind&&kind!=='none'){void shell.offsetWidth;shell.style.setProperty('--exp-ms',(duration||360)+'ms');shell.classList.add('export-anim-'+kind);setTimeout(function(){shell.classList.remove('export-anim-'+kind)},(duration||360)+80)}}}current=id;applyVars()}
  function findOriginal(page,id){var list=page.querySelectorAll('[data-el-id]:not(.export-overlay-clone)');for(var i=0;i<list.length;i++){if(list[i].dataset.elId===id)return list[i]}return null}
  function isDesc(pageId,id,root){var parents=(META[pageId]||{}).parents||{},cur=id,guard=0;while(parents[cur]&&guard++<40){if(parents[cur]===root)return true;cur=parents[cur]}return false}
  function owned(pageId,id){var acts=ACTIONS[pageId]||{};for(var k in acts){var it=acts[k];if(it.action==='openOverlay'&&it.targetId&&(id===it.targetId||isDesc(pageId,id,it.targetId)))return true}return false}
  function initPage(page){var pageId=page.dataset.page,nodes=page.querySelectorAll('[data-el-id]');for(var i=0;i<nodes.length;i++){var id=nodes[i].dataset.elId;if(owned(pageId,id))nodes[i].setAttribute('data-overlay-owned','true')}}
  function openOverlay(page,it){closeOverlay(page);var pageId=page.dataset.page,rootId=it.targetId,rects=(META[pageId]||{}).rects||{},rr=rects[rootId];if(!rr){showToast('浮层目标图层不存在');return}var mode=it.overlayMode||'modal',dur=Math.max(80,it.duration||300),layer=document.createElement('div');layer.className='export-overlay-layer';var panel=document.createElement('div');panel.className='export-overlay-panel export-ov-in-'+mode;panel.style.width=rr.w+'px';panel.style.height=rr.h+'px';panel.style.setProperty('--ov-ms',dur+'ms');panel.style.left=(mode==='drawerRight'?Number(page.dataset.w)-rr.w:mode==='drawerLeft'?0:Math.round((Number(page.dataset.w)-rr.w)/2))+'px';panel.style.top=(mode==='drawerBottom'?Number(page.dataset.h)-rr.h:mode==='modal'?Math.round((Number(page.dataset.h)-rr.h)/2):0)+'px';
    for(var id in rects){if(!(id===rootId||isDesc(pageId,id,rootId)))continue;var src=findOriginal(page,id);if(!src)continue;var clone=src.cloneNode(true);clone.classList.add('export-overlay-clone');clone.removeAttribute('data-overlay-owned');clone.style.left=(rects[id].x-rr.x)+'px';clone.style.top=(rects[id].y-rr.y)+'px';clone.style.display='';panel.appendChild(clone)}
    layer.appendChild(panel);layer.addEventListener('click',function(e){if(e.target===layer)closeOverlay(page)});page.appendChild(layer)}
  function triggerOf(it){return (it&&it.trigger)||'click'}
  function run(page,target,it){if(!it||it.action==='none')return;if(!evalCond(it.condition))return;
    if(it.action==='navigate'){var exists=document.querySelector('.export-page[data-page="'+String(it.pageId).replace(/"/g,'')+'"]');if(exists){showToast('');showPage(it.pageId,it.transition||'none',it.duration||360)}else{showToast('目标页面不存在')}}
    else if(it.action==='toast'){showToast(it.message||'操作成功')}
    else if(it.action==='url'){var u=(it.url||'').trim();if(/^https?:\\/\\//i.test(u)){window.open(u,'_blank','noopener,noreferrer')}else{showToast('链接地址无效')}}
    else if(it.action==='toggleVisibility'&&it.targetId){var nodes=page.querySelectorAll('[data-el-id]:not(.export-overlay-clone)'),root=findOriginal(page,it.targetId);if(!root)return;var hide=root.style.display!=='none';for(var i=0;i<nodes.length;i++){var id=nodes[i].dataset.elId;if(id===it.targetId||isDesc(page.dataset.page,id,it.targetId))nodes[i].style.display=hide?'none':''}}
    else if(it.action==='openOverlay'&&it.targetId){openOverlay(page,it)}
    else if(it.action==='closeOverlay'){closeOverlay(page)}
    else if(it.action==='setVariable'&&it.variableId){vars[it.variableId]=coerce(defOf(it.variableId),it.value);applyVars()}
    else if(it.action==='toggleVariable'&&it.variableId){vars[it.variableId]=toggleVal(defOf(it.variableId),vars[it.variableId]);applyVars()}}
  function pick(e){var t=e.target&&e.target.closest?e.target.closest('[data-el-id]'):null;if(!t)return null;var page=t.closest('.export-page');if(!page)return null;var it=(ACTIONS[page.dataset.page]||{})[t.dataset.elId];return it?{t:t,page:page,it:it}:null}
  document.addEventListener('click',function(e){var p=pick(e);if(p&&triggerOf(p.it)==='click')run(p.page,p.t,p.it)});
  document.addEventListener('dblclick',function(e){var p=pick(e);if(p&&triggerOf(p.it)==='doubleClick')run(p.page,p.t,p.it)});
  document.addEventListener('mouseover',function(e){var p=pick(e);if(!p)return;if(lastHover===p.t)return;lastHover=p.t;if(triggerOf(p.it)==='hover')run(p.page,p.t,p.it)});
  document.addEventListener('mouseout',function(e){if(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('[data-el-id]'))lastHover=null});
  document.addEventListener('pointerdown',function(e){var p=pick(e);if(!p||triggerOf(p.it)!=='longPress')return;if(holdTimer)clearTimeout(holdTimer);holdTimer=setTimeout(function(){holdTimer=null;run(p.page,p.t,p.it)},620)});
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){document.addEventListener(n,function(){if(holdTimer){clearTimeout(holdTimer);holdTimer=null}})});
  window.addEventListener('resize',fit);window.addEventListener('load',fit);
  var allPages=document.querySelectorAll('.export-page');for(var pi=0;pi<allPages.length;pi++)initPage(allPages[pi]);applyVars();fit();
})();
</script>
</body>
</html>`
}

export function downloadProjectHtml(project: DesignProject) {
  downloadBlob(`${safeFilename(project.name)}-原型.html`, new Blob([buildExportHtml(project)], { type: 'text/html;charset=utf-8' }))
}

/* -------------------------------------------------------------------------- */
/*                                 PNG 导出                                   */
/* -------------------------------------------------------------------------- */

export async function downloadNodeAsPng(node: HTMLElement, filename: string, pixelRatio = 2) {
  const dataUrl = await toPng(node, {
    pixelRatio,
    cacheBust: true,
    backgroundColor: undefined,
  })
  clickDownload(dataUrl, filename)
}
