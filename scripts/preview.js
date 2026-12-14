// Offline preview for the WXML subset used by this page.
const fs = require('fs')
const read = file => fs.readFileSync('miniprogram/'+file,'utf8')
const template = read('pages/index/index.wxml')
const style = read('pages/index/index.wxss').replace('@import "../../art.wxss";',read('art.wxss')).replace(/(\d+)rpx/g,(_,v)=>v/75+'rem')
const html = `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>新传考研 · 小程序预览</title>
<style>
html{font-size:min(10vw,42px);background:#e8edf6}
body{margin:auto;max-width:420px}view,page{display:block}
[bindtap]{cursor:pointer;-webkit-tap-highlight-color:transparent}
[bindtap]:active{opacity:.73}
${style}
.dock{max-width:420px;margin:auto}
#toast{position:fixed;top:44%;left:50%;transform:translateX(-50%);background:#172240de;color:white;font:15px sans-serif;padding:14px 22px;border-radius:12px}
</style>
<body><page></page><template>${template}</template><div id="toast" hidden></div>
<script>
const tpl=document.querySelector('template').content
const host=document.querySelector('page')
const wx={
 getMenuButtonBoundingClientRect:()=>({height:32,top:10}),getWindowInfo:()=>({statusBarHeight:0}),
 getStorageSync:k=>JSON.parse(localStorage.getItem(k)||'null'),
 setStorageSync:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),
 pageScrollTo:()=>scrollTo(0,0),
 showModal:({title,content})=>({confirm:confirm(title+'\\n'+content)}),
 showToast:({title})=>{const box=document.querySelector('#toast');box.textContent=title;box.hidden=false;setTimeout(()=>box.hidden=true,1400)}
}
const questions=${read('questions.js').replace('module.exports = ','')}
const require=()=>questions
const expr=new Map()
function value(s,ctx){
 if(!expr.has(s))expr.set(s,new Function("ctx","with(ctx){return ("+s+")}"))
 return expr.get(s)(ctx)
}
function render(node,ctx){
 const format=s=>s.replace(/{{(.*?)}}/g,(_,code)=>value(code,ctx))
 if(node.nodeType===3)return document.createTextNode(format(node.textContent))
 if(node.nodeType!==1)return document.createDocumentFragment()
 const get=k=>node.getAttribute('wx:'+k)?.slice(2,-2)
 if(get('if')&&!value(get('if'),ctx))return document.createDocumentFragment()
 if(get('for')){
   const frag=document.createDocumentFragment(),copy=node.cloneNode(true)
   copy.removeAttribute('wx:for')
   value(get('for'),ctx).forEach((item,index)=>frag.append(render(copy,{...ctx,item,index})))
   return frag
 }
 const el=document.createElement(node.localName)
 for(const attr of node.attributes)if(!attr.name.startsWith('wx:'))el.setAttribute(attr.name,format(attr.value))
 for(const child of node.childNodes)el.append(render(child,ctx))
 return el
}
function Page(app){
 app.setData=patch=>{
   Object.assign(app.data,patch)
   if(Object.keys(patch).length===1&&patch.timer){
     const icon=host.querySelector('.clockIcon')
     if(icon)icon.nextSibling.textContent=patch.timer
     return
   }
   if(!patch.title)return
   host.replaceChildren(...Array.from(tpl.childNodes,n=>render(n,app.data)))
 }
 host.onclick=e=>{const currentTarget=e.target.closest('[bindtap]');if(currentTarget)app.act({currentTarget})}
 for(const type of ['touchstart','touchend'])host.addEventListener(type,e=>{
   if(e.target.closest('.paper'))app[type==='touchstart'?'touchStart':'touchEnd'](e)
 })
 app.onLoad();app.onShow()
 document.onvisibilitychange=()=>document.hidden?app.onHide():app.onShow()
}
${read('pages/index/index.js')}
</script></body></html>`
fs.writeFileSync('preview/index.html',html)
