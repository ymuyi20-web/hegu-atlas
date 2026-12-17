;(()=>{
const box=el('downloads'), open=el('getFiles'), status=el('dlStatus')
function save(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=name;a.style.display='none';document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function blob(c,type){return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error()),type,.95))}
let scope=0,worker=null,job=0
const angle=el('angle'),meter=el('meter'),stop=el('stopDl')
function setScope(i){
 scope=i
 const [,crop,stage]=D[active]
 ;[...el('scopes').children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.onclick=()=>setScope(j)})
 el('dlTitle').textContent=[crop+' · '+stage,crop+' · 全生育期','水稻、小麦与玉米'][i]
 el('single').hidden=i!==0;el('options').hidden=i===2
 angle.options[0].disabled=i!==0||!ready
 if(angle.options[0].disabled&&angle.value==='current')angle.value='front'
 const rows=[
 [['png','下载图片','长边像素按上方选择 · 无界面元素','PNG'],['pdf','生育期观察卡','标准图、局部图与识别要点','PDF'],['stage','本期全部资源','三种模型、所选图片与观察卡','ZIP']],
 [['models','14 期模型合集','每期含 Blender、GLB、OBJ','ZIP'],['images','14 张高清图片','统一使用所选视角、背景及尺寸','ZIP'],['book','全生育期图鉴','14 页 A4 · 含在线模型二维码','PDF']],
 [['all','下载全部 42 期资源','三种模型、正视透明图、观察卡与分册','ZIP']]
 ][i]
 el('actions').replaceChildren(...rows.map(([id,title,sub,type])=>{
  const b=document.createElement('button');b.dataset.file=id
  b.innerHTML='<b>'+title+'</b><span>'+sub+'</span><i>'+type+' ↓</i>';return b
 }))
 el('dlNote').textContent=['模型为本期完整网格，Blender 4.3 转制。当前视角可保留局部和旋转效果，标准视图显示完整模型。图片均为教学渲染图。','批量文件在本机生成，模型合集较大，推荐电脑操作。','约 247 MB，建议使用电脑和稳定网络。生成期间请保持页面打开，手机建议按作物下载。'][i]
 status.textContent=''
}
function end(msg=''){
 job++;worker?.terminate();worker=null
 meter.hidden=stop.hidden=true;el('choices').disabled=false
 for(const b of el('scopes').children)b.disabled=false
 status.textContent=msg
}
open.onclick=()=>{if(!blind){angle.value='current';setScope(0);box.showModal()}}
stop.onclick=()=>end('已取消生成。')
box.onclose=()=>end()
box.onclick=async e=>{
 const kind=e.target.closest('[data-file]')?.dataset.file
 if(!kind||blind||worker)return
 const id=++job,at=active,group=Math.floor(at/14)*14
 const rows=scope===2?D:scope?D.slice(group,group+14):[D[at]]
 const image=['stage','png'].includes(kind)&&angle.value==='current'
 const base=scope===2?'三种作物':D[at][1]+(scope?'_14期':'_'+D[at][0].slice(-2)+'_'+D[at][2])
 const opts={kind,rows,angle:scope===2?'front':angle.value,white:scope!==2&&el('paper').value==='white',px:scope===2?2048:+el('pixels').value,assets,names,stages:D}
 status.textContent='正在准备资源…';stop.hidden=meter.hidden=false;meter.removeAttribute('value')
 el('choices').disabled=true
 for(const b of el('scopes').children)b.disabled=true
 try{
  worker=new Worker('export-worker.js?v=53')
  worker.onerror=()=>end('生成失败，请刷新页面重试或改用新版浏览器。')
  worker.onmessage=({data:d})=>{
   if(job!==id)return
   if(d.error)return end('生成失败：'+d.error+'。请检查网络或分批下载。')
   if(d.file){
    const name=('禾谷图鉴_'+base+'_'+d.name).replace(/[\\/:*?"<>|]/g,'-')
    save(d.file,name);end('已发起下载 · '+(d.file.size/1048576).toFixed(1)+' MB');return
   }
   meter.max=rows.length;meter.value=d.n;status.textContent=d.msg
  }
  if(image){
   if(!ready)throw Error()
   let out
   try{
    draw(opts.px);out=canvas(v.width,v.height);const ctx=out.getContext('2d')
    if(opts.white){ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height)}
    ctx.drawImage(v,0,0)
   }finally{draw()}
   opts.snapshot=await blob(out,'image/png')
  }
  if(job===id)worker.postMessage(opts)
 }catch(err){if(job===id)end('无法生成文件，请重试或选择标准视角。')}
}
new MutationObserver(()=>{open.hidden=blind;if(box.open)box.close()}).observe(el('test'),{childList:true})
})()
