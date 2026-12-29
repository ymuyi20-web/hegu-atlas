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
let selected=0,scope=0,worker=null,job=0
const angle=el('angle'),meter=el('meter'),stop=el('stopDl')
let custom=[],previewWorker=null,previewTimer=0,previewURL='',ticket=0
function stopPreview(){
 clearTimeout(previewTimer);ticket++;previewWorker?.terminate();previewWorker=null
 if(previewURL)URL.revokeObjectURL(previewURL)
 previewURL=''
}
function resetKit(){
 stopPreview()
 el('kit').hidden=true;el('launchKit').hidden=false
}
const config16=()=>({
 layout:el('layout').value,nr:+el('nr').value,nc:+el('nc').value,dx:+el('dx').value/100,dz:+el('dz').value/100,
 fieldSeed:+el('fieldSeed').value,cam:el('cam').value,variation:el('vary').checked,part:el('plantRoot').checked?'':'地上部'
})
el('reroll').onclick=()=>{el('fieldSeed').value=1+Math.floor(999999*Math.random());schedulePlot()}
function schedulePlot(){
 const varying=el('vary').checked&&!el('vary').disabled
 el('fieldSeed').disabled=el('reroll').disabled=!varying
 
 stopPreview()
 const tag=ticket,settings=config16(),n=settings.nr*settings.nc
 const validSeed=!varying||!!el('fieldSeed').value&&el('fieldSeed').checkValidity();const valid=validSeed&&[...el('numbers').querySelectorAll('input')].every(x=>x.value!==''&&x.checkValidity())&&n<=100
 el('plotCount').textContent=valid?'共 '+n+' 株':'请检查参数'
 el('fieldLabel').hidden=false;el('fieldPic').hidden=true
 el('fieldLabel').textContent=valid?'正在绘制 '+n+' 株…':!validSeed?'排布编号请填 1 至 999999 的整数':'最多 100 株，株距和行距为 1 至 500 cm'
 for(const b of el('plots').querySelectorAll('[data-file]'))b.disabled=!valid
 if(!valid)return
 previewTimer=setTimeout(()=>{
  const row=D[selected],k=row[0]
  const w=previewWorker=new Worker('export-worker.js?v=3611')
  const opts={...settings,kind:'draft',rows:[row]}
  if(typeof embeddedWorker!=='undefined')opts.files={models:{[k]:models[k]}}
  function fail(){el('fieldLabel').textContent='预览未完成，请调整参数重试';w.terminate()}
  w.onerror=fail
  w.onmessage=({data})=>{
   if(tag!==ticket)return
   if(data.error)return fail()
   if(!data.draft)return
   previewURL=URL.createObjectURL(data.draft);el('fieldPic').src=previewURL
   el('fieldPic').hidden=false;el('fieldLabel').hidden=true;w.terminate()
  }
  w.postMessage(opts)
 },220)
}
function changeLayout(){
 const i=el('layout').selectedIndex
 const [r,c]=[[1,1],[1,6],[3,6],[6,10]][i]
 el('nr').value=r;el('nc').value=c
 el('nr').disabled=el('dz').disabled=i<2
 el('nc').disabled=el('dx').disabled=el('vary').disabled=i===0
 schedulePlot()
}
function showKit(plot){
 scope=0;strip.hidden=true
 for(const id of ['scopes','single','actions','options','launchStrip','launchKit'])el(id).hidden=true
 el('kit').hidden=false;el('presets').hidden=plot;el('plots').hidden=!plot
 const [k,c,s]=D[selected]
 el('dlTitle').textContent=c+' · '+(plot?'种植场景':'素材预设')
 el('kitCaption').textContent=s;box.scrollTop=0;status.textContent=''
 const early=selected%14<2||k==='potato-03'
 if(plot){
  const [dx,dz]=[[22,30],[15,25],[35,65],[32,45],[24,45],[30,45],[40,75],[32,70],[65,95],[48,100],[55,90],[48,70],[20,30],[28,40],[40,55],[18,60],[8,30]][Math.floor(selected/14)]
  el('dx').value=dx;el('dz').value=dz
  el('plantRoot').checked=early;el('plantRoot').disabled=early
  el('layout').selectedIndex=2;el('cam').value='field';el('vary').checked=true
  el('dlNote').textContent='间距是排版示例，可按试验设计修改。自然差异调整株高、朝向和位置。GLB 保留每株的独立变换。'
  changeLayout()
 }else{
  el('dlNote').textContent='单击预设即可导出。科研配图的比例尺仅表示模型尺寸。'
  const list=[['农业培训','白底 · 作物与时期'],['肥料宣传','完整植株 · 45° 透明'],['促根试验',early?'此期尚不支持':'地下部 · 透明背景'],['试验汇报','多期对照 · 自选排列'],['科研配图','白底 · 模型比例尺'],['PPT 素材','透明正视图 · 无文字']]
  el('presetTiles').replaceChildren(...list.map(([name,desc],i)=>{
   const b=document.createElement('button');b.innerHTML='<b>'+name+'</b><span>'+desc+'</span>'
   if(i===3)b.onclick=showStrip
   else{b.dataset.file='preset';b.dataset.preset=name}
   b.disabled=i===2&&early;return b
  }))
 }
}
el('layout').onchange=changeLayout
for(const id of ['nr','nc','dx','dz','cam','vary','fieldSeed','plantRoot'])el(id).oninput=schedulePlot
el('exitKit').onclick=()=>setScope(0)
el('launchKit').onclick=()=>showKit(false)
el('plotsOpen').onclick=()=>{pauseRun(true);window.pickDownload(active);showKit(true)}
el('presetsOpen').onclick=()=>{pauseRun(true);window.pickDownload(active);showKit(false)}
function adjustCombo(){
 const top=el('stripAngle').value==='top',mode=el('mode').value
 el('baseline').hidden=top;el('line16').disabled=!el('align16').checked
 const ids=[...tiles.querySelectorAll('button.on')].map(b=>+b.value)
 custom=custom.filter(i=>ids.includes(i));for(const id of ids)if(!custom.includes(id))custom.push(id)
 el('order16').hidden=mode!=='custom'
 el('order16').replaceChildren(...custom.map((id,j)=>{
  const b=document.createElement('button');b.textContent=(j?'‹ ':'')+D[id][2];b.disabled=j===0;b.title='向前移动一位'
  b.onclick=()=>{[custom[j],custom[j-1]]=[custom[j-1],custom[j]];adjustCombo()};return b
 }))
 const warn=ids.some(i=>i%14<2||D[i][0]==='potato-03')&&['地上部','地下部'].includes(el('part16').value)
 el('compose').disabled=ids.length<2||warn
 el('dlNote').textContent=warn?'所选时期含未分化或未出土阶段，请切换为完整模型，或取消这些时期。':(mode==='uniform'?'各期使用同一比例，株高来自模型，未经田间实测标定。早期种子可能很小。':mode==='custom'?'点击上方时期名称向前移动一位。各期独立缩放。':'各期独立缩放，便于观察形态。')+(top?'俯视图无土面线。':'')
}
for(const id of ['mode','stripAngle','part16','align16'])el(id).onchange=adjustCombo

const strip=el('strip'),tiles=el('tiles')
function picked(){if(el("mode").value==="custom")return custom.map(i=>D[i]);return [...tiles.querySelectorAll('button.on')].map(b=>D[+b.value])}
function countSelected(){
 const n=tiles.querySelectorAll("button.on").length
 el('compose').disabled=n<2
 el('compose').textContent=n<2?'至少选择 2 期':'导出 '+n+' 期横向 PNG ↓';adjustCombo()
}
function showStrip(){
 resetKit();scope=0;custom=[];el('launchKit').hidden=true

 const first=selected-selected%14
 el('dlTitle').textContent=D[selected][1]+' · 生育期组合'
 el('scopes').hidden=el('single').hidden=el('actions').hidden=el('options').hidden=el('launchStrip').hidden=true
 strip.hidden=false;status.textContent=''
 el('dlNote').textContent='各期按画面独立缩放，适合展示形态变化，不代表实际株高比例。'
 tiles.replaceChildren(...D.slice(first,first+14).map(([k,c,s],j)=>{
  const b=document.createElement('button');b.value=first+j
  b.innerHTML='<img alt="" src="'+getImage(k)+'"><span>'+s+'</span>'
  b.onclick=()=>{b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'));countSelected()}
  b.setAttribute('aria-pressed',false)
  return b
 }))
 const recommended=first===0?[3,4,5,7,8,13]:[2,4,6,8,11,13]
 const set=list=>{[...tiles.children].forEach((b,j)=>{b.classList.toggle('on',list.includes(j));b.setAttribute('aria-pressed',list.includes(j))});countSelected()}
 el('typical').onclick=()=>set(recommended)
 el('every').onclick=()=>set(Array.from({length:14},(_,i)=>i))
 el('none').onclick=()=>set([])
 set(recommended);box.scrollTop=0
}
el('launchStrip').onclick=showStrip
el('backDl').onclick=()=>setScope(0)
el('stripQuick').onclick=()=>{pauseRun(true);window.pickDownload(active);showStrip()}

const release351='https://github.com/ymuyi20-web/hegu-atlas/releases/download/assets-v35/'
const sizes351={"cabbage-01.blend":98714,"cabbage-02.blend":100233,"cabbage-03.blend":175179,"cabbage-04.blend":254538,"cabbage-05.blend":310944,"cabbage-06.blend":338392,"cabbage-07.blend":432076,"cabbage-08.blend":736520,"cabbage-09.blend":755738,"cabbage-10.blend":1441354,"cabbage-11.blend":1525489,"cabbage-12.blend":1591551,"cabbage-13.blend":1661173,"cabbage-14.blend":1695815,"celery-01.blend":99324,"celery-02.blend":108173,"celery-03.blend":171045,"celery-04.blend":333678,"celery-05.blend":556181,"celery-06.blend":1010891,"celery-07.blend":1506849,"celery-08.blend":1747708,"celery-09.blend":2003552,"celery-10.blend":2413006,"celery-11.blend":2664631,"celery-12.blend":2912803,"celery-13.blend":3420717,"celery-14.blend":3685805,"cotton-01.blend":97274,"cotton-02.blend":108649,"cotton-03.blend":120568,"cotton-04.blend":139321,"cotton-05.blend":182964,"cotton-06.blend":448942,"cotton-07.blend":678893,"cotton-08.blend":954119,"cotton-09.blend":1564718,"cotton-10.blend":2343133,"cotton-11.blend":2643558,"cotton-12.blend":3009537,"cotton-13.blend":4638499,"cotton-14.blend":7808564,"cucumber-01.blend":109193,"cucumber-02.blend":120881,"cucumber-03.blend":146317,"cucumber-04.blend":199334,"cucumber-05.blend":269667,"cucumber-06.blend":401517,"cucumber-07.blend":491769,"cucumber-08.blend":625194,"cucumber-09.blend":1005077,"cucumber-10.blend":1261045,"cucumber-11.blend":1512341,"cucumber-12.blend":1750701,"cucumber-13.blend":1857885,"cucumber-14.blend":1625254,"hegu-cabbage.zip":11119250,"hegu-celery.zip":22635869,"hegu-cotton.zip":24740245,"hegu-cucumber.zip":11377737,"hegu-lettuce.zip":7752931,"hegu-maize.zip":28105600,"hegu-millet.zip":105609034,"hegu-peanut.zip":83607957,"hegu-pepper.zip":8873902,"hegu-potato.zip":72582184,"hegu-rape.zip":26116475,"hegu-rice.zip":38900449,"hegu-set-1.zip":93469744,"hegu-set-2.zip":133110976,"hegu-set-3.zip":121284900,"hegu-set-4.zip":41376498,"hegu-set-5.zip":41508006,"hegu-sorghum.zip":57970623,"hegu-soy.zip":23386588,"hegu-sweet.zip":23962515,"hegu-tomato.zip":21124903,"hegu-wheat.zip":26463739,"lettuce-01.blend":98852,"lettuce-02.blend":108381,"lettuce-03.blend":184591,"lettuce-04.blend":313486,"lettuce-05.blend":380421,"lettuce-06.blend":408377,"lettuce-07.blend":520261,"lettuce-08.blend":583517,"lettuce-09.blend":649126,"lettuce-10.blend":759372,"lettuce-11.blend":828530,"lettuce-12.blend":881942,"lettuce-13.blend":995859,"lettuce-14.blend":1038682,"maize-01.blend":1438030,"maize-02.blend":470367,"maize-03.blend":592046,"maize-04.blend":1125334,"maize-05.blend":1214029,"maize-06.blend":1729563,"maize-07.blend":2080386,"maize-08.blend":2742963,"maize-09.blend":2773848,"maize-10.blend":2733780,"maize-11.blend":2745238,"maize-12.blend":2760465,"maize-13.blend":2753588,"maize-14.blend":2944485,"millet-01.blend":120159,"millet-02.blend":146068,"millet-03.blend":191160,"millet-04.blend":269825,"millet-05.blend":408667,"millet-06.blend":610148,"millet-07.blend":813870,"millet-08.blend":950830,"millet-09-boot.blend":236025,"millet-09.blend":980139,"millet-10-head.blend":2529987,"millet-10.blend":3509399,"millet-11-head.blend":5326476,"millet-11.blend":6382291,"millet-12-head.blend":8742069,"millet-12.blend":9843147,"millet-13-head.blend":10185330,"millet-13.blend":11321605,"millet-14-erect.blend":13497966,"millet-14-head.blend":10734234,"millet-14-loose.blend":6967971,"millet-14.blend":11839230,"peanut-01.blend":113530,"peanut-02.blend":125234,"peanut-03.blend":264450,"peanut-04.blend":447552,"peanut-05.blend":812737,"peanut-06.blend":2183696,"peanut-07.blend":3559503,"peanut-08.blend":5405582,"peanut-09.blend":7560671,"peanut-10.blend":10215111,"peanut-11.blend":12585359,"peanut-12.blend":14571917,"peanut-13.blend":14903358,"peanut-14.blend":10857751,"pepper-01.blend":108966,"pepper-02.blend":120879,"pepper-03.blend":145723,"pepper-04.blend":174688,"pepper-05.blend":229498,"pepper-06.blend":267740,"pepper-07.blend":282354,"pepper-08.blend":387889,"pepper-09.blend":426271,"pepper-10.blend":619695,"pepper-11.blend":685947,"pepper-12.blend":1212998,"pepper-13.blend":1485381,"pepper-14.blend":2724367,"potato-01.blend":114007,"potato-02.blend":287463,"potato-03.blend":309494,"potato-04.blend":2038542,"potato-05.blend":2837039,"potato-06.blend":3893974,"potato-07.blend":5188831,"potato-08.blend":7536247,"potato-09.blend":8806388,"potato-10.blend":9849533,"potato-11.blend":10719275,"potato-12.blend":10706599,"potato-13.blend":7591879,"potato-14.blend":2701407,"rape-01.blend":102737,"rape-02.blend":113579,"rape-03.blend":130632,"rape-04.blend":252130,"rape-05.blend":374837,"rape-06.blend":755236,"rape-07.blend":859534,"rape-08.blend":1016116,"rape-09.blend":2322194,"rape-10.blend":6835081,"rape-11.blend":6017783,"rape-12.blend":2705298,"rape-13.blend":2347942,"rape-14.blend":2281926,"rice-01.blend":213428,"rice-02.blend":262870,"rice-03.blend":304547,"rice-04.blend":235945,"rice-05.blend":1485462,"rice-06.blend":1909460,"rice-07.blend":2029051,"rice-08.blend":2684774,"rice-09.blend":3644610,"rice-10.blend":4341658,"rice-11.blend":5437621,"rice-12.blend":5456531,"rice-13.blend":5462041,"rice-14.blend":5431001,"sorghum-01.blend":186001,"sorghum-02.blend":206969,"sorghum-03.blend":231022,"sorghum-04.blend":354644,"sorghum-05.blend":481116,"sorghum-06.blend":879851,"sorghum-07.blend":1302229,"sorghum-08.blend":1675707,"sorghum-09.blend":1767499,"sorghum-10.blend":6302812,"sorghum-11.blend":7383133,"sorghum-12.blend":6590410,"sorghum-13.blend":6677372,"sorghum-14-droop.blend":5851403,"sorghum-14-loose.blend":3834334,"sorghum-14-tight.blend":7510690,"sorghum-14.blend":6733537,"soy-01.blend":102314,"soy-02.blend":113003,"soy-03.blend":134912,"soy-04.blend":195086,"soy-05.blend":293207,"soy-06.blend":448808,"soy-07.blend":1279657,"soy-08.blend":1995454,"soy-09.blend":3076052,"soy-10.blend":3647779,"soy-11.blend":3652167,"soy-12.blend":3665482,"soy-13.blend":2692387,"soy-14.blend":2088858,"sweet-01.blend":164968,"sweet-02.blend":186925,"sweet-03.blend":201821,"sweet-04.blend":476930,"sweet-05.blend":645130,"sweet-06.blend":1203709,"sweet-07.blend":1515971,"sweet-08.blend":2055343,"sweet-09.blend":2381220,"sweet-10.blend":2679122,"sweet-11.blend":3010334,"sweet-12.blend":3285685,"sweet-13.blend":2973215,"sweet-14.blend":3180664,"tomato-01.blend":108877,"tomato-02.blend":121084,"tomato-03.blend":145759,"tomato-04.blend":318035,"tomato-05.blend":507663,"tomato-06.blend":848199,"tomato-07.blend":1191046,"tomato-08.blend":1583098,"tomato-09.blend":1956927,"tomato-10.blend":2343086,"tomato-11.blend":2838343,"tomato-12.blend":3045741,"tomato-13.blend":3108164,"tomato-14.blend":3007375,"wheat-01.blend":283592,"wheat-02.blend":327651,"wheat-03.blend":439785,"wheat-04.blend":529496,"wheat-05.blend":1352788,"wheat-06.blend":1701596,"wheat-07.blend":1795995,"wheat-08.blend":2555054,"wheat-09.blend":2909501,"wheat-10.blend":3090370,"wheat-11.blend":3010126,"wheat-12.blend":2832766,"wheat-13.blend":2817946,"wheat-14.blend":2815595}
const updated361=new Set(["hegu-peanut.zip", "hegu-potato.zip", "hegu-set-2.zip", "hegu-set-3.zip", "hegu-sweet.zip", "peanut-01.blend", "peanut-02.blend", "peanut-03.blend", "peanut-04.blend", "peanut-05.blend", "peanut-06.blend", "peanut-07.blend", "peanut-08.blend", "peanut-09.blend", "peanut-10.blend", "peanut-11.blend", "peanut-12.blend", "peanut-13.blend", "peanut-14.blend", "potato-01.blend", "potato-02.blend", "potato-03.blend", "potato-04.blend", "potato-05.blend", "potato-06.blend", "potato-07.blend", "potato-08.blend", "potato-09.blend", "potato-10.blend", "potato-11.blend", "potato-12.blend", "potato-13.blend", "potato-14.blend", "sweet-01.blend", "sweet-02.blend", "sweet-03.blend", "sweet-04.blend", "sweet-05.blend", "sweet-06.blend", "sweet-07.blend", "sweet-08.blend", "sweet-09.blend", "sweet-10.blend", "sweet-11.blend", "sweet-12.blend", "sweet-13.blend", "sweet-14.blend"])
function links351(index,mode){
 const area=el('release351'),[k,c]=D[index], crop=k.split('-')[0],group=Math.floor(index/42)+1
 area.replaceChildren()
 function add(parent,n,title){
  if(!sizes351[n])throw Error('缺少资源 '+n)
  const a=document.createElement('a'),label=document.createElement('b'),size=document.createElement('span')
  a.href=(updated361.has(n)?release351.replace('assets-v35/','assets-v36-1/'):release351)+n;a.target='_blank';a.rel='noopener noreferrer'
  label.textContent=title;size.textContent=(sizes351[n]/1000000).toFixed(2)+' MB ↓'
  a.append(label,size);parent.append(a)
 }
 if(mode===2)add(area,'hegu-set-'+group+'.zip','Blender · 本辑 42 期')
 else if(mode===1)add(area,'hegu-'+crop+'.zip','Blender · '+c+'全生育期')
 else{
  add(area,k+'.blend','Blender · 第 '+Number(k.split('-')[1])+' 期')
  const extra=Object.keys(sizes351).filter(n=>n.startsWith(k+'-')&&n.endsWith('.blend'))
  const labels={boot:'孕穗特写',head:'穗部特写',loose:'散穗型',tight:'紧穗型',droop:'下垂穗型',erect:'直立穗型'}
  for(const n of extra)add(area,n,labels[n.slice(k.length+1,-6)]||n)
 }
 const help=document.createElement('small')
 help.textContent='由 GitHub Releases 提供。下方网页生成的 ZIP 不含 .blend 文件。'
 area.append(help)
}
function setScope(i){resetKit()
 el('scopes').children[2].hidden=selected>=210;if(selected>=210&&i===2)i=1
 strip.hidden=true;el('scopes').hidden=el('actions').hidden=el('launchStrip').hidden=false

 scope=i
 links351(selected,i)
 const hasPiece=!i&&!atHome&&selected===active&&ready===key&&(key!==D[active][0]||layer)&&!before&&!blind
 el('pieceDownloads').hidden=!hasPiece
 if(hasPiece)el('pieceTitle').textContent='当前局部 · '+(layer||partName(key))
 const [,crop,stage]=D[selected]
 ;[...el('scopes').children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.onclick=()=>setScope(j)})
 el('dlTitle').textContent=[crop+' · '+stage,crop+' · 全生育期',selected<42?'水稻、小麦与玉米':selected<84?'油菜、大豆与花生':selected<126?'棉花、马铃薯与甘薯':selected<168?'黄瓜、番茄与辣椒':'芹菜、莴笋与甘蓝'][i]
 el('single').hidden=i!==0;el('options').hidden=i===2
 angle.options[0].disabled=i!==0||!ready||atHome||selected!==active
 if(angle.options[0].disabled&&angle.value==='current')angle.value='front'
 const rows=[
 [['png','下载图片','PNG 渲染图 · 可在图片设置中更改视角','PNG'],['pdf','生育期观察卡','标准图、局部图与识别要点','PDF'],['stage','本期图文与模型','GLB、OBJ、所选图片与观察卡','ZIP']],
 [['models','14 期模型合集','每期含 GLB、OBJ','ZIP'],['images','14 张高清图片','统一使用所选视角、背景及尺寸','ZIP'],['book','全生育期图鉴','14 页 A4 · 含整株与局部图','PDF']],
 [['all','本辑 42 期资源','GLB、OBJ、正视透明图、观察卡与分册','ZIP']]
 ][i]
 el('actions').replaceChildren(...rows.map(([id,title,sub,type])=>{
  const b=document.createElement('button');b.dataset.file=id
  b.innerHTML='<b>'+title+'</b><span>'+sub+'</span><i>'+type+' ↓</i>';return b
 }))
 el('dlNote').textContent=['“当前视角”保留局部与旋转效果。标准视图展示完整模型。PNG 为渲染图。','批量文件在本机生成，模型合集较大，推荐电脑操作。','本辑共 42 期，建议使用电脑和稳定网络。生成期间请保持页面打开，手机建议按作物下载。'][i]
 if(typeof embeddedWorker!=='undefined'){
  box.querySelector('[data-file="blend"]').hidden=true
  box.querySelectorAll('#actions span').forEach(b=>b.textContent=b.textContent.replace('Blender、','').replace('三种模型格式','GLB、OBJ').replace('三种模型','GLB 和 OBJ'))
  el('dlNote').textContent='离线版可下载 GLB、OBJ、PNG 和 PDF。Blender 源文件收录在完整网站包内。'
 }
 if(!i){
  el('actions').querySelector('span').textContent=el('paper').selectedOptions[0].textContent+' · '+angle.selectedOptions[0].textContent+' · '+el('pixels').value+' px'
  if(hasPiece)el('dlNote').textContent='局部模型单独下载。资源包中的三维文件为完整模型。'
 }
 status.textContent=''
}
function end(msg=''){
 job++;worker?.terminate();worker=null
 meter.hidden=stop.hidden=true;el('choices').disabled=false
 for(const b of el('scopes').children)b.disabled=false
 status.textContent=msg
}
const sel=el('dlStage')
window.pickDownload=i=>{
 if(blind)return
 selected=i;el('paper').value='clear'
 const first=i-i%14
 sel.replaceChildren(...D.slice(first,first+14).map((row,j)=>new Option(String(j+1).padStart(2,'0')+'　'+row[2],first+j)))
 sel.value=String(i);el('options').open=false;angle.value=atHome?'front':'current';setScope(0);box.showModal()
}
el('paper').onchange=angle.onchange=el('pixels').onchange=()=>setScope(scope)
sel.onchange=()=>{selected=Number(sel.value);setScope(0)}
open.onclick=()=>window.pickDownload(active)
el('quick').onclick=async()=>{
 if(!ready||blind)return
 const btn=el('quick');btn.disabled=true
 const label=D[active][1]+'_'+D[active][2]+'_'+(layer||partName(key))
 try{
  let out
  try{draw(2048);out=canvas(v.width,v.height);out.getContext('2d').drawImage(v,0,0)}finally{draw()}
  save(await blob(out,'image/png'),'禾谷图鉴_'+label+'_透明.png')
 }catch{window.pickDownload(active)}finally{btn.disabled=false}
}
el('terms').onclick=el('licence').onclick=()=>el('licDialog').showModal()
el('ask').onclick=el('feedback').onclick=()=>el('contact').showModal()
el('copyName').onclick=async()=>{
 const name='木易的田间工具箱'
 try{await navigator.clipboard.writeText(name);el('copyName').textContent='已复制公众号名称'}catch{prompt('复制公众号名称',name)}
}
stop.onclick=()=>end('已取消生成。')
box.onclose=()=>{stopPreview();end()}
box.onclick=async e=>{
 const choice=e.target.closest('[data-file]')?.dataset.file,piece=['partglb','partobj'].includes(choice),kind=piece?choice.slice(4):choice
 if(!kind||blind||worker)return
 if(kind==='blend'){el('release351').querySelector('a')?.click();return}
 const id=++job,at=selected,group=Math.floor(at/14)*14
 const rows=kind==='strip'?picked():piece?[[key,...D[at].slice(1)]]:scope===2?D.slice(42*Math.floor(at/42),42*(1+Math.floor(at/42))):scope?D.slice(group,group+14):[D[at]]
 if(!rows.length)return
 const image=['stage','png'].includes(kind)&&angle.value==='current'
 const base=scope===2?(at<42?'第一辑':at<84?'第二辑':at<126?'第三辑':at<168?'第四辑':'第五辑'):D[at][1]+(scope?'_14期':'_'+D[at][0].slice(-2)+'_'+D[at][2])
 const opts={layer:piece?layer:null,piece,kind,rows,angle:scope===2?'front':angle.value,white:scope!==2&&el('paper').value==='white',px:scope===2?2048:+el('pixels').value,assets,names,stages:D,online:location.hostname==='ymuyi20-web.github.io'}
 if(kind==='preset'){opts.preset=e.target.closest('[data-file]').dataset.preset;opts.px=+el('presetPixels').value}
 if(kind.startsWith('field'))Object.assign(opts,config16())
 if(kind==='strip'){Object.assign(opts,{mode:el('mode').value,part:el('part16').value,align:el('align16').checked,line:el('line16').checked});opts.angle=el('stripAngle').value;opts.white=el('whiteStrip').checked;opts.labels=el('captions').checked}
 status.textContent='正在准备资源…';stop.hidden=meter.hidden=false;meter.removeAttribute('value')
 el('choices').disabled=true
 for(const b of el('scopes').children)b.disabled=true
 try{
  worker=new Worker('export-worker.js?v=3611')
  worker.onerror=()=>end('生成失败，请刷新页面重试或改用新版浏览器。')
  worker.onmessage=({data:d})=>{
   if(job!==id)return
   if(d.error)return end('生成失败：'+d.error+'。请检查网络或分批下载。')
   if(d.file){
    const name=('禾谷图鉴_'+(kind==='strip'?D[at][1]:base)+'_'+(image&&layer?layer+'_':'')+d.name).replace(/[\\/:*?"<>|]/g,'-')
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

;/* mp4-muxer
MIT License

Copyright (c) 2023 Vanilagy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
/* webm-muxer
MIT License

Copyright (c) 2022 Vanilagy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
(()=>{var Rs=Object.defineProperty;var Ki=(e,t)=>{for(var i in t)Rs(e,i,{get:t[i],enumerable:!0})};var pi={};Ki(pi,{ArrayBufferTarget:()=>es,FileSystemWritableFileStreamTarget:()=>ts,Muxer:()=>qr,StreamTarget:()=>ni});var si=(e,t,i)=>{if(!t.has(e))throw TypeError("Cannot "+i)},a=(e,t,i)=>(si(e,t,"read from private field"),i?i.call(e):t.get(e)),v=(e,t,i)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,i)},A=(e,t,i,r)=>(si(e,t,"write to private field"),r?r.call(e,i):t.set(e,i),i),Vs=(e,t,i,r)=>({set _(n){A(e,t,n,i)},get _(){return a(e,t,r)}}),y=(e,t,i)=>(si(e,t,"access private method"),i),b=new Uint8Array(8),V=new DataView(b.buffer),M=e=>[(e%256+256)%256],C=e=>(V.setUint16(0,e,!1),[b[0],b[1]]),Ps=e=>(V.setInt16(0,e,!1),[b[0],b[1]]),Gi=e=>(V.setUint32(0,e,!1),[b[1],b[2],b[3]]),f=e=>(V.setUint32(0,e,!1),[b[0],b[1],b[2],b[3]]),$s=e=>(V.setInt32(0,e,!1),[b[0],b[1],b[2],b[3]]),he=e=>(V.setUint32(0,Math.floor(e/2**32),!1),V.setUint32(4,e,!1),[b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]]),ri=e=>(V.setInt16(0,2**8*e,!1),[b[0],b[1]]),N=e=>(V.setInt32(0,2**16*e,!1),[b[0],b[1],b[2],b[3]]),Kt=e=>(V.setInt32(0,2**30*e,!1),[b[0],b[1],b[2],b[3]]),D=(e,t=!1)=>{let i=Array(e.length).fill(null).map((r,n)=>e.charCodeAt(n));return t&&i.push(0),i},bt=e=>e&&e[e.length-1],ai=e=>{let t;for(let i of e)(!t||i.presentationTimestamp>t.presentationTimestamp)&&(t=i);return t},R=(e,t,i=!0)=>{let r=e*t;return i?Math.round(r):r},Zi=e=>{let t=e*(Math.PI/180),i=Math.cos(t),r=Math.sin(t);return[i,r,0,-r,i,0,0,0,1]},Yi=Zi(0),Qi=e=>[N(e[0]),N(e[1]),Kt(e[2]),N(e[3]),N(e[4]),Kt(e[5]),N(e[6]),N(e[7]),Kt(e[8])],Re=e=>!e||typeof e!="object"?e:Array.isArray(e)?e.map(Re):Object.fromEntries(Object.entries(e).map(([t,i])=>[t,Re(i)])),ve=e=>e>=0&&e<2**32,E=(e,t,i)=>({type:e,contents:t&&new Uint8Array(t.flat(10)),children:i}),k=(e,t,i,r,n)=>E(e,[M(t),Gi(i),r??[]],n),Hs=e=>{let t=512;return e.fragmented?E("ftyp",[D("iso5"),f(t),D("iso5"),D("iso6"),D("mp41")]):E("ftyp",[D("isom"),f(t),D("isom"),e.holdsAvc?D("avc1"):[],D("mp41")])},Xt=e=>({type:"mdat",largeSize:e}),js=e=>({type:"free",size:e}),pt=(e,t,i=!1)=>E("moov",null,[qs(t,e),...e.map(r=>Ks(r,t)),i?kr(e):null]),qs=(e,t)=>{let i=R(Math.max(0,...t.filter(l=>l.samples.length>0).map(l=>{let d=ai(l.samples);return d.presentationTimestamp+d.duration})),Yt),r=Math.max(...t.map(l=>l.id))+1,n=!ve(e)||!ve(i),h=n?he:f;return k("mvhd",+n,0,[h(e),h(e),f(Yt),h(i),N(1),ri(1),Array(10).fill(0),Qi(Yi),Array(24).fill(0),f(r)])},Ks=(e,t)=>E("trak",null,[Xs(e,t),Gs(e,t)]),Xs=(e,t)=>{let i=ai(e.samples),r=R(i?i.presentationTimestamp+i.duration:0,Yt),n=!ve(t)||!ve(r),h=n?he:f,l;return e.info.type==="video"?l=typeof e.info.rotation=="number"?Zi(e.info.rotation):e.info.rotation:l=Yi,k("tkhd",+n,3,[h(t),h(t),f(e.id),f(0),h(r),Array(8).fill(0),C(0),C(0),ri(e.info.type==="audio"?1:0),C(0),Qi(l),N(e.info.type==="video"?e.info.width:0),N(e.info.type==="video"?e.info.height:0)])},Gs=(e,t)=>E("mdia",null,[Zs(e,t),Ys(e.info.type==="video"?"vide":"soun"),Qs(e)]),Zs=(e,t)=>{let i=ai(e.samples),r=R(i?i.presentationTimestamp+i.duration:0,e.timescale),n=!ve(t)||!ve(r),h=n?he:f;return k("mdhd",+n,0,[h(t),h(t),f(e.timescale),h(r),C(21956),C(0)])},Ys=e=>k("hdlr",0,0,[D("mhlr"),D(e),f(0),f(0),f(0),D("mp4-muxer-hdlr",!0)]),Qs=e=>E("minf",null,[e.info.type==="video"?Js():er(),tr(),rr(e)]),Js=()=>k("vmhd",0,1,[C(0),C(0),C(0),C(0)]),er=()=>k("smhd",0,0,[C(0),C(0)]),tr=()=>E("dinf",null,[ir()]),ir=()=>k("dref",0,0,[f(1)],[sr()]),sr=()=>k("url ",0,1),rr=e=>{let t=e.compositionTimeOffsetTable.length>1||e.compositionTimeOffsetTable.some(i=>i.sampleCompositionTimeOffset!==0);return E("stbl",null,[ar(e),vr(e),yr(e),br(e),Tr(e),Cr(e),t?Sr(e):null])},ar=e=>k("stsd",0,0,[f(1)],[e.info.type==="video"?nr(Dr[e.info.codec],e):pr(Fr[e.info.codec],e)]),nr=(e,t)=>E(e,[Array(6).fill(0),C(1),C(0),C(0),Array(12).fill(0),C(t.info.width),C(t.info.height),f(4718592),f(4718592),f(0),C(1),Array(32).fill(0),C(24),Ps(65535)],[Or[t.info.codec](t),t.info.decoderConfig.colorSpace?dr(t):null]),hr={bt709:1,bt470bg:5,smpte170m:6},or={bt709:1,smpte170m:6,"iec61966-2-1":13},lr={rgb:0,bt709:1,bt470bg:5,smpte170m:6},dr=e=>E("colr",[D("nclx"),C(hr[e.info.decoderConfig.colorSpace.primaries]),C(or[e.info.decoderConfig.colorSpace.transfer]),C(lr[e.info.decoderConfig.colorSpace.matrix]),M((e.info.decoderConfig.colorSpace.fullRange?1:0)<<7)]),fr=e=>e.info.decoderConfig&&E("avcC",[...new Uint8Array(e.info.decoderConfig.description)]),ur=e=>e.info.decoderConfig&&E("hvcC",[...new Uint8Array(e.info.decoderConfig.description)]),mr=e=>{if(!e.info.decoderConfig)return null;let t=e.info.decoderConfig;if(!t.colorSpace)throw new Error("'colorSpace' is required in the decoder config for VP9.");let i=t.codec.split("."),r=Number(i[1]),n=Number(i[2]),d=(Number(i[3])<<4)+(0<<1)+Number(t.colorSpace.fullRange);return k("vpcC",1,0,[M(r),M(n),M(d),M(2),M(2),M(2),C(0)])},cr=()=>{let i=(1<<7)+1;return E("av1C",[i,0,0,0])},pr=(e,t)=>E(e,[Array(6).fill(0),C(1),C(0),C(0),f(0),C(t.info.numberOfChannels),C(16),C(0),C(0),N(t.info.sampleRate)],[Lr[t.info.codec](t)]),wr=e=>{let t=new Uint8Array(e.info.decoderConfig.description);return k("esds",0,0,[f(58753152),M(32+t.byteLength),C(1),M(0),f(75530368),M(18+t.byteLength),M(64),M(21),Gi(0),f(130071),f(130071),f(92307584),M(t.byteLength),...t,f(109084800),M(1),M(2)])},gr=e=>{let t=3840,i=0,r=e.info.decoderConfig?.description;if(r){if(r.byteLength<18)throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");let n=ArrayBuffer.isView(r)?new DataView(r.buffer,r.byteOffset,r.byteLength):new DataView(r);t=n.getUint16(10,!0),i=n.getInt16(14,!0)}return E("dOps",[M(0),M(e.info.numberOfChannels),C(t),f(e.info.sampleRate),ri(i),M(0)])},vr=e=>k("stts",0,0,[f(e.timeToSampleTable.length),e.timeToSampleTable.map(t=>[f(t.sampleCount),f(t.sampleDelta)])]),yr=e=>{if(e.samples.every(i=>i.type==="key"))return null;let t=[...e.samples.entries()].filter(([,i])=>i.type==="key");return k("stss",0,0,[f(t.length),t.map(([i])=>f(i+1))])},br=e=>k("stsc",0,0,[f(e.compactlyCodedChunkTable.length),e.compactlyCodedChunkTable.map(t=>[f(t.firstChunk),f(t.samplesPerChunk),f(1)])]),Tr=e=>k("stsz",0,0,[f(0),f(e.samples.length),e.samples.map(t=>f(t.size))]),Cr=e=>e.finalizedChunks.length>0&&bt(e.finalizedChunks).offset>=2**32?k("co64",0,0,[f(e.finalizedChunks.length),e.finalizedChunks.map(t=>he(t.offset))]):k("stco",0,0,[f(e.finalizedChunks.length),e.finalizedChunks.map(t=>f(t.offset))]),Sr=e=>k("ctts",0,0,[f(e.compositionTimeOffsetTable.length),e.compositionTimeOffsetTable.map(t=>[f(t.sampleCount),f(t.sampleCompositionTimeOffset)])]),kr=e=>E("mvex",null,e.map(_r)),_r=e=>k("trex",0,0,[f(e.id),f(1),f(0),f(0),f(0)]),Xi=(e,t)=>E("moof",null,[Er(e),...t.map(Mr)]),Er=e=>k("mfhd",0,0,[f(e)]),Ji=e=>{let t=0,i=0,r=0,n=0,h=e.type==="delta";return i|=+h,h?t|=1:t|=2,t<<24|i<<16|r<<8|n},Mr=e=>E("traf",null,[Wr(e),Ar(e),zr(e)]),Wr=e=>{let t=0;t|=8,t|=16,t|=32,t|=131072;let i=e.currentChunk.samples[1]??e.currentChunk.samples[0],r={duration:i.timescaleUnitsToNextSample,size:i.size,flags:Ji(i)};return k("tfhd",0,t,[f(e.id),f(r.duration),f(r.size),f(r.flags)])},Ar=e=>k("tfdt",1,0,[he(R(e.currentChunk.startTimestamp,e.timescale))]),zr=e=>{let t=e.currentChunk.samples.map(O=>O.timescaleUnitsToNextSample),i=e.currentChunk.samples.map(O=>O.size),r=e.currentChunk.samples.map(Ji),n=e.currentChunk.samples.map(O=>R(O.presentationTimestamp-O.decodeTimestamp,e.timescale)),h=new Set(t),l=new Set(i),d=new Set(r),S=new Set(n),_=d.size===2&&r[0]!==r[1],F=h.size>1,q=l.size>1,Fe=!_&&d.size>1,ct=S.size>1||[...S].some(O=>O!==0),L=0;return L|=1,L|=4*+_,L|=256*+F,L|=512*+q,L|=1024*+Fe,L|=2048*+ct,k("trun",1,L,[f(e.currentChunk.samples.length),f(e.currentChunk.offset-e.currentChunk.moofOffset||0),_?f(r[0]):[],e.currentChunk.samples.map((O,Le)=>[F?f(t[Le]):[],q?f(i[Le]):[],Fe?f(r[Le]):[],ct?$s(n[Le]):[]])])},Ir=e=>E("mfra",null,[...e.map(Br),Ur()]),Br=(e,t)=>k("tfra",1,0,[f(e.id),f(63),f(e.finalizedChunks.length),e.finalizedChunks.map(r=>[he(R(r.startTimestamp,e.timescale)),he(r.moofOffset),f(t+1),f(1),f(1)])]),Ur=()=>k("mfro",0,0,[f(0)]),Dr={avc:"avc1",hevc:"hvc1",vp9:"vp09",av1:"av01"},Or={avc:fr,hevc:ur,vp9:mr,av1:cr},Fr={aac:"mp4a",opus:"Opus"},Lr={aac:wr,opus:gr};var Et=class{},es=class extends Et{constructor(){super(...arguments),this.buffer=null}},ni=class extends Et{constructor(e){if(super(),this.options=e,typeof e!="object")throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");if(e.onData){if(typeof e.onData!="function")throw new TypeError("options.onData, when provided, must be a function.");if(e.onData.length<2)throw new TypeError("options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs.")}if(e.chunked!==void 0&&typeof e.chunked!="boolean")throw new TypeError("options.chunked, when provided, must be a boolean.");if(e.chunkSize!==void 0&&(!Number.isInteger(e.chunkSize)||e.chunkSize<1024))throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.")}},ts=class extends Et{constructor(e,t){if(super(),this.stream=e,this.options=t,!(e instanceof FileSystemWritableFileStream))throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");if(t!==void 0&&typeof t!="object")throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");if(t&&t.chunkSize!==void 0&&(!Number.isInteger(t.chunkSize)||t.chunkSize<=0))throw new TypeError("options.chunkSize, when provided, must be a positive integer")}},ie,pe,is=class{constructor(){this.pos=0,v(this,ie,new Uint8Array(8)),v(this,pe,new DataView(a(this,ie).buffer)),this.offsets=new WeakMap}seek(e){this.pos=e}writeU32(e){a(this,pe).setUint32(0,e,!1),this.write(a(this,ie).subarray(0,4))}writeU64(e){a(this,pe).setUint32(0,Math.floor(e/2**32),!1),a(this,pe).setUint32(4,e,!1),this.write(a(this,ie).subarray(0,8))}writeAscii(e){for(let t=0;t<e.length;t++)a(this,pe).setUint8(t%8,e.charCodeAt(t)),t%8===7&&this.write(a(this,ie));e.length%8!==0&&this.write(a(this,ie).subarray(0,e.length%8))}writeBox(e){if(this.offsets.set(e,this.pos),e.contents&&!e.children)this.writeBoxHeader(e,e.size??e.contents.byteLength+8),this.write(e.contents);else{let t=this.pos;if(this.writeBoxHeader(e,0),e.contents&&this.write(e.contents),e.children)for(let n of e.children)n&&this.writeBox(n);let i=this.pos,r=e.size??i-t;this.seek(t),this.writeBoxHeader(e,r),this.seek(i)}}writeBoxHeader(e,t){this.writeU32(e.largeSize?1:t),this.writeAscii(e.type),e.largeSize&&this.writeU64(t)}measureBoxHeader(e){return 8+(e.largeSize?8:0)}patchBox(e){let t=this.pos;this.seek(this.offsets.get(e)),this.writeBox(e),this.seek(t)}measureBox(e){if(e.contents&&!e.children)return this.measureBoxHeader(e)+e.contents.byteLength;{let t=this.measureBoxHeader(e);if(e.contents&&(t+=e.contents.byteLength),e.children)for(let i of e.children)i&&(t+=this.measureBox(i));return t}}};ie=new WeakMap;pe=new WeakMap;var wt,ne,je,xe,gt,Gt,xr=class extends is{constructor(e){super(),v(this,gt),v(this,wt,void 0),v(this,ne,new ArrayBuffer(2**16)),v(this,je,new Uint8Array(a(this,ne))),v(this,xe,0),A(this,wt,e)}write(e){y(this,gt,Gt).call(this,this.pos+e.byteLength),a(this,je).set(e,this.pos),this.pos+=e.byteLength,A(this,xe,Math.max(a(this,xe),this.pos))}finalize(){y(this,gt,Gt).call(this,this.pos),a(this,wt).buffer=a(this,ne).slice(0,Math.max(a(this,xe),this.pos))}};wt=new WeakMap;ne=new WeakMap;je=new WeakMap;xe=new WeakMap;gt=new WeakSet;Gt=function(e){let t=a(this,ne).byteLength;for(;t<e;)t*=2;if(t===a(this,ne).byteLength)return;let i=new ArrayBuffer(t),r=new Uint8Array(i);r.set(a(this,je),0),A(this,ne,i),A(this,je,r)};var Nr=2**24,Rr=2,Ve,se,Ne,X,B,Tt,Zt,hi,ss,oi,rs,Pe,Ct,li=class extends is{constructor(e){super(),v(this,Tt),v(this,hi),v(this,oi),v(this,Pe),v(this,Ve,void 0),v(this,se,[]),v(this,Ne,void 0),v(this,X,void 0),v(this,B,[]),A(this,Ve,e),A(this,Ne,e.options?.chunked??!1),A(this,X,e.options?.chunkSize??Nr)}write(e){a(this,se).push({data:e.slice(),start:this.pos}),this.pos+=e.byteLength}flush(){if(a(this,se).length===0)return;let e=[],t=[...a(this,se)].sort((i,r)=>i.start-r.start);e.push({start:t[0].start,size:t[0].data.byteLength});for(let i=1;i<t.length;i++){let r=e[e.length-1],n=t[i];n.start<=r.start+r.size?r.size=Math.max(r.size,n.start+n.data.byteLength-r.start):e.push({start:n.start,size:n.data.byteLength})}for(let i of e){i.data=new Uint8Array(i.size);for(let r of a(this,se))i.start<=r.start&&r.start<i.start+i.size&&i.data.set(r.data,r.start-i.start);a(this,Ne)?(y(this,Tt,Zt).call(this,i.data,i.start),y(this,Pe,Ct).call(this)):a(this,Ve).options.onData?.(i.data,i.start)}a(this,se).length=0}finalize(){a(this,Ne)&&y(this,Pe,Ct).call(this,!0)}};Ve=new WeakMap;se=new WeakMap;Ne=new WeakMap;X=new WeakMap;B=new WeakMap;Tt=new WeakSet;Zt=function(e,t){let i=a(this,B).findIndex(d=>d.start<=t&&t<d.start+a(this,X));i===-1&&(i=y(this,oi,rs).call(this,t));let r=a(this,B)[i],n=t-r.start,h=e.subarray(0,Math.min(a(this,X)-n,e.byteLength));r.data.set(h,n);let l={start:n,end:n+h.byteLength};if(y(this,hi,ss).call(this,r,l),r.written[0].start===0&&r.written[0].end===a(this,X)&&(r.shouldFlush=!0),a(this,B).length>Rr){for(let d=0;d<a(this,B).length-1;d++)a(this,B)[d].shouldFlush=!0;y(this,Pe,Ct).call(this)}h.byteLength<e.byteLength&&y(this,Tt,Zt).call(this,e.subarray(h.byteLength),t+h.byteLength)};hi=new WeakSet;ss=function(e,t){let i=0,r=e.written.length-1,n=-1;for(;i<=r;){let h=Math.floor(i+(r-i+1)/2);e.written[h].start<=t.start?(i=h+1,n=h):r=h-1}for(e.written.splice(n+1,0,t),(n===-1||e.written[n].end<t.start)&&n++;n<e.written.length-1&&e.written[n].end>=e.written[n+1].start;)e.written[n].end=Math.max(e.written[n].end,e.written[n+1].end),e.written.splice(n+1,1)};oi=new WeakSet;rs=function(e){let i={start:Math.floor(e/a(this,X))*a(this,X),data:new Uint8Array(a(this,X)),written:[],shouldFlush:!1};return a(this,B).push(i),a(this,B).sort((r,n)=>r.start-n.start),a(this,B).indexOf(i)};Pe=new WeakSet;Ct=function(e=!1){for(let t=0;t<a(this,B).length;t++){let i=a(this,B)[t];if(!(!i.shouldFlush&&!e)){for(let r of i.written)a(this,Ve).options.onData?.(i.data.subarray(r.start,r.end),i.start+r.start);a(this,B).splice(t--,1)}}};var Vr=class extends li{constructor(e){super(new ni({onData:(t,i)=>e.stream.write({type:"write",data:t,position:i}),chunked:!0,chunkSize:e.options?.chunkSize}))}},Yt=1e3,Pr=["avc","hevc","vp9","av1"],$r=["aac","opus"],Hr=2082844800,jr=["strict","offset","cross-track-offset"],c,g,St,I,z,W,we,ge,di,re,ae,$e,Qt,as,Jt,ns,fi,hs,ei,os,ui,ls,vt,ti,x,K,mi,ds,He,kt,_t,ci,ye,qe,yt,ii,qr=class{constructor(e){if(v(this,Qt),v(this,Jt),v(this,fi),v(this,ei),v(this,ui),v(this,vt),v(this,x),v(this,mi),v(this,He),v(this,_t),v(this,ye),v(this,yt),v(this,c,void 0),v(this,g,void 0),v(this,St,void 0),v(this,I,void 0),v(this,z,null),v(this,W,null),v(this,we,Math.floor(Date.now()/1e3)+Hr),v(this,ge,[]),v(this,di,1),v(this,re,[]),v(this,ae,[]),v(this,$e,!1),y(this,Qt,as).call(this,e),e.video=Re(e.video),e.audio=Re(e.audio),e.fastStart=Re(e.fastStart),this.target=e.target,A(this,c,{firstTimestampBehavior:"strict",...e}),e.target instanceof es)A(this,g,new xr(e.target));else if(e.target instanceof ni)A(this,g,new li(e.target));else if(e.target instanceof ts)A(this,g,new Vr(e.target));else throw new Error(`Invalid target: ${e.target}`);y(this,ei,os).call(this),y(this,Jt,ns).call(this)}addVideoChunk(e,t,i,r){if(!(e instanceof EncodedVideoChunk))throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");if(t&&typeof t!="object")throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");if(i!==void 0&&(!Number.isFinite(i)||i<0))throw new TypeError("addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number.");if(r!==void 0&&!Number.isFinite(r))throw new TypeError("addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number.");let n=new Uint8Array(e.byteLength);e.copyTo(n),this.addVideoChunkRaw(n,e.type,i??e.timestamp,e.duration,t,r)}addVideoChunkRaw(e,t,i,r,n,h){if(!(e instanceof Uint8Array))throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");if(t!=="key"&&t!=="delta")throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(i)||i<0)throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");if(!Number.isFinite(r)||r<0)throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");if(n&&typeof n!="object")throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");if(h!==void 0&&!Number.isFinite(h))throw new TypeError("addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number.");if(y(this,yt,ii).call(this),!a(this,c).video)throw new Error("No video track declared.");if(typeof a(this,c).fastStart=="object"&&a(this,z).samples.length===a(this,c).fastStart.expectedVideoChunks)throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${a(this,c).fastStart.expectedVideoChunks}).`);let l=y(this,vt,ti).call(this,a(this,z),e,t,i,r,n,h);if(a(this,c).fastStart==="fragmented"&&a(this,W)){for(;a(this,ae).length>0&&a(this,ae)[0].decodeTimestamp<=l.decodeTimestamp;){let d=a(this,ae).shift();y(this,x,K).call(this,a(this,W),d)}l.decodeTimestamp<=a(this,W).lastDecodeTimestamp?y(this,x,K).call(this,a(this,z),l):a(this,re).push(l)}else y(this,x,K).call(this,a(this,z),l)}addAudioChunk(e,t,i){if(!(e instanceof EncodedAudioChunk))throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");if(t&&typeof t!="object")throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");if(i!==void 0&&(!Number.isFinite(i)||i<0))throw new TypeError("addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number.");let r=new Uint8Array(e.byteLength);e.copyTo(r),this.addAudioChunkRaw(r,e.type,i??e.timestamp,e.duration,t)}addAudioChunkRaw(e,t,i,r,n){if(!(e instanceof Uint8Array))throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");if(t!=="key"&&t!=="delta")throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(i)||i<0)throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");if(!Number.isFinite(r)||r<0)throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");if(n&&typeof n!="object")throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");if(y(this,yt,ii).call(this),!a(this,c).audio)throw new Error("No audio track declared.");if(typeof a(this,c).fastStart=="object"&&a(this,W).samples.length===a(this,c).fastStart.expectedAudioChunks)throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${a(this,c).fastStart.expectedAudioChunks}).`);let h=y(this,vt,ti).call(this,a(this,W),e,t,i,r,n);if(a(this,c).fastStart==="fragmented"&&a(this,z)){for(;a(this,re).length>0&&a(this,re)[0].decodeTimestamp<=h.decodeTimestamp;){let l=a(this,re).shift();y(this,x,K).call(this,a(this,z),l)}h.decodeTimestamp<=a(this,z).lastDecodeTimestamp?y(this,x,K).call(this,a(this,W),h):a(this,ae).push(h)}else y(this,x,K).call(this,a(this,W),h)}finalize(){if(a(this,$e))throw new Error("Cannot finalize a muxer more than once.");if(a(this,c).fastStart==="fragmented"){for(let t of a(this,re))y(this,x,K).call(this,a(this,z),t);for(let t of a(this,ae))y(this,x,K).call(this,a(this,W),t);y(this,_t,ci).call(this,!1)}else a(this,z)&&y(this,He,kt).call(this,a(this,z)),a(this,W)&&y(this,He,kt).call(this,a(this,W));let e=[a(this,z),a(this,W)].filter(Boolean);if(a(this,c).fastStart==="in-memory"){let t;for(let r=0;r<2;r++){let n=pt(e,a(this,we)),h=a(this,g).measureBox(n);t=a(this,g).measureBox(a(this,I));let l=a(this,g).pos+h+t;for(let d of a(this,ge)){d.offset=l;for(let{data:S}of d.samples)l+=S.byteLength,t+=S.byteLength}if(l<2**32)break;t>=2**32&&(a(this,I).largeSize=!0)}let i=pt(e,a(this,we));a(this,g).writeBox(i),a(this,I).size=t,a(this,g).writeBox(a(this,I));for(let r of a(this,ge))for(let n of r.samples)a(this,g).write(n.data),n.data=null}else if(a(this,c).fastStart==="fragmented"){let t=a(this,g).pos,i=Ir(e);a(this,g).writeBox(i);let r=a(this,g).pos-t;a(this,g).seek(a(this,g).pos-4),a(this,g).writeU32(r)}else{let t=a(this,g).offsets.get(a(this,I)),i=a(this,g).pos-t;a(this,I).size=i,a(this,I).largeSize=i>=2**32,a(this,g).patchBox(a(this,I));let r=pt(e,a(this,we));if(typeof a(this,c).fastStart=="object"){a(this,g).seek(a(this,St)),a(this,g).writeBox(r);let n=t-a(this,g).pos;a(this,g).writeBox(js(n))}else a(this,g).writeBox(r)}y(this,ye,qe).call(this),a(this,g).finalize(),A(this,$e,!0)}};c=new WeakMap;g=new WeakMap;St=new WeakMap;I=new WeakMap;z=new WeakMap;W=new WeakMap;we=new WeakMap;ge=new WeakMap;di=new WeakMap;re=new WeakMap;ae=new WeakMap;$e=new WeakMap;Qt=new WeakSet;as=function(e){if(typeof e!="object")throw new TypeError("The muxer requires an options object to be passed to its constructor.");if(!(e.target instanceof Et))throw new TypeError("The target must be provided and an instance of Target.");if(e.video){if(!Pr.includes(e.video.codec))throw new TypeError(`Unsupported video codec: ${e.video.codec}`);if(!Number.isInteger(e.video.width)||e.video.width<=0)throw new TypeError(`Invalid video width: ${e.video.width}. Must be a positive integer.`);if(!Number.isInteger(e.video.height)||e.video.height<=0)throw new TypeError(`Invalid video height: ${e.video.height}. Must be a positive integer.`);let t=e.video.rotation;if(typeof t=="number"&&![0,90,180,270].includes(t))throw new TypeError(`Invalid video rotation: ${t}. Has to be 0, 90, 180 or 270.`);if(Array.isArray(t)&&(t.length!==9||t.some(i=>typeof i!="number")))throw new TypeError(`Invalid video transformation matrix: ${t.join()}`);if(e.video.frameRate!==void 0&&(!Number.isInteger(e.video.frameRate)||e.video.frameRate<=0))throw new TypeError(`Invalid video frame rate: ${e.video.frameRate}. Must be a positive integer.`)}if(e.audio){if(!$r.includes(e.audio.codec))throw new TypeError(`Unsupported audio codec: ${e.audio.codec}`);if(!Number.isInteger(e.audio.numberOfChannels)||e.audio.numberOfChannels<=0)throw new TypeError(`Invalid number of audio channels: ${e.audio.numberOfChannels}. Must be a positive integer.`);if(!Number.isInteger(e.audio.sampleRate)||e.audio.sampleRate<=0)throw new TypeError(`Invalid audio sample rate: ${e.audio.sampleRate}. Must be a positive integer.`)}if(e.firstTimestampBehavior&&!jr.includes(e.firstTimestampBehavior))throw new TypeError(`Invalid first timestamp behavior: ${e.firstTimestampBehavior}`);if(typeof e.fastStart=="object"){if(e.video){if(e.fastStart.expectedVideoChunks===void 0)throw new TypeError("'fastStart' is an object but is missing property 'expectedVideoChunks'.");if(!Number.isInteger(e.fastStart.expectedVideoChunks)||e.fastStart.expectedVideoChunks<0)throw new TypeError("'expectedVideoChunks' must be a non-negative integer.")}if(e.audio){if(e.fastStart.expectedAudioChunks===void 0)throw new TypeError("'fastStart' is an object but is missing property 'expectedAudioChunks'.");if(!Number.isInteger(e.fastStart.expectedAudioChunks)||e.fastStart.expectedAudioChunks<0)throw new TypeError("'expectedAudioChunks' must be a non-negative integer.")}}else if(![!1,"in-memory","fragmented"].includes(e.fastStart))throw new TypeError("'fastStart' option must be false, 'in-memory', 'fragmented' or an object.");if(e.minFragmentDuration!==void 0&&(!Number.isFinite(e.minFragmentDuration)||e.minFragmentDuration<0))throw new TypeError("'minFragmentDuration' must be a non-negative number.")};Jt=new WeakSet;ns=function(){if(a(this,g).writeBox(Hs({holdsAvc:a(this,c).video?.codec==="avc",fragmented:a(this,c).fastStart==="fragmented"})),A(this,St,a(this,g).pos),a(this,c).fastStart==="in-memory")A(this,I,Xt(!1));else if(a(this,c).fastStart!=="fragmented"){if(typeof a(this,c).fastStart=="object"){let e=y(this,fi,hs).call(this);a(this,g).seek(a(this,g).pos+e)}A(this,I,Xt(!0)),a(this,g).writeBox(a(this,I))}y(this,ye,qe).call(this)};fi=new WeakSet;hs=function(){if(typeof a(this,c).fastStart!="object")return;let e=0,t=[a(this,c).fastStart.expectedVideoChunks,a(this,c).fastStart.expectedAudioChunks];for(let i of t)i&&(e+=8*Math.ceil(2/3*i),e+=4*i,e+=12*Math.ceil(2/3*i),e+=4*i,e+=8*i);return e+=4096,e};ei=new WeakSet;os=function(){if(a(this,c).video&&A(this,z,{id:1,info:{type:"video",codec:a(this,c).video.codec,width:a(this,c).video.width,height:a(this,c).video.height,rotation:a(this,c).video.rotation??0,decoderConfig:null},timescale:a(this,c).video.frameRate??57600,samples:[],finalizedChunks:[],currentChunk:null,firstDecodeTimestamp:void 0,lastDecodeTimestamp:-1,timeToSampleTable:[],compositionTimeOffsetTable:[],lastTimescaleUnits:null,lastSample:null,compactlyCodedChunkTable:[]}),a(this,c).audio&&(A(this,W,{id:a(this,c).video?2:1,info:{type:"audio",codec:a(this,c).audio.codec,numberOfChannels:a(this,c).audio.numberOfChannels,sampleRate:a(this,c).audio.sampleRate,decoderConfig:null},timescale:a(this,c).audio.sampleRate,samples:[],finalizedChunks:[],currentChunk:null,firstDecodeTimestamp:void 0,lastDecodeTimestamp:-1,timeToSampleTable:[],compositionTimeOffsetTable:[],lastTimescaleUnits:null,lastSample:null,compactlyCodedChunkTable:[]}),a(this,c).audio.codec==="aac")){let e=y(this,ui,ls).call(this,2,a(this,c).audio.sampleRate,a(this,c).audio.numberOfChannels);a(this,W).info.decoderConfig={codec:a(this,c).audio.codec,description:e,numberOfChannels:a(this,c).audio.numberOfChannels,sampleRate:a(this,c).audio.sampleRate}}};ui=new WeakSet;ls=function(e,t,i){let n=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350].indexOf(t),h=i,l="";l+=e.toString(2).padStart(5,"0"),l+=n.toString(2).padStart(4,"0"),n===15&&(l+=t.toString(2).padStart(24,"0")),l+=h.toString(2).padStart(4,"0");let d=Math.ceil(l.length/8)*8;l=l.padEnd(d,"0");let S=new Uint8Array(l.length/8);for(let _=0;_<l.length;_+=8)S[_/8]=parseInt(l.slice(_,_+8),2);return S};vt=new WeakSet;ti=function(e,t,i,r,n,h,l){let d=r/1e6,S=(r-(l??0))/1e6,_=n/1e6,F=y(this,mi,ds).call(this,d,S,e);return d=F.presentationTimestamp,S=F.decodeTimestamp,h?.decoderConfig&&(e.info.decoderConfig===null?e.info.decoderConfig=h.decoderConfig:Object.assign(e.info.decoderConfig,h.decoderConfig)),{presentationTimestamp:d,decodeTimestamp:S,duration:_,data:t,size:t.byteLength,type:i,timescaleUnitsToNextSample:R(_,e.timescale)}};x=new WeakSet;K=function(e,t){a(this,c).fastStart!=="fragmented"&&e.samples.push(t);let i=R(t.presentationTimestamp-t.decodeTimestamp,e.timescale);if(e.lastTimescaleUnits!==null){let n=R(t.decodeTimestamp,e.timescale,!1),h=Math.round(n-e.lastTimescaleUnits);if(e.lastTimescaleUnits+=h,e.lastSample.timescaleUnitsToNextSample=h,a(this,c).fastStart!=="fragmented"){let l=bt(e.timeToSampleTable);l.sampleCount===1?(l.sampleDelta=h,l.sampleCount++):l.sampleDelta===h?l.sampleCount++:(l.sampleCount--,e.timeToSampleTable.push({sampleCount:2,sampleDelta:h}));let d=bt(e.compositionTimeOffsetTable);d.sampleCompositionTimeOffset===i?d.sampleCount++:e.compositionTimeOffsetTable.push({sampleCount:1,sampleCompositionTimeOffset:i})}}else e.lastTimescaleUnits=0,a(this,c).fastStart!=="fragmented"&&(e.timeToSampleTable.push({sampleCount:1,sampleDelta:R(t.duration,e.timescale)}),e.compositionTimeOffsetTable.push({sampleCount:1,sampleCompositionTimeOffset:i}));e.lastSample=t;let r=!1;if(!e.currentChunk)r=!0;else{let n=t.presentationTimestamp-e.currentChunk.startTimestamp;if(a(this,c).fastStart==="fragmented"){let h=a(this,z)??a(this,W),l=a(this,c).minFragmentDuration??1;e===h&&t.type==="key"&&n>=l&&(r=!0,y(this,_t,ci).call(this))}else r=n>=.5}r&&(e.currentChunk&&y(this,He,kt).call(this,e),e.currentChunk={startTimestamp:t.presentationTimestamp,samples:[]}),e.currentChunk.samples.push(t)};mi=new WeakSet;ds=function(e,t,i){let r=a(this,c).firstTimestampBehavior==="strict",n=i.lastDecodeTimestamp===-1;if(r&&n&&t!==0)throw new Error(`The first chunk for your media track must have a timestamp of 0 (received DTS=${t}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`);if(a(this,c).firstTimestampBehavior==="offset"||a(this,c).firstTimestampBehavior==="cross-track-offset"){i.firstDecodeTimestamp===void 0&&(i.firstDecodeTimestamp=t);let l;a(this,c).firstTimestampBehavior==="offset"?l=i.firstDecodeTimestamp:l=Math.min(a(this,z)?.firstDecodeTimestamp??1/0,a(this,W)?.firstDecodeTimestamp??1/0),t-=l,e-=l}if(t<i.lastDecodeTimestamp)throw new Error(`Timestamps must be monotonically increasing (DTS went from ${i.lastDecodeTimestamp*1e6} to ${t*1e6}).`);return i.lastDecodeTimestamp=t,{presentationTimestamp:e,decodeTimestamp:t}};He=new WeakSet;kt=function(e){if(a(this,c).fastStart==="fragmented")throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");if(e.currentChunk){if(e.finalizedChunks.push(e.currentChunk),a(this,ge).push(e.currentChunk),(e.compactlyCodedChunkTable.length===0||bt(e.compactlyCodedChunkTable).samplesPerChunk!==e.currentChunk.samples.length)&&e.compactlyCodedChunkTable.push({firstChunk:e.finalizedChunks.length,samplesPerChunk:e.currentChunk.samples.length}),a(this,c).fastStart==="in-memory"){e.currentChunk.offset=0;return}e.currentChunk.offset=a(this,g).pos;for(let t of e.currentChunk.samples)a(this,g).write(t.data),t.data=null;y(this,ye,qe).call(this)}};_t=new WeakSet;ci=function(e=!0){if(a(this,c).fastStart!=="fragmented")throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");let t=[a(this,z),a(this,W)].filter(d=>d&&d.currentChunk);if(t.length===0)return;let i=Vs(this,di)._++;if(i===1){let d=pt(t,a(this,we),!0);a(this,g).writeBox(d)}let r=a(this,g).pos,n=Xi(i,t);a(this,g).writeBox(n);{let d=Xt(!1),S=0;for(let F of t)for(let q of F.currentChunk.samples)S+=q.size;let _=a(this,g).measureBox(d)+S;_>=2**32&&(d.largeSize=!0,_=a(this,g).measureBox(d)+S),d.size=_,a(this,g).writeBox(d)}for(let d of t){d.currentChunk.offset=a(this,g).pos,d.currentChunk.moofOffset=r;for(let S of d.currentChunk.samples)a(this,g).write(S.data),S.data=null}let h=a(this,g).pos;a(this,g).seek(a(this,g).offsets.get(n));let l=Xi(i,t);a(this,g).writeBox(l),a(this,g).seek(h);for(let d of t)d.finalizedChunks.push(d.currentChunk),a(this,ge).push(d.currentChunk),d.currentChunk=null;e&&y(this,ye,qe).call(this)};ye=new WeakSet;qe=function(){a(this,g)instanceof li&&a(this,g).flush()};yt=new WeakSet;ii=function(){if(a(this,$e))throw new Error("Cannot add new video or audio chunks after the file has been finalized.")};var qi={};Ki(qi,{ArrayBufferTarget:()=>ps,FileSystemWritableFileStreamTarget:()=>ws,Muxer:()=>ra,StreamTarget:()=>Ii,SubtitleEncoder:()=>ha});var Ai=(e,t,i)=>{if(!t.has(e))throw TypeError("Cannot "+i)},s=(e,t,i)=>(Ai(e,t,"read from private field"),i?i.call(e):t.get(e)),o=(e,t,i)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,i)},w=(e,t,i,r)=>(Ai(e,t,"write to private field"),r?r.call(e,i):t.set(e,i),i),u=(e,t,i)=>(Ai(e,t,"access private method"),i),ms=class{constructor(e){this.value=e}},zi=class{constructor(e){this.value=e}},cs=e=>e<256?1:e<65536?2:e<1<<24?3:e<2**32?4:e<2**40?5:6,Kr=e=>{if(e<127)return 1;if(e<16383)return 2;if(e<(1<<21)-1)return 3;if(e<(1<<28)-1)return 4;if(e<2**35-1)return 5;if(e<2**42-1)return 6;throw new Error("EBML VINT size not supported "+e)},be=(e,t,i)=>{let r=0;for(let n=t;n<i;n++){let h=Math.floor(n/8),l=e[h],d=7-(n&7),S=(l&1<<d)>>d;r<<=1,r|=S}return r},Xr=(e,t,i,r)=>{for(let n=t;n<i;n++){let h=Math.floor(n/8),l=e[h],d=7-(n&7);l&=~(1<<d),l|=(r&1<<i-n-1)>>i-n-1<<d,e[h]=l}};var Ht=class{},ps=class extends Ht{constructor(){super(...arguments),this.buffer=null}},Ii=class extends Ht{constructor(e){if(super(),this.options=e,typeof e!="object")throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");if(e.onData){if(typeof e.onData!="function")throw new TypeError("options.onData, when provided, must be a function.");if(e.onData.length<2)throw new TypeError("options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs.")}if(e.onHeader&&typeof e.onHeader!="function")throw new TypeError("options.onHeader, when provided, must be a function.");if(e.onCluster&&typeof e.onCluster!="function")throw new TypeError("options.onCluster, when provided, must be a function.");if(e.chunked!==void 0&&typeof e.chunked!="boolean")throw new TypeError("options.chunked, when provided, must be a boolean.");if(e.chunkSize!==void 0&&(!Number.isInteger(e.chunkSize)||e.chunkSize<1024))throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.")}},ws=class extends Ht{constructor(e,t){if(super(),this.stream=e,this.options=t,!(e instanceof FileSystemWritableFileStream))throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");if(t!==void 0&&typeof t!="object")throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");if(t&&t.chunkSize!==void 0&&(!Number.isInteger(t.chunkSize)||t.chunkSize<=0))throw new TypeError("options.chunkSize, when provided, must be a positive integer")}},ee,T,gi,gs,vi,vs,yi,ys,Mt,bi,Ti,bs,Ts=class{constructor(){o(this,gi),o(this,vi),o(this,yi),o(this,Mt),o(this,Ti),this.pos=0,o(this,ee,new Uint8Array(8)),o(this,T,new DataView(s(this,ee).buffer)),this.offsets=new WeakMap,this.dataOffsets=new WeakMap}seek(e){this.pos=e}writeEBMLVarInt(e,t=Kr(e)){let i=0;switch(t){case 1:s(this,T).setUint8(i++,128|e);break;case 2:s(this,T).setUint8(i++,64|e>>8),s(this,T).setUint8(i++,e);break;case 3:s(this,T).setUint8(i++,32|e>>16),s(this,T).setUint8(i++,e>>8),s(this,T).setUint8(i++,e);break;case 4:s(this,T).setUint8(i++,16|e>>24),s(this,T).setUint8(i++,e>>16),s(this,T).setUint8(i++,e>>8),s(this,T).setUint8(i++,e);break;case 5:s(this,T).setUint8(i++,8|e/2**32&7),s(this,T).setUint8(i++,e>>24),s(this,T).setUint8(i++,e>>16),s(this,T).setUint8(i++,e>>8),s(this,T).setUint8(i++,e);break;case 6:s(this,T).setUint8(i++,4|e/2**40&3),s(this,T).setUint8(i++,e/2**32|0),s(this,T).setUint8(i++,e>>24),s(this,T).setUint8(i++,e>>16),s(this,T).setUint8(i++,e>>8),s(this,T).setUint8(i++,e);break;default:throw new Error("Bad EBML VINT size "+t)}this.write(s(this,ee).subarray(0,i))}writeEBML(e){if(e!==null)if(e instanceof Uint8Array)this.write(e);else if(Array.isArray(e))for(let t of e)this.writeEBML(t);else if(this.offsets.set(e,this.pos),u(this,Mt,bi).call(this,e.id),Array.isArray(e.data)){let t=this.pos,i=e.size===-1?1:e.size??4;e.size===-1?u(this,gi,gs).call(this,255):this.seek(this.pos+i);let r=this.pos;if(this.dataOffsets.set(e,r),this.writeEBML(e.data),e.size!==-1){let n=this.pos-r,h=this.pos;this.seek(t),this.writeEBMLVarInt(n,i),this.seek(h)}}else if(typeof e.data=="number"){let t=e.size??cs(e.data);this.writeEBMLVarInt(t),u(this,Mt,bi).call(this,e.data,t)}else typeof e.data=="string"?(this.writeEBMLVarInt(e.data.length),u(this,Ti,bs).call(this,e.data)):e.data instanceof Uint8Array?(this.writeEBMLVarInt(e.data.byteLength,e.size),this.write(e.data)):e.data instanceof ms?(this.writeEBMLVarInt(4),u(this,vi,vs).call(this,e.data.value)):e.data instanceof zi&&(this.writeEBMLVarInt(8),u(this,yi,ys).call(this,e.data.value))}};ee=new WeakMap;T=new WeakMap;gi=new WeakSet;gs=function(e){s(this,T).setUint8(0,e),this.write(s(this,ee).subarray(0,1))};vi=new WeakSet;vs=function(e){s(this,T).setFloat32(0,e,!1),this.write(s(this,ee).subarray(0,4))};yi=new WeakSet;ys=function(e){s(this,T).setFloat64(0,e,!1),this.write(s(this,ee))};Mt=new WeakSet;bi=function(e,t=cs(e)){let i=0;switch(t){case 6:s(this,T).setUint8(i++,e/2**40|0);case 5:s(this,T).setUint8(i++,e/2**32|0);case 4:s(this,T).setUint8(i++,e>>24);case 3:s(this,T).setUint8(i++,e>>16);case 2:s(this,T).setUint8(i++,e>>8);case 1:s(this,T).setUint8(i++,e);break;default:throw new Error("Bad UINT size "+t)}this.write(s(this,ee).subarray(0,i))};Ti=new WeakSet;bs=function(e){this.write(new Uint8Array(e.split("").map(t=>t.charCodeAt(0))))};var Wt,me,nt,At,Ci,Gr=class extends Ts{constructor(e){super(),o(this,At),o(this,Wt,void 0),o(this,me,new ArrayBuffer(2**16)),o(this,nt,new Uint8Array(s(this,me))),w(this,Wt,e)}write(e){u(this,At,Ci).call(this,this.pos+e.byteLength),s(this,nt).set(e,this.pos),this.pos+=e.byteLength}finalize(){u(this,At,Ci).call(this,this.pos),s(this,Wt).buffer=s(this,me).slice(0,this.pos)}};Wt=new WeakMap;me=new WeakMap;nt=new WeakMap;At=new WeakSet;Ci=function(e){let t=s(this,me).byteLength;for(;t<e;)t*=2;if(t===s(this,me).byteLength)return;let i=new ArrayBuffer(t),r=new Uint8Array(i);r.set(s(this,nt),0),w(this,me,i),w(this,nt,r)};var Te,P,$,oe,ut=class extends Ts{constructor(e){super(),this.target=e,o(this,Te,!1),o(this,P,void 0),o(this,$,void 0),o(this,oe,void 0)}write(e){if(!s(this,Te))return;let t=this.pos;if(t<s(this,$)){if(t+e.byteLength<=s(this,$))return;e=e.subarray(s(this,$)-t),t=0}let i=t+e.byteLength-s(this,$),r=s(this,P).byteLength;for(;r<i;)r*=2;if(r!==s(this,P).byteLength){let n=new Uint8Array(r);n.set(s(this,P),0),w(this,P,n)}s(this,P).set(e,t-s(this,$)),w(this,oe,Math.max(s(this,oe),t+e.byteLength))}startTrackingWrites(){w(this,Te,!0),w(this,P,new Uint8Array(2**10)),w(this,$,this.pos),w(this,oe,this.pos)}getTrackedWrites(){if(!s(this,Te))throw new Error("Can't get tracked writes since nothing was tracked.");let t={data:s(this,P).subarray(0,s(this,oe)-s(this,$)),start:s(this,$),end:s(this,oe)};return w(this,P,void 0),w(this,Te,!1),t}};Te=new WeakMap;P=new WeakMap;$=new WeakMap;oe=new WeakMap;var Zr=2**24,Yr=2,le,Ee,Je,Xe,Y,U,xt,Si,Bi,Cs,Ui,Ss,et,Nt,Di=class extends ut{constructor(e,t){super(e),o(this,xt),o(this,Bi),o(this,Ui),o(this,et),o(this,le,[]),o(this,Ee,0),o(this,Je,void 0),o(this,Xe,void 0),o(this,Y,void 0),o(this,U,[]),w(this,Je,t),w(this,Xe,e.options?.chunked??!1),w(this,Y,e.options?.chunkSize??Zr)}write(e){super.write(e),s(this,le).push({data:e.slice(),start:this.pos}),this.pos+=e.byteLength}flush(){if(s(this,le).length===0)return;let e=[],t=[...s(this,le)].sort((i,r)=>i.start-r.start);e.push({start:t[0].start,size:t[0].data.byteLength});for(let i=1;i<t.length;i++){let r=e[e.length-1],n=t[i];n.start<=r.start+r.size?r.size=Math.max(r.size,n.start+n.data.byteLength-r.start):e.push({start:n.start,size:n.data.byteLength})}for(let i of e){i.data=new Uint8Array(i.size);for(let r of s(this,le))i.start<=r.start&&r.start<i.start+i.size&&i.data.set(r.data,r.start-i.start);if(s(this,Xe))u(this,xt,Si).call(this,i.data,i.start),u(this,et,Nt).call(this);else{if(s(this,Je)&&i.start<s(this,Ee))throw new Error("Internal error: Monotonicity violation.");this.target.options.onData?.(i.data,i.start),w(this,Ee,i.start+i.data.byteLength)}}s(this,le).length=0}finalize(){s(this,Xe)&&u(this,et,Nt).call(this,!0)}};le=new WeakMap;Ee=new WeakMap;Je=new WeakMap;Xe=new WeakMap;Y=new WeakMap;U=new WeakMap;xt=new WeakSet;Si=function(e,t){let i=s(this,U).findIndex(d=>d.start<=t&&t<d.start+s(this,Y));i===-1&&(i=u(this,Ui,Ss).call(this,t));let r=s(this,U)[i],n=t-r.start,h=e.subarray(0,Math.min(s(this,Y)-n,e.byteLength));r.data.set(h,n);let l={start:n,end:n+h.byteLength};if(u(this,Bi,Cs).call(this,r,l),r.written[0].start===0&&r.written[0].end===s(this,Y)&&(r.shouldFlush=!0),s(this,U).length>Yr){for(let d=0;d<s(this,U).length-1;d++)s(this,U)[d].shouldFlush=!0;u(this,et,Nt).call(this)}h.byteLength<e.byteLength&&u(this,xt,Si).call(this,e.subarray(h.byteLength),t+h.byteLength)};Bi=new WeakSet;Cs=function(e,t){let i=0,r=e.written.length-1,n=-1;for(;i<=r;){let h=Math.floor(i+(r-i+1)/2);e.written[h].start<=t.start?(i=h+1,n=h):r=h-1}for(e.written.splice(n+1,0,t),(n===-1||e.written[n].end<t.start)&&n++;n<e.written.length-1&&e.written[n].end>=e.written[n+1].start;)e.written[n].end=Math.max(e.written[n].end,e.written[n+1].end),e.written.splice(n+1,1)};Ui=new WeakSet;Ss=function(e){let i={start:Math.floor(e/s(this,Y))*s(this,Y),data:new Uint8Array(s(this,Y)),written:[],shouldFlush:!1};return s(this,U).push(i),s(this,U).sort((r,n)=>r.start-n.start),s(this,U).indexOf(i)};et=new WeakSet;Nt=function(e=!1){for(let t=0;t<s(this,U).length;t++){let i=s(this,U)[t];if(!(!i.shouldFlush&&!e)){for(let r of i.written){if(s(this,Je)&&i.start+r.start<s(this,Ee))throw new Error("Internal error: Monotonicity violation.");this.target.options.onData?.(i.data.subarray(r.start,r.end),i.start+r.start),w(this,Ee,i.start+r.end)}s(this,U).splice(t--,1)}}};var Qr=class extends Di{constructor(e,t){super(new Ii({onData:(i,r)=>e.stream.write({type:"write",data:i,position:r}),chunked:!0,chunkSize:e.options?.chunkSize}),t)}},Ue=1,ht=2,Rt=3,Jr=1,ea=2,ta=17,ia=2**15,tt=2**13,fs="https://github.com/Vanilagy/webm-muxer",ks=6,_s=5,sa=["strict","offset","permissive"],p,m,ot,lt,Z,De,Se,ce,Oe,te,Me,We,j,mt,Ae,Q,J,de,it,st,ze,Ie,Vt,dt,rt,ki,Es,_i,Ms,Oi,Ws,Fi,As,Li,zs,xi,Is,Ni,Bs,jt,Ri,qt,Vi,Pi,Us,fe,ke,ue,_e,Ei,Ds,Mi,Os,Ge,zt,Ze,It,$i,Fs,H,G,Be,ft,at,Pt,Hi,Ls,$t,ji,Ye,Bt,ra=class{constructor(e){o(this,ki),o(this,_i),o(this,Oi),o(this,Fi),o(this,Li),o(this,xi),o(this,Ni),o(this,jt),o(this,qt),o(this,Pi),o(this,fe),o(this,ue),o(this,Ei),o(this,Mi),o(this,Ge),o(this,Ze),o(this,$i),o(this,H),o(this,Be),o(this,at),o(this,Hi),o(this,$t),o(this,Ye),o(this,p,void 0),o(this,m,void 0),o(this,ot,void 0),o(this,lt,void 0),o(this,Z,void 0),o(this,De,void 0),o(this,Se,void 0),o(this,ce,void 0),o(this,Oe,void 0),o(this,te,void 0),o(this,Me,void 0),o(this,We,void 0),o(this,j,void 0),o(this,mt,void 0),o(this,Ae,0),o(this,Q,[]),o(this,J,[]),o(this,de,[]),o(this,it,void 0),o(this,st,void 0),o(this,ze,-1),o(this,Ie,-1),o(this,Vt,-1),o(this,dt,void 0),o(this,rt,!1),u(this,ki,Es).call(this,e),w(this,p,{type:"webm",firstTimestampBehavior:"strict",...e}),this.target=e.target;let t=!!s(this,p).streaming;if(e.target instanceof ps)w(this,m,new Gr(e.target));else if(e.target instanceof Ii)w(this,m,new Di(e.target,t));else if(e.target instanceof ws)w(this,m,new Qr(e.target,t));else throw new Error(`Invalid target: ${e.target}`);u(this,_i,Ms).call(this)}addVideoChunk(e,t,i){if(!(e instanceof EncodedVideoChunk))throw new TypeError("addVideoChunk's first argument (chunk) must be of type EncodedVideoChunk.");if(t&&typeof t!="object")throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");if(i!==void 0&&(!Number.isFinite(i)||i<0))throw new TypeError("addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number.");let r=new Uint8Array(e.byteLength);e.copyTo(r),this.addVideoChunkRaw(r,e.type,i??e.timestamp,t)}addVideoChunkRaw(e,t,i,r){if(!(e instanceof Uint8Array))throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");if(t!=="key"&&t!=="delta")throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(i)||i<0)throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");if(r&&typeof r!="object")throw new TypeError("addVideoChunkRaw's fourth argument (meta), when provided, must be an object.");if(u(this,Ye,Bt).call(this),!s(this,p).video)throw new Error("No video track declared.");s(this,it)===void 0&&w(this,it,i),r&&u(this,Ei,Ds).call(this,r);let n=u(this,Ze,It).call(this,e,t,i,Ue);for(s(this,p).video.codec==="V_VP9"&&u(this,Mi,Os).call(this,n),w(this,ze,n.timestamp);s(this,J).length>0&&s(this,J)[0].timestamp<=n.timestamp;){let h=s(this,J).shift();u(this,H,G).call(this,h,!1)}!s(this,p).audio||n.timestamp<=s(this,Ie)?u(this,H,G).call(this,n,!0):s(this,Q).push(n),u(this,Ge,zt).call(this),u(this,fe,ke).call(this)}addAudioChunk(e,t,i){if(!(e instanceof EncodedAudioChunk))throw new TypeError("addAudioChunk's first argument (chunk) must be of type EncodedAudioChunk.");if(t&&typeof t!="object")throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");if(i!==void 0&&(!Number.isFinite(i)||i<0))throw new TypeError("addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number.");let r=new Uint8Array(e.byteLength);e.copyTo(r),this.addAudioChunkRaw(r,e.type,i??e.timestamp,t)}addAudioChunkRaw(e,t,i,r){if(!(e instanceof Uint8Array))throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");if(t!=="key"&&t!=="delta")throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(i)||i<0)throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");if(r&&typeof r!="object")throw new TypeError("addAudioChunkRaw's fourth argument (meta), when provided, must be an object.");if(u(this,Ye,Bt).call(this),!s(this,p).audio)throw new Error("No audio track declared.");s(this,st)===void 0&&w(this,st,i),r?.decoderConfig&&(s(this,p).streaming?w(this,te,u(this,Be,ft).call(this,r.decoderConfig.description)):u(this,at,Pt).call(this,s(this,te),r.decoderConfig.description));let n=u(this,Ze,It).call(this,e,t,i,ht);for(w(this,Ie,n.timestamp);s(this,Q).length>0&&s(this,Q)[0].timestamp<=n.timestamp;){let h=s(this,Q).shift();u(this,H,G).call(this,h,!0)}!s(this,p).video||n.timestamp<=s(this,ze)?u(this,H,G).call(this,n,!s(this,p).video):s(this,J).push(n),u(this,Ge,zt).call(this),u(this,fe,ke).call(this)}addSubtitleChunk(e,t,i){if(typeof e!="object"||!e)throw new TypeError("addSubtitleChunk's first argument (chunk) must be an object.");if(!(e.body instanceof Uint8Array))throw new TypeError("body must be an instance of Uint8Array.");if(!Number.isFinite(e.timestamp)||e.timestamp<0)throw new TypeError("timestamp must be a non-negative real number.");if(!Number.isFinite(e.duration)||e.duration<0)throw new TypeError("duration must be a non-negative real number.");if(e.additions&&!(e.additions instanceof Uint8Array))throw new TypeError("additions, when present, must be an instance of Uint8Array.");if(typeof t!="object")throw new TypeError("addSubtitleChunk's second argument (meta) must be an object.");if(u(this,Ye,Bt).call(this),!s(this,p).subtitles)throw new Error("No subtitle track declared.");t?.decoderConfig&&(s(this,p).streaming?w(this,Me,u(this,Be,ft).call(this,t.decoderConfig.description)):u(this,at,Pt).call(this,s(this,Me),t.decoderConfig.description));let r=u(this,Ze,It).call(this,e.body,"key",i??e.timestamp,Rt,e.duration,e.additions);w(this,Vt,r.timestamp),s(this,de).push(r),u(this,Ge,zt).call(this),u(this,fe,ke).call(this)}finalize(){if(s(this,rt))throw new Error("Cannot finalize a muxer more than once.");for(;s(this,Q).length>0;)u(this,H,G).call(this,s(this,Q).shift(),!0);for(;s(this,J).length>0;)u(this,H,G).call(this,s(this,J).shift(),!0);for(;s(this,de).length>0&&s(this,de)[0].timestamp<=s(this,Ae);)u(this,H,G).call(this,s(this,de).shift(),!1);if(s(this,j)&&u(this,$t,ji).call(this),s(this,m).writeEBML(s(this,We)),!s(this,p).streaming){let e=s(this,m).pos,t=s(this,m).pos-s(this,ue,_e);s(this,m).seek(s(this,m).offsets.get(s(this,ot))+4),s(this,m).writeEBMLVarInt(t,ks),s(this,Se).data=new zi(s(this,Ae)),s(this,m).seek(s(this,m).offsets.get(s(this,Se))),s(this,m).writeEBML(s(this,Se)),s(this,Z).data[0].data[1].data=s(this,m).offsets.get(s(this,We))-s(this,ue,_e),s(this,Z).data[1].data[1].data=s(this,m).offsets.get(s(this,lt))-s(this,ue,_e),s(this,Z).data[2].data[1].data=s(this,m).offsets.get(s(this,De))-s(this,ue,_e),s(this,m).seek(s(this,m).offsets.get(s(this,Z))),s(this,m).writeEBML(s(this,Z)),s(this,m).seek(e)}u(this,fe,ke).call(this),s(this,m).finalize(),w(this,rt,!0)}};p=new WeakMap;m=new WeakMap;ot=new WeakMap;lt=new WeakMap;Z=new WeakMap;De=new WeakMap;Se=new WeakMap;ce=new WeakMap;Oe=new WeakMap;te=new WeakMap;Me=new WeakMap;We=new WeakMap;j=new WeakMap;mt=new WeakMap;Ae=new WeakMap;Q=new WeakMap;J=new WeakMap;de=new WeakMap;it=new WeakMap;st=new WeakMap;ze=new WeakMap;Ie=new WeakMap;Vt=new WeakMap;dt=new WeakMap;rt=new WeakMap;ki=new WeakSet;Es=function(e){if(typeof e!="object")throw new TypeError("The muxer requires an options object to be passed to its constructor.");if(!(e.target instanceof Ht))throw new TypeError("The target must be provided and an instance of Target.");if(e.video){if(typeof e.video.codec!="string")throw new TypeError(`Invalid video codec: ${e.video.codec}. Must be a string.`);if(!Number.isInteger(e.video.width)||e.video.width<=0)throw new TypeError(`Invalid video width: ${e.video.width}. Must be a positive integer.`);if(!Number.isInteger(e.video.height)||e.video.height<=0)throw new TypeError(`Invalid video height: ${e.video.height}. Must be a positive integer.`);if(e.video.frameRate!==void 0&&(!Number.isFinite(e.video.frameRate)||e.video.frameRate<=0))throw new TypeError(`Invalid video frame rate: ${e.video.frameRate}. Must be a positive number.`);if(e.video.alpha!==void 0&&typeof e.video.alpha!="boolean")throw new TypeError(`Invalid video alpha: ${e.video.alpha}. Must be a boolean.`)}if(e.audio){if(typeof e.audio.codec!="string")throw new TypeError(`Invalid audio codec: ${e.audio.codec}. Must be a string.`);if(!Number.isInteger(e.audio.numberOfChannels)||e.audio.numberOfChannels<=0)throw new TypeError(`Invalid number of audio channels: ${e.audio.numberOfChannels}. Must be a positive integer.`);if(!Number.isInteger(e.audio.sampleRate)||e.audio.sampleRate<=0)throw new TypeError(`Invalid audio sample rate: ${e.audio.sampleRate}. Must be a positive integer.`);if(e.audio.bitDepth!==void 0&&(!Number.isInteger(e.audio.bitDepth)||e.audio.bitDepth<=0))throw new TypeError(`Invalid audio bit depth: ${e.audio.bitDepth}. Must be a positive integer.`)}if(e.subtitles&&typeof e.subtitles.codec!="string")throw new TypeError(`Invalid subtitles codec: ${e.subtitles.codec}. Must be a string.`);if(e.type!==void 0&&!["webm","matroska"].includes(e.type))throw new TypeError(`Invalid type: ${e.type}. Must be 'webm' or 'matroska'.`);if(e.firstTimestampBehavior&&!sa.includes(e.firstTimestampBehavior))throw new TypeError(`Invalid first timestamp behavior: ${e.firstTimestampBehavior}`);if(e.streaming!==void 0&&typeof e.streaming!="boolean")throw new TypeError(`Invalid streaming option: ${e.streaming}. Must be a boolean.`)};_i=new WeakSet;Ms=function(){s(this,m)instanceof ut&&s(this,m).target.options.onHeader&&s(this,m).startTrackingWrites(),u(this,Oi,Ws).call(this),s(this,p).streaming||u(this,xi,Is).call(this),u(this,Ni,Bs).call(this),u(this,Fi,As).call(this),u(this,Li,zs).call(this),s(this,p).streaming||(u(this,jt,Ri).call(this),u(this,qt,Vi).call(this)),u(this,Pi,Us).call(this),u(this,fe,ke).call(this)};Oi=new WeakSet;Ws=function(){let e={id:440786851,data:[{id:17030,data:1},{id:17143,data:1},{id:17138,data:4},{id:17139,data:8},{id:17026,data:s(this,p).type??"webm"},{id:17031,data:2},{id:17029,data:2}]};s(this,m).writeEBML(e)};Fi=new WeakSet;As=function(){w(this,Oe,{id:236,size:4,data:new Uint8Array(tt)}),w(this,te,{id:236,size:4,data:new Uint8Array(tt)}),w(this,Me,{id:236,size:4,data:new Uint8Array(tt)})};Li=new WeakSet;zs=function(){w(this,ce,{id:21936,data:[{id:21937,data:2},{id:21946,data:2},{id:21947,data:2},{id:21945,data:0}]})};xi=new WeakSet;Is=function(){let e=new Uint8Array([28,83,187,107]),t=new Uint8Array([21,73,169,102]),i=new Uint8Array([22,84,174,107]);w(this,Z,{id:290298740,data:[{id:19899,data:[{id:21419,data:e},{id:21420,size:5,data:0}]},{id:19899,data:[{id:21419,data:t},{id:21420,size:5,data:0}]},{id:19899,data:[{id:21419,data:i},{id:21420,size:5,data:0}]}]})};Ni=new WeakSet;Bs=function(){let e={id:17545,data:new zi(0)};w(this,Se,e);let t={id:357149030,data:[{id:2807729,data:1e6},{id:19840,data:fs},{id:22337,data:fs},s(this,p).streaming?null:e]};w(this,lt,t)};jt=new WeakSet;Ri=function(){let e={id:374648427,data:[]};w(this,De,e),s(this,p).video&&e.data.push({id:174,data:[{id:215,data:Ue},{id:29637,data:Ue},{id:131,data:Jr},{id:134,data:s(this,p).video.codec},s(this,Oe),s(this,p).video.frameRate?{id:2352003,data:1e9/s(this,p).video.frameRate}:null,{id:224,data:[{id:176,data:s(this,p).video.width},{id:186,data:s(this,p).video.height},s(this,p).video.alpha?{id:21440,data:1}:null,s(this,ce)]}]}),s(this,p).audio&&(w(this,te,s(this,p).streaming?s(this,te)||null:{id:236,size:4,data:new Uint8Array(tt)}),e.data.push({id:174,data:[{id:215,data:ht},{id:29637,data:ht},{id:131,data:ea},{id:134,data:s(this,p).audio.codec},s(this,te),{id:225,data:[{id:181,data:new ms(s(this,p).audio.sampleRate)},{id:159,data:s(this,p).audio.numberOfChannels},s(this,p).audio.bitDepth?{id:25188,data:s(this,p).audio.bitDepth}:null]}]})),s(this,p).subtitles&&e.data.push({id:174,data:[{id:215,data:Rt},{id:29637,data:Rt},{id:131,data:ta},{id:134,data:s(this,p).subtitles.codec},s(this,Me)]})};qt=new WeakSet;Vi=function(){let e={id:408125543,size:s(this,p).streaming?-1:ks,data:[s(this,p).streaming?null:s(this,Z),s(this,lt),s(this,De)]};if(w(this,ot,e),s(this,m).writeEBML(e),s(this,m)instanceof ut&&s(this,m).target.options.onHeader){let{data:t,start:i}=s(this,m).getTrackedWrites();s(this,m).target.options.onHeader(t,i)}};Pi=new WeakSet;Us=function(){w(this,We,{id:475249515,data:[]})};fe=new WeakSet;ke=function(){s(this,m)instanceof Di&&s(this,m).flush()};ue=new WeakSet;_e=function(){return s(this,m).dataOffsets.get(s(this,ot))};Ei=new WeakSet;Ds=function(e){if(e.decoderConfig){if(e.decoderConfig.colorSpace){let t=e.decoderConfig.colorSpace;if(w(this,dt,t),s(this,ce).data=[{id:21937,data:{rgb:1,bt709:1,bt470bg:5,smpte170m:6}[t.matrix]},{id:21946,data:{bt709:1,smpte170m:6,"iec61966-2-1":13}[t.transfer]},{id:21947,data:{bt709:1,bt470bg:5,smpte170m:6}[t.primaries]},{id:21945,data:[1,2][Number(t.fullRange)]}],!s(this,p).streaming){let i=s(this,m).pos;s(this,m).seek(s(this,m).offsets.get(s(this,ce))),s(this,m).writeEBML(s(this,ce)),s(this,m).seek(i)}}e.decoderConfig.description&&(s(this,p).streaming?w(this,Oe,u(this,Be,ft).call(this,e.decoderConfig.description)):u(this,at,Pt).call(this,s(this,Oe),e.decoderConfig.description))}};Mi=new WeakSet;Os=function(e){if(e.type!=="key"||!s(this,dt))return;let t=0;if(be(e.data,0,2)!==2)return;t+=2;let i=(be(e.data,t+1,t+2)<<1)+be(e.data,t+0,t+1);t+=2,i===3&&t++;let r=be(e.data,t+0,t+1);if(t++,r)return;let n=be(e.data,t+0,t+1);if(t++,n!==0)return;t+=2;let h=be(e.data,t+0,t+24);if(t+=24,h!==4817730)return;i>=2&&t++;let l={rgb:7,bt709:2,bt470bg:1,smpte170m:3}[s(this,dt).matrix];Xr(e.data,t+0,t+3,l)};Ge=new WeakSet;zt=function(){let e=Math.min(s(this,p).video?s(this,ze):1/0,s(this,p).audio?s(this,Ie):1/0),t=s(this,de);for(;t.length>0&&t[0].timestamp<=e;)u(this,H,G).call(this,t.shift(),!s(this,p).video&&!s(this,p).audio)};Ze=new WeakSet;It=function(e,t,i,r,n,h){let l=u(this,$i,Fs).call(this,i,r);return{data:e,additions:h,type:t,timestamp:l,duration:n,trackNumber:r}};$i=new WeakSet;Fs=function(e,t){let i=t===Ue?s(this,ze):t===ht?s(this,Ie):s(this,Vt);if(t!==Rt){let r=t===Ue?s(this,it):s(this,st);if(s(this,p).firstTimestampBehavior==="strict"&&i===-1&&e!==0)throw new Error(`The first chunk for your media track must have a timestamp of 0 (received ${e}). Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of the document, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
If you want to allow non-zero first timestamps, set firstTimestampBehavior: 'permissive'.
`);s(this,p).firstTimestampBehavior==="offset"&&(e-=r)}if(e<i)throw new Error(`Timestamps must be monotonically increasing (went from ${i} to ${e}).`);if(e<0)throw new Error(`Timestamps must be non-negative (received ${e}).`);return e};H=new WeakSet;G=function(e,t){s(this,p).streaming&&!s(this,De)&&(u(this,jt,Ri).call(this),u(this,qt,Vi).call(this));let i=Math.floor(e.timestamp/1e3),r=i-s(this,mt),n=t&&e.type==="key"&&r>=1e3,h=r>=ia;if((!s(this,j)||n||h)&&(u(this,Hi,Ls).call(this,i),r=0),r<0)return;let l=new Uint8Array(4),d=new DataView(l.buffer);if(d.setUint8(0,128|e.trackNumber),d.setInt16(1,r,!1),e.duration===void 0&&!e.additions){d.setUint8(3,+(e.type==="key")<<7);let S={id:163,data:[l,e.data]};s(this,m).writeEBML(S)}else{let S=Math.floor(e.duration/1e3),_={id:160,data:[{id:161,data:[l,e.data]},e.duration!==void 0?{id:155,data:S}:null,e.additions?{id:30113,data:e.additions}:null]};s(this,m).writeEBML(_)}w(this,Ae,Math.max(s(this,Ae),i))};Be=new WeakSet;ft=function(e){return{id:25506,size:4,data:new Uint8Array(e)}};at=new WeakSet;Pt=function(e,t){let i=s(this,m).pos;s(this,m).seek(s(this,m).offsets.get(e));let r=6+t.byteLength,n=tt-r;if(n<0){let h=t.byteLength+n;t instanceof ArrayBuffer?t=t.slice(0,h):t=t.buffer.slice(0,h),n=0}e=[u(this,Be,ft).call(this,t),{id:236,size:4,data:new Uint8Array(n)}],s(this,m).writeEBML(e),s(this,m).seek(i)};Hi=new WeakSet;Ls=function(e){s(this,j)&&u(this,$t,ji).call(this),s(this,m)instanceof ut&&s(this,m).target.options.onCluster&&s(this,m).startTrackingWrites(),w(this,j,{id:524531317,size:s(this,p).streaming?-1:_s,data:[{id:231,data:e}]}),s(this,m).writeEBML(s(this,j)),w(this,mt,e);let t=s(this,m).offsets.get(s(this,j))-s(this,ue,_e);s(this,We).data.push({id:187,data:[{id:179,data:e},s(this,p).video?{id:183,data:[{id:247,data:Ue},{id:241,data:t}]}:null,s(this,p).audio?{id:183,data:[{id:247,data:ht},{id:241,data:t}]}:null]})};$t=new WeakSet;ji=function(){if(!s(this,p).streaming){let e=s(this,m).pos-s(this,m).dataOffsets.get(s(this,j)),t=s(this,m).pos;s(this,m).seek(s(this,m).offsets.get(s(this,j))+4),s(this,m).writeEBMLVarInt(e,_s),s(this,m).seek(t)}if(s(this,m)instanceof ut&&s(this,m).target.options.onCluster){let{data:e,start:t}=s(this,m).getTrackedWrites();s(this,m).target.options.onCluster(e,t,s(this,mt))}};Ye=new WeakSet;Bt=function(){if(s(this,rt))throw new Error("Cannot add new video or audio chunks after the file has been finalized.")};var Ke=/(?:(.+?)\n)?((?:\d{2}:)?\d{2}:\d{2}.\d{3})\s+-->\s+((?:\d{2}:)?\d{2}:\d{2}.\d{3})/g,aa=/^WEBVTT.*?\n{2}/,na=/(?:(\d{2}):)?(\d{2}):(\d{2}).(\d{3})/,us=/<(?:(\d{2}):)?(\d{2}):(\d{2}).(\d{3})>/g,wi=new TextEncoder,Ce,Ut,Dt,Ot,Ft,Qe,Lt,Wi,xs,ha=class{constructor(e){o(this,Qe),o(this,Wi),o(this,Ce,void 0),o(this,Ut,void 0),o(this,Dt,!1),o(this,Ot,void 0),o(this,Ft,!1),w(this,Ce,e)}configure(e){if(e.codec!=="webvtt")throw new Error("Codec must be 'webvtt'.");w(this,Ut,e)}encode(e){if(!s(this,Ut))throw new Error("Encoder not configured.");e=e.replace(`\r
`,`
`).replace("\r",`
`),Ke.lastIndex=0;let t;if(!s(this,Dt)){if(!aa.test(e)){let r=new Error("WebVTT preamble incorrect.");throw s(this,Ce).error(r),r}t=Ke.exec(e);let i=e.slice(0,t?.index??e.length).trimEnd();if(!i){let r=new Error("No WebVTT preamble provided.");throw s(this,Ce).error(r),r}w(this,Ot,wi.encode(i)),w(this,Dt,!0),t&&(e=e.slice(t.index),Ke.lastIndex=0)}for(;t=Ke.exec(e);){let i=e.slice(0,t.index),r=t[1]||"",n=t.index+t[0].length,h=e.indexOf(`
`,n)+1,l=e.slice(n,h).trim(),d=e.indexOf(`

`,n);d===-1&&(d=e.length);let S=u(this,Qe,Lt).call(this,t[2]),F=u(this,Qe,Lt).call(this,t[3])-S,q=e.slice(h,d),Fe=`${l}
${r}
${i}`;us.lastIndex=0,q=q.replace(us,O=>{let Ns=u(this,Qe,Lt).call(this,O.slice(1,-1))-S;return`<${u(this,Wi,xs).call(this,Ns)}>`}),e=e.slice(d).trimStart(),Ke.lastIndex=0;let ct={body:wi.encode(q),additions:Fe.trim()===""?void 0:wi.encode(Fe),timestamp:S*1e3,duration:F*1e3},L={};s(this,Ft)||(L.decoderConfig={description:s(this,Ot)},w(this,Ft,!0)),s(this,Ce).output(ct,L)}}};Ce=new WeakMap;Ut=new WeakMap;Dt=new WeakMap;Ot=new WeakMap;Ft=new WeakMap;Qe=new WeakSet;Lt=function(e){let t=na.exec(e);if(!t)throw new Error("Expected match.");return 3600*1e3*Number(t[1]||"0")+60*1e3*Number(t[2])+1e3*Number(t[3])+Number(t[4])};Wi=new WeakSet;xs=function(e){let t=Math.floor(e/36e5),i=Math.floor(e%(3600*1e3)/(60*1e3)),r=Math.floor(e%(60*1e3)/1e3),n=e%1e3;return t.toString().padStart(2,"0")+":"+i.toString().padStart(2,"0")+":"+r.toString().padStart(2,"0")+"."+n.toString().padStart(3,"0")};window.Media17={mp4:pi,webm:qi};})();

;(()=>{
const $=id=>document.getElementById(id+'17'),box=$('studio'),paper=$('paint'),pen=paper.getContext('2d',{alpha:false}),stats=[[-0.74,0.0,0,"",0.47,-1.03903],[-0.04,2.19,0,"",0.79,-2.19],[2.04,3.39,0,"",0.79,-3.39],[18.17,11.1,4,"",11.05,-11.10197],[33.59,18.82,22,"分蘖",51.61,-18.8151],[50.01,23.4,31,"分蘖",70.17,-23.40393],[65.28,27.02,31,"分蘖",75.95,-27.01641],[89.1,30.63,31,"分蘖",78.65,-30.62889],[99.65,32.68,31,"分蘖、穗部",42.94,-32.67922],[94.21,34.05,31,"分蘖、穗部、花器",44.83,-34.0461],[86.19,34.05,28,"分蘖、穗部",45.01,-34.0461],[85.49,34.05,28,"分蘖、穗部",44.45,-34.0461],[83.57,34.05,28,"分蘖、穗部",44.45,-34.0461],[81.63,34.05,28,"分蘖、穗部",44.27,-34.0461],[-2.05,0.0,0,"",0.41,-2.37278],[-0.4,4.57,0,"",1.32,-4.57153],[2.58,8.97,0,"",4.08,-8.97141],[11.71,14.28,0,"",9.71,-14.27944],[16.58,22.32,19,"分蘖",31.77,-22.32279],[41.69,30.37,23,"分蘖",31.51,-30.37441],[60.81,38.62,23,"分蘖",34.05,-38.62005],[83.95,42.6,23,"分蘖",34.82,-42.59736],[92.28,45.9,23,"分蘖、花器",36.42,-45.89561],[94.57,47.84,23,"分蘖",35.94,-47.83576],[95.53,47.84,20,"分蘖",35.03,-47.83576],[95.56,47.84,20,"软蜡熟",66.52,-47.83576],[95.19,47.84,20,"硬蜡熟",65.74,-47.83576],[94.32,47.84,20,"成熟",65.79,-47.83576],[-3.38,0.0,0,"",0.46,-4.6016],[-0.79,6.87,0,"",1.74,-6.8718],[0.56,12.87,0,"",5.05,-12.87079],[23.84,17.85,5,"V3 三叶期",21.47,-17.85249],[59.91,25.84,8,"",29.28,-25.84496],[99.2,38.02,11,"",47.84,-38.02393],[163.18,50.25,14,"",56.88,-50.25458],[222.34,55.61,15,"穗部",88.38,-55.60995],[230.82,58.27,15,"R1 · 吐丝",155.55,-58.27119],[234.0,59.26,15,"R2 · 籽粒泡",155.2,-59.25683],[236.12,59.26,15,"R3 · 乳熟",154.44,-59.25683],[238.24,59.26,15,"R4 · 面团期",153.43,-59.25683],[238.24,59.26,15,"R5 · 凹陷期",152.1,-59.25683],[238.25,59.26,15,"穗部、花器",86.92,-59.25683],[0.1,0.0,0,"",0.11,-0.102],[0.11,0.27,0,"",0.18,-0.27308],[3.3,4.01,2,"",2.32,-4.00845],[4.82,8.01,4,"",4.06,-8.00825],[7.43,12.01,6,"",9.36,-12.00805],[11.78,27.27,24,"",20.04,-27.27423],[37.37,32.82,25,"",30.38,-32.81528],[64.74,36.03,30,"花蕾",30.76,-36.03349],[104.37,38.55,42,"花蕾、花器",33.96,-38.55493],[144.11,40.24,46,"花蕾、花器、角果",85.17,-40.23623],[158.8,41.92,37,"花蕾、花器、角果",92.93,-41.91709],[162.98,42.76,18,"角果",94.43,-42.75751],[163.75,43.6,5,"角果",95.53,-43.59793],[163.75,43.6,3,"角果",95.53,-43.59793],[0.34,0.0,0,"",0.41,-0.34],[0.44,1.09,0,"",0.7,-1.09233],[3.87,5.82,2,"",2.24,-5.81511],[8.98,7.85,4,"",8.29,-7.85015],[18.61,10.6,7,"",15.15,-10.60019],[29.97,15.69,13,"",27.03,-15.68892],[47.68,25.1,65,"花器",39.33,-25.1004],[58.04,31.34,80,"花器",41.0,-31.33615],[68.46,37.01,95,"花器、荚果",48.64,-37.00532],[76.02,41.54,108,"荚果",50.63,-41.54065],[81.15,44.94,108,"荚果",52.2,-44.94216],[82.78,46.08,108,"荚果",52.73,-46.076],[82.55,46.08,42,"荚果",43.81,-46.07661],[74.76,46.08,0,"荚果",27.65,-46.07722],[0.44,0.44,0,"",1.772,-0.44497],[0.93,2.18,0,"",2.253,-2.18087],[2.9,4.66,4,"",2.841,-4.65613],[5.66,7.6,8,"",6.101,-7.60017],[10.77,12.2,16,"",19.446,-12.20022],[20.5,16.8,48,"",29.962,-16.80026],[26.44,22.06,84,"花器",34.586,-22.06021],[28.27,25.85,128,"花器、果针",56.125,-25.85355],[35.57,27.75,180,"花器、果针、荚果",68.979,-27.75059],[37.22,29.65,244,"花器、果针、荚果",74.255,-29.64729],[43.48,31.54,300,"花器、果针、荚果",74.876,-31.54399],[44.96,32.49,348,"花器、果针、荚果",81.099,-32.49233],[46.36,32.49,356,"果针、荚果",80.704,-32.49233],[43.74,32.49,252,"果针、荚果",80.379,-32.49233],[0.38,0.0,0,"",0.6,-0.39894],[0.38,1.81,0,"",0.94,-1.80852],[6.0452619461913155,4.787915814410645,2,"一对子叶",5.6913807892438255,-4.787915814410645],[10.4,9.58,3,"",9.6,-9.57583],[17.01,15.76,5,"",16.39,-15.75969],[34.52,30.48,21,"",29.78,-30.47832],[42.93,41.83,26,"花蕾",35.47,-41.82565],[54.98,47.22,31,"花蕾",35.73,-47.21735],[72.95,47.22,41,"花蕾、花器",35.95,-47.21733],[88.11,49.2,52,"花蕾、花器、棉铃",52.99,-49.19737],[97.15,49.2,56,"花蕾、花器、棉铃",57.67,-49.19728],[106.86,49.2,58,"铃壳开裂",102.22,-49.19728],[110.99,49.2,44,"棉铃、棉絮",60.37,-49.19728],[110.4,50.04,10,"棉铃、棉絮",50.9,-50.04292],[2.65,2.73,0,"",7.921,-2.72865],[-5.62,13.51,0,"",9.165,-13.50732],[-0.07,17.44,0,"",16.587,-17.43924],[6.73,18.68,48,"",18.652,-18.6772],[16.46,19.87,69,"",38.423,-19.86656],[25.34,23.68,96,"匍匐茎",57.036,-23.68017],[34.59,24.21,123,"匍匐茎、块茎",60.032,-24.21425],[45.22,24.08,180,"花蕾、匍匐茎、块茎",60.262,-24.08109],[56.52,25.61,207,"花蕾、花器、匍匐茎、块茎",71.235,-25.6131],[61.51,26.21,234,"花蕾、花器、匍匐茎、块茎",70.717,-26.20621],[59.96,26.21,261,"匍匐茎、块茎",69.794,-26.20617],[57.89,26.21,261,"匍匐茎、块茎",67.426,-26.20617],[41.99,26.21,180,"匍匐茎、块茎",76.116,-26.20617],[26.92,26.21,54,"匍匐茎、块茎",60.957,-26.20617],[24.89,0.15,2,"",31.346,-0.15102],[15.88,9.51,2,"",34.039,-9.5108],[14.84,12.32,2,"",36.667,-12.32159],[20.77,21.85,3,"块根",43.593,-21.85328],[23.99,23.95,7,"块根",61.808,-23.94568],[30.4,26.07,18,"块根",81.918,-26.06511],[36.74,27.92,27,"块根",84.276,-27.91776],[34.72,29.77,39,"块根",93.963,-29.7704],[39.82,31.62,46,"块根",105.402,-31.62304],[39.87,33.48,54,"块根",111.872,-33.47568],[35.97,34.62,61,"块根",128.205,-34.62255],[41.9,35.77,68,"块根",143.253,-35.76942],[37.71,36.92,60,"块根",149.307,-36.91629],[34.74,38.06,64,"块根",158.546,-38.06316],[0.11,0.0,0,"",0.55,-0.10555],[0.11,1.49,0,"",1.03,-1.49217],[6.1,4.74,2,"",5.28,-4.74332],[9.6,7.46,3,"",8.5,-7.4649],[15.71,12.21,4,"",18.56,-12.20823],[24.82,19.55,6,"",30.98,-19.55462],[45.25,32.19,6,"",81.58,-32.18952],[63.63,34.33,8,"花蕾",93.01,-34.33203],[87.67,34.33,10,"花蕾、花器、果实",49.7,-34.33203],[111.1,34.33,12,"花蕾、花器、果实",50.23,-34.33203],[136.17,34.33,14,"花蕾、花器、果实",50.74,-34.33203],[162.1,34.33,15,"花蕾、花器、果实",48.9,-34.33203],[186.05,34.33,16,"花蕾、花器、果实",47.96,-34.33203],[203.16,34.33,16,"上部仍有新叶和幼瓜",97.16,-34.33203],[0.04,0.0,0,"",0.19,-0.0355],[0.04,0.5,0,"",0.35,-0.50191],[5.0,3.89,2,"",3.77,-3.88797],[7.8,6.07,13,"",6.54,-6.06524],[12.9,10.03,24,"",13.67,-10.03097],[20.61,16.24,46,"",21.85,-16.24453],[32.51,25.27,66,"花蕾",36.12,-25.27027],[49.02,34.33,88,"花蕾、花器",45.3,-34.33203],[63.32,34.33,110,"花蕾、花器、果实",44.67,-34.33203],[80.53,34.33,132,"花蕾、花器、果实",44.88,-34.33203],[99.03,34.33,154,"花蕾、花器、果实",45.2,-34.33203],[115.03,34.33,165,"花蕾、花器、果实",44.98,-34.33203],[137.04,34.33,165,"花蕾、花器、果实",45.82,-34.33203],[154.04,34.33,154,"花蕾、花器、果实",46.12,-34.33203],[0.04,0.0,0,"",0.23,-0.04414],[0.04,0.62,0,"",0.43,-0.624],[3.9,3.03,2,"",3.35,-3.03262],[6.7,7.46,3,"",4.15,-7.4649],[10.4,12.6,4,"",7.96,-12.59703],[15.61,19.16,6,"",12.03,-19.16076],[24.94,26.9,6,"",17.25,-26.9029],[44.92,34.21,12,"花蕾",19.42,-34.21087],[48.31,34.33,13,"花器",19.43,-34.33203],[57.6,34.33,21,"花蕾、果实",27.25,-34.33203],[57.6,34.33,21,"花蕾、花器、果实",27.25,-34.33203],[71.55,34.33,37,"花蕾、花器、果实",33.07,-34.33203],[71.55,34.33,37,"花器、果实",33.07,-34.33203],[78.39,34.33,69,"花器、果实",40.51,-34.33203],[0.05,0.0,0,"",0.1,-0.04908],[0.05,0.36,0,"",0.16,-0.35568],[2.256640818702656,1.6336447674054948,2,"子叶成对展开",2.126644099262339,-1.6336447674054948],[4.68,2.41,7,"",4.13,-2.41157],[7.38,3.81,16,"",6.71,-3.81184],[12.14,5.6,32,"",12.26,-5.60107],[16.83,7.7,50,"",17.37,-7.70147],[20.93,9.57,59,"",21.23,-9.56849],[26.47,11.82,68,"",25.65,-11.82448],[31.2,14.0,82,"",30.04,-14.00267],[37.32,16.65,91,"",35.6,-16.64762],[42.17,18.69,100,"",39.99,-18.69385],[46.85,20.64,118,"",44.07,-20.64112],[50.64,22.28,127,"",47.45,-22.27683],[0.05,0.0,0,"",0.19,-0.04883],[0.05,0.68,0,"",0.3,-0.6758],[2.134586935026727,1.698265817599603,2,"一对子叶展开",2.2217576574528346,-1.698265817599603],[2.04,2.51,3,"肉质茎",4.42,-2.50696],[4.79,3.96,4,"肉质茎",6.69,-3.96262],[7.86,5.9,4,"肉质茎",8.96,-5.90481],[10.36,8.01,6,"肉质茎",11.78,-8.00611],[12.51,9.95,7,"肉质茎",14.37,-9.94699],[17.19,12.44,8,"肉质茎",17.02,-12.44326],[23.23,14.56,10,"肉质茎",19.74,-14.55656],[28.72,17.31,11,"肉质茎",22.31,-17.30613],[33.0,19.41,12,"肉质茎",23.0,-19.40834],[39.46,21.43,14,"肉质茎",23.16,-21.42969],[44.56,23.13,15,"肉质茎",23.33,-23.12763],[0.11,0.0,0,"",0.11,-0.10687],[0.11,0.41,0,"",0.18,-0.40904],[2.0962661312183037,1.698265817599603,2,"两片子叶向外伸展",2.2217579984542613,-1.698265817599603],[3.18,2.51,3,"",3.6,-2.50696],[7.2,3.96,4,"",5.73,-3.96262],[9.19,5.9,4,"",8.42,-5.90481],[11.84,8.01,6,"",11.57,-8.00611],[14.5,9.95,14,"叶球",15.14,-9.94699],[17.44,12.44,16,"叶球",36.83,-12.44326],[20.04,14.56,34,"叶球",43.86,-14.55656],[22.72,17.31,36,"叶球",52.29,-17.30613],[22.52,19.41,38,"叶球",54.56,-19.40834],[25.4,21.43,40,"叶球",54.42,-21.42969],[27.54,23.13,41,"叶球紧实，外叶仍向外展开",54.33,-23.12763],[0.1879890434032337,0.2039986012855192,0,"籽粒与胚",0.3659757420309686,-0.2039986012855192],[-1.4192617563757646,4.001341745479993,0,"胚根先伸出",0.5834783313351326,-4.001341745479993],[1.711034482758621,8.000427937883966,0,"芽鞘出土",1.37479901147069,-8.000427937883966],[10.41,8.88,3,"判定叶龄",10.05,-8.8805],[19.89,10.38,5,"五个可见叶领",31.23,-10.38357],[36.16,19.3,7,"营养生长转向生殖生长",39.89,-19.30156],[77.26,29.59,9,"节间伸长",60.43,-29.58804],[90.19,39.94,11,"顶叶刚露出",79.71,-39.93903],[102.97,47.51,11,"旗叶鞘膨大",94.44,-47.50965],[117.93724570600189,54.78909495865489,11,"圆锥花序抽出",98.56077831033369,-54.78909495865489],[140.28889023396147,59.11952124915116,11,"从穗顶向下开花",98.53010124513007,-59.11952124915116],[140.93879259208393,59.11952124915116,11,"籽粒膨大",98.34272054306389,-59.11952124915116],[140.85982512268376,63.48505066148847,10,"籽粒充实",97.84150127546184,-63.48505066148847],[140.78559838753966,63.48505066148847,9,"籽粒基部黑层",97.37462191308452,-63.48505066148847],[0.11999300642759597,0,0,"带稃壳种子",0.17645081345490424,-0.11999300642759597],[-0.5303175375237518,1.4325726001874513,0,"胚根与胚芽鞘",0.40408482591773354,-1.4325726001874513],[0.6629210069903375,3.2938631663690208,1,"短宽第一叶与卷曲心叶",1.4784549534165268,-3.2938631663690208],[5.15,4.11,3,"3片狭长展开叶",6.26,-4.10661],[9.4,6.31,5,"5片狭长叶与节根",11.39,-6.30889],[21.46,11.8,7,"基部分蘖与狭长叶片",16.1,-11.79824],[51.71,18.53,9,"节间伸长及渐弯叶片",27.73,-18.52744],[84.45,25.15,11,"旗叶展开与弧形叶身",48.39,-25.15061],[99.38,29.37,10,"旗叶鞘膨大与长叶弧形",52.84,-29.36563],[98.31,32.71,9,"抽穗与自然披展叶片",53.33,-32.71459],[106.27,35.42,9,"小花及开始披垂的上位叶",54.28,-35.41537],[100.37,37.36,9,"籽粒充实与长叶弧形下垂",52.92,-37.35994],[99.46,37.79,9,"籽粒由绿转黄及旗叶披垂",51.25,-37.79206],[98.97,37.79,9,"弯垂谷穗与穗码",49.64,-37.79206]]
let base=0,mode=0,rev=0,working=false,angle=0,rows=[],cut=0,cursor=0,cache=new Map()
const notes=['抽穗以后模型最高点有回落。可对比穗部下垂与灌浆后的株型。','重点观察分蘖、拔节和抽穗。后期株高接近，比较穗部形状与颜色。','重点对照叶龄、抽雄、吐丝与籽粒变化。支撑根按完整器官展示。','莲座期与抽薹期高度差异明显。比较初花至终花时花与角果的分布。','比较复叶展开、开花至结荚。完熟期叶片减少，模型最高点也会变化。','开花、果针出现、入土与结荚分别建模。地下荚果不计入根深。','对照现蕾、开花、成铃和吐絮。后期细根按相邻期的分枝位置校正。','种薯与已播入土中的芽分别建模。块茎与匍匐茎可在地下部中查看。','剪苗和扦插姿态不同。后期观察藤蔓扩展、块根膨大，株高无法单独代表生长量。','对照伸蔓、开花与采收。根系为示意，不能据此推算吸收能力。','结合花序和果穗比较各期。结果后重点看果实位置与转色。','比较门花、分枝和椒果。相邻时期高度可能相同。','重点比较叶柄增粗与外围叶片展开，采收期仅为展示节点。','对照莲座、茎伸长与肉质茎膨大。早期最高点变化较小。','比较莲座叶展开和内叶抱合。叶球紧实程度仅为外形示意。']
notes.push('三叶和五叶按可见叶领计数。后期仅保留部分下位叶，模型叶数不等于累计叶龄。')
notes.push('谷子苗期叶龄按展开叶计数，分蘖数、根量和穗型为单株示意。成熟期模型以实拍弯垂穗型为例。')
const root=n=>/root|radicle|^storage$/.test(n)
function match(n,kind){
 if(kind==='whole')return true
 if(kind==='under')return belowGround(n)
 if(kind==='roots')return root(n)
 if(kind==='axis')return /root_tap|radicle|root_seminal|seminal_roots?$/.test(n)
 if(kind==='branch')return /lateral|root_fine|fine_root|root_filament|root_hair|second_order/.test(n)
 return /root_bundle|root_nodal|nodal_crown|root_brace|brace_root|root_basal|root_crown/.test(n)
}
function sleep(){return new Promise(ok=>setTimeout(ok,0))}
function check(id){if(id!==rev||!box.open)throw Error('stop')}
async function read(i){
 if(cache.has(i))return cache.get(i)
 const k=D[i][0]
 const [meta,b64,codec351]=typeof readData16==='function'?await readData16(k,false,-1):await load16(k,-1)
 const bytes=Uint8Array.from(atob(b64),a=>a.charCodeAt(0));let raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(codec351==='delta35')raw=restore35(meta,new Uint8Array(raw)).buffer
 let nv=0,ni=0,off=0;for(let a of meta){nv+=a[1];ni+=a[2]}
 let arr=new Float32Array(9*nv),idx=new Uint32Array(ni),l=[1e5,1e5,1e5],h=l.map(x=>-x);nv=ni=0;
 for(let [name,n,m,lo,z] of meta){
 let xx=new Uint16Array(raw,off,3*n),nn=new Int8Array(raw,off+6*n,3*n),cc=new Uint8Array(raw,off+9*n,3*n);off+=12*n;
 for(let a=0;a<3;a++){l[a]=Math.min(l[a],lo[a]);h[a]=Math.max(h[a],lo[a]+z[a]);
 for(let j=0;j<n;j++){let q=9*(nv+j)+a,b=a*n+j;arr[q]=lo[a]+z[a]*xx[b]/65535;arr[q+3]=nn[b]/127;arr[q+6]=cc[b]/255}}
 let t=n>65535?4:2,read=new DataView(raw,off,m*t);for(let j=0;j<m;j++)idx[ni+j]=nv+(t==2?read.getUint16(j*2,true):read.getUint32(j*4,true));off+=t*m;ni+=m;nv+=n}
 if(off!==raw.byteLength)throw Error('size')

 const groups=[];let offN=0,offM=0
 for(const [name,N,M] of meta){groups.push({name,N,M,offN,offM});offN+=N;offM+=M}
 const m={arr,idx,groups,i}
 cache.set(i,m);if(cache.size>3)cache.delete(cache.keys().next().value)
 return m
}
const raster=document.createElement('canvas')
let renderer=null
function newRenderer(){
 const gl=raster.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})||cpu(raster)
 if(!gl)throw Error('此浏览器不支持三维绘制')
 let p;const loc=n=>gl.getUniformLocation(p,n)
if(gl&&!gl.soft){
p=gl.createProgram();
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
shader(gl.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 pos;layout(location=1) in vec3 nor;layout(location=2) in vec3 col;
uniform vec3 tint;uniform vec3 ax,ay,az,center;uniform vec4 fit;uniform float depth;
out vec3 color,N,V,localP;
void main(){localP=pos;vec3 q=pos-center;V=vec3(dot(q,ax),dot(q,ay),dot(q,az));N=vec3(dot(nor,ax),dot(nor,ay),dot(nor,az));color=tint.r<0.?col:tint;
gl_Position=vec4(V.xy*fit.xy+fit.zw,-V.z*depth,1.);}`)
shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 color,N,V,localP;uniform float cap,bladeWidth;out vec4 frag;
void main(){if(localP.y>cap)discard;vec3 face=normalize(cross(dFdx(V),dFdy(V)));vec3 n=length(N)>.05?normalize(N):face;if(n.z<0.)n=-n;
vec3 L=normalize(vec3(-.54,.78,.61));float d=max(0.,dot(n,L));float shine=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),26.);
vec3 c=color*color*(vec3(.405,.44,.46)+vec3(.75,.71,.65)*d+.09*n.y)+.011*shine+vec3(.008,.009,.006)*pow(max(0.,1.-abs(n.z)),2.);
 float fleck=fract(sin(dot(floor(localP*2800.),vec3(12.9898,78.233,37.719)))*43758.545)-.5;
 c*=1.+.09*fleck*(1.-smoothstep(.6,2.,length(fwidth(localP))*2800.));
 if(color.r>color.g*1.6)c+=.058*shine*shine;

if(bladeWidth<0.&&color.g>color.r*1.08&&color.g>color.b*1.18){
 float rim=pow(1.-abs(n.z),2.);
 c+=color*color*(vec3(.34,.26,.12)*max(0.,-dot(n,L))+.065*rim);
 float vein=localP.x*9600.+localP.z*6600.+sin(localP.y*36.)*.86;
 float weight=1.-smoothstep(.32,2.8,fwidth(vein));
 c*=1.+weight*(.023*sin(vein)+.013*sin(vein*2.15))+.025*sin(localP.y*90.+localP.x*19.);
 }
 if(bladeWidth>0.){
 vec2 uv=localP.xy/bladeWidth;
 float a=uv.x*133.+.38*sin(11.*uv.y+uv.x*5.);
 float aa=1.-smoothstep(.18,.6,fwidth(a));
 float bands=sin(6.283*a)*.025+sin(3.14159*a)*.032;
 vec2 cell=floor(vec2(a,uv.y*26.+fract(sin(floor(a))*41.)));
 float g=fract(sin(dot(cell,vec2(41.16,74.17)))*922.37);
 c*=1.+aa*(bands+.072*(g-.5));
}
frag=vec4(pow(max(c,vec3(.0001)),vec3(.48)),1.);}`)
gl.linkProgram(p);gl.useProgram(p);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i)}
}

 let saved
 return (entry,w,h,scale,origin,yaw,part)=>{
  if(raster.width!==w||raster.height!==h){raster.width=w;raster.height=h}
  const {m,groups}=entry
  if(saved!==m){gl.bufferData(gl.ARRAY_BUFFER,m.arr,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.idx,gl.STATIC_DRAW);saved=m}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const co=Math.cos(yaw),si=Math.sin(yaw)
  for(const [name,val] of Object.entries({ax:[co,0,-si],ay:[0,1,0],az:[si,0,co],center:[0,0,0],tint:[-1,0,0]}))gl.uniform3fv(loc(name),val)
  gl.uniform1f(loc('depth'),.08);gl.uniform1f(loc('cap'),100);gl.uniform1f(loc('bladeWidth'),-1)
  gl.uniform4f(loc('fit'),2*scale/w,2*scale/h,0,1-2*origin/h)
  if(groups.length===m.groups.length)gl.drawElements(gl.TRIANGLES,m.idx.length,gl.UNSIGNED_INT,0)
  else for(const a of groups)gl.drawElements(gl.TRIANGLES,a.M,gl.UNSIGNED_INT,4*a.offM)
  if(gl.soft)gl.finish()
  return raster
 }
}
function selected(m,part){
 const groups=m.groups.filter(q=>match(q.name,part))
 if(!groups.length)throw Error(D[m.i][2]+'未单独标注这一类器官，请换时期或部位。')
 let r=.0001,t=-Infinity,b=Infinity
 const a=m.arr
 for(const q of groups)for(let i=q.offN*9,end=(q.offN+q.N)*9;i<end;i+=9){
  t=Math.max(t,a[i+1]);b=Math.min(b,a[i+1]);r=Math.max(r,Math.hypot(a[i],a[i+2]))
 }
 return {m,groups,r,t,b,part}
}
function label(t,x,y,font,color='#173f32',align='center',weight=550,max=paper.width){
 pen.font=weight+' '+font+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';pen.fillStyle=color;pen.textAlign=align;pen.fillText(t,x,y,max)
}
function soil(w,h,y,scale,l,step){
 if(y>=h)return
 const alpha=+$('earth').value/100
 pen.save();pen.globalAlpha=alpha
 const grad=pen.createLinearGradient(0,y,0,h)
 grad.addColorStop(0,'#c5a178');grad.addColorStop(.33,'#cda87d');grad.addColorStop(1,'#e3caac')
 pen.fillStyle=grad;pen.fillRect(0,y,w,h-y)
 let seed=456
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let j=0;j<Math.round(w*(h-y)/110);j++){
  pen.fillStyle=j%2?'#70471e35':'#fff6dc80'
  pen.fillRect(rand()*w,y+(h-y)*rand(),1+rand()*3,1+rand()*2)
 }
 pen.restore()
 pen.fillStyle='#7e805b';pen.fillRect(0,y-1,w,2)
 if(!$('ruler').checked)return
 for(let i=0; y+i*scale*step<h-18;i++){
  const Y=y+i*scale*step
  pen.setLineDash([7,7]);pen.strokeStyle='#82695055';pen.lineWidth=1.3;pen.beginPath();pen.moveTo(l-9,Y);pen.lineTo(w,Y);pen.stroke();pen.setLineDash([])
  label(i?+(i*step*100).toFixed(3)+' cm':'土面',l-12,Y+7,Math.max(15,w*.014),'#543c24','right',500,l-17)
 }
}
function section(){
 if(!rows.length)return
 const w=paper.width,h=paper.height,n=rows.length,l=$('ruler').checked?Math.round(w*.093):0,col=Math.floor((w-l)/n)
 const top=Math.max(0,...rows.map(q=>q.t)),bottom=Math.min(0,...rows.map(q=>q.b)),r=Math.max(...rows.map(q=>q.r))
 const scale=Math.min(col*.448/r,h*.765/(top-bottom||.01)),origin=h*.539+scale*(top+bottom)/2
 const s=h*.112/scale,base=10**Math.floor(Math.log10(s)),step=base*[1,2,5,10].find(x=>x*base>=s)
 pen.fillStyle='#f6f8f2';pen.fillRect(0,0,w,h)
 soil(w,h,origin,scale,l,step)
 rows.forEach((q,j)=>{
  const x=l+col*(j+.5)
  if(j){pen.fillStyle='#52665544';pen.fillRect(l+col*j,h*.05,1,h*.89)}
  const pic=renderer(q,col,h,scale,origin,+$('rot').value*Math.PI/180,q.part)
  pen.save();pen.shadowColor='#59391538';pen.shadowBlur=w*.002;pen.shadowOffsetX=1;pen.shadowOffsetY=2;pen.drawImage(pic,l+j*col,0);pen.restore()
  label(D[q.m.i][1]+' · '+D[q.m.i][2],x,h*.076,h*.038,'#173f32','center',650,col*.91)
  label($('organ').selectedOptions[0].textContent,x,h*.119,h*.022,'#456253')
 })
 label('模型示意  ·  深度以土面为零点',w*.975,h*.977,h*.021,'#5e4935','right')
}
function dims(){
 return ({land:[1280,720],tall:[720,1280],square:[960,960]})[$('ratio').value]
}
function movieFrame(q,f,j,n){
 const w=paper.width,h=paper.height,m=Math.min(w,h),title=$('titles').checked,seq=$('subject').value==='sequence'
 pen.fillStyle=$('bg').value==='white'?'#ffffff':'#f1f5eb';pen.fillRect(0,0,w,h)
 const available=h*(title?.745:.893)
 const scale=seq?Math.min(available/(cut.top-cut.bottom),w*.425/cut.r):Math.min(available/(q.t-q.b),w*.429/q.r)
 const y=h*(title?.528:.50)+scale*(seq?cut.top+cut.bottom:q.t+q.b)*.5
 if(seq&&y<h*.92&&y>h*.14){pen.fillStyle='#85644148';pen.fillRect(w*.06,y,w*.88,1.5)}
 const pic=renderer(q,w,h,scale,y,seq?.23:Math.PI*2*f+.17,q.part)
 pen.drawImage(pic,0,0)
 if(title){
  const row=D[q.m.i]
  label(row[1]+'  ·  '+row[2]+($('subject').value==='root'?'  ·  根系':''),w/2,h*.093,m*.045,'#133f34','center',650,w*.94)
  if(seq){
   const span=w*.8/n
   for(let a=0;a<n;a++){pen.fillStyle=a<=j?'#397052':'#ccd7ca';pen.fillRect(w*.1+a*span,h*.948,span-3,5)}
   label('分期示意   '+(j+1)+' / '+n,w*.5,h*.933,m*.024,'#43624e')
  }
 }
}
function saveFile(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='禾谷图鉴_'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function videoRange(){
 const start=+$('period').value,last=+$('last').value
 if($('subject').value!=='sequence')return [start]
 if(last<=start)throw Error('结束时期需要晚于起始时期。')
 return Array.from({length:last-start+1},(_,j)=>start+j)
}
function calcCut(ids){
 cut={top:Math.max(.001,...ids.map(i=>stats[i][0]/100)),bottom:-Math.max(...ids.map(i=>stats[i][1]/100),...ids.map(i=>-stats[i][5]/100)),r:Math.max(...ids.map(i=>stats[i][4]/100))}
}
async function encoder(w,h,fps){
 if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined')throw Error('请在支持 WebCodecs 的新版 Chrome 或 Edge 中打开本地文件或 HTTPS 网站。')
 for(const mp of [true,false]){
  const config={codec:mp?'avc1.42001f':'vp8',width:w,height:h,bitrate:4800000,framerate:fps,latencyMode:'quality',...(mp?{avc:{format:'avc'}}:{})}
  if(!(await VideoEncoder.isConfigSupported(config).catch(()=>null))?.supported)continue
  const lib=mp?Media17.mp4:Media17.webm,target=new lib.ArrayBufferTarget()
  const mux=new lib.Muxer({target,video:{codec:mp?'avc':'V_VP8',width:w,height:h,frameRate:fps},...(mp?{fastStart:'in-memory'}:{})})
  let fault=null
  const enc=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(e){fault=e}},error:e=>fault=e})
  enc.configure(config)
  return {enc,ext:mp?'mp4':'webm',async frame(i){
   if(fault)throw fault
   const frame=new VideoFrame(paper,{timestamp:Math.round(1000000*i/fps),duration:Math.round(1000000*(i+1)/fps)-Math.round(1000000*i/fps)})
   try{enc.encode(frame,{keyFrame:i%(fps*2)===0})}finally{frame.close()}
   while(enc.encodeQueueSize>4&&!fault)await new Promise(done=>setTimeout(done,6))
   if(fault)throw fault
  },async done(){await enc.flush();if(fault)throw fault;mux.finalize();return new Blob([target.buffer],{type:mp?'video/mp4':'video/webm'})}}
 }
 throw Error('浏览器未提供可用的 H.264 或 VP8 编码器。')
}
function setWorking(state){
 working=state;$('settings').disabled=state;$('cancel').hidden=$('progress').hidden=!state;$('save').hidden=state
 for(const btn of box.querySelectorAll('.tabs17 button'))btn.disabled=state
}
async function exportMovie(){
 const id=++rev;let enc
 try{
  setWorking(true)
  const ids=videoRange(),fps=24,total=+$('seconds').value*fps,n=ids.length,part=$('subject').value==='root'?'roots':'whole'
  $('progress').max=total;$('progress').value=0;$('status').textContent='准备编码器…'
  enc=await encoder(paper.width,paper.height,fps)
  check(id);calcCut(ids)
  let current=-1,q
  for(let i=0;i<total;i++){
   check(id)
   const j=Math.floor(i*n/total)
   if(current!==j){
    current=j;q=selected(await read(ids[j]),part);check(id)
   }
   if(n===1||i===Math.ceil(j*total/n))movieFrame(q,i/total,j,n)
   await enc.frame(i)
   if(i%3===0){check(id);$('progress').value=i+1;$('status').textContent=enc.ext.toUpperCase()+'  ·  '+Math.round(100*(i+1)/total)+'%  ·  '+D[ids[j]][2];await sleep()}
  }
  const file=await enc.done();check(id)
  const name=D[ids[0]][1]+'_'+D[ids[0]][2]+(n>1?'至'+D[ids[n-1]][2]:'')+'_'+$('subject').selectedOptions[0].textContent+'_'+$('seconds').value+'秒.'+enc.ext
  saveFile(file,name);$('status').textContent='已生成 '+enc.ext.toUpperCase()+' · '+(file.size/1048576).toFixed(1)+' MB'
 }catch(e){if(id===rev)$('status').textContent='导出未完成。'+e.message}
 finally{if(enc&&enc.enc.state!=='closed')enc.enc.close();if(id===rev)setWorking(false)}
}
function data(){
 $('specific').textContent=notes[base/14]+' 下表记录模型几何尺寸和可辨认的器官分组，未按实测值标定。'
 $('body').replaceChildren()
 for(let i=base;i<base+14;i++){
  const [t,b,leaf,names]=stats[i],tr=document.createElement('tr')
  if(i===active)tr.dataset.on=1
  tr.innerHTML='<td><button>'+D[i][2]+'</button></td><td>'+t.toFixed(1)+'</td><td>'+(b?b.toFixed(1):'—')+'</td><td>'+(names||D[i][3])+'</td>'
  tr.firstChild.firstChild.onclick=()=>{$('period').value=i;$('against').value=i===base?i+1:i-1;$('organ').value='whole';tab(0)}
  $('body').append(tr)
 }
}
function restoreOpts(){
 const val=+$('period').value,seq=$('subject').value==='sequence'
 $('lastRow').hidden=!seq
 for(const opt of $('against').options)opt.disabled=+opt.value===val
 if(+$('against').value===val)$('against').value=-1
 for(const opt of $('last').options)opt.disabled=+opt.value<=val
 if(+$('last').value<=val)$('last').value=base+13
}
async function preview(){
 if(working||mode===2)return
 const id=++rev
 $('save').disabled=true;$('status').textContent='';$('loading').textContent='正在绘制…';$('loading').hidden=false
 try{
  restoreOpts()
  const now=+$('period').value,compare=+$('against').value,ids=mode?videoRange():compare===-1?[now]:[now,compare].sort((a,b)=>a-b)
  const part=mode?($('subject').value==='root'?'roots':'whole'):$('organ').value
  if(!renderer)renderer=newRenderer()
  const src=await Promise.all(ids.slice(0,mode?1:2).map(read));check(id)
  rows=src.map(m=>selected(m,part))
  if(!mode){
   paper.width=rows.length===2?2000:1280;paper.height=1300;section()
   $('hint').textContent='土层为纵向示意，根系按正投影展示。各期共用比例尺。未分组的根类不单独显示。'
  }else{
   const [w,h]=dims();paper.width=w;paper.height=h;calcCut(ids);movieFrame(rows[0],0,0,ids.length)
   $('hint').textContent=w+' × '+h+' · 24 帧/秒 · 优先 MP4，兼容 WebM。'+(ids.length>1?'按统一模型尺度逐期展示，停留时长不代表生长天数。':'按原色旋转一周。')+'导出期间请保持本页打开。'
  }
  $('loading').hidden=true;$('save').disabled=false
 }catch(e){if(id===rev){pen.clearRect(0,0,paper.width,paper.height);$('loading').textContent=e.message;$('status').textContent='可以选择其他时期或部位。'}}
}
function tab(j){
 if(working)return
 ++rev;mode=j
 for(const [i,b] of [...box.querySelectorAll('.tabs17 button')].entries())b.classList.toggle('on',j===i)
 $('title').textContent=['根系剖面','视频导出','生育期核查'][j]
 $('lab').hidden=j===2;$('data').hidden=j!==2;$('rootSettings').hidden=j!==0;$('videoSettings').hidden=j!==1
 $('save').textContent=j?'生成视频 ↓':'下载剖面 PNG ↓'
 if(j===2)data();else preview()
 box.scrollTop=0
}
function launch(j){
 if(blind||atHome||working)return
 turn=false;el('spin').textContent='旋转';pauseRun(true)
 base=Math.floor(active/14)*14
 $('name').textContent='禾谷图鉴　/　'+D[active][1]
 for(const id of ['period','against','last']){
  $(id).replaceChildren(...D.slice(base,base+14).map((row,i)=>new Option(String(i+1).padStart(2,'0')+' '+row[2],base+i)))
 }
 $('against').prepend(new Option('不对照',-1));$('against').value=-1;$('period').value=active;$('last').value=base+13
 $('organ').value='whole';$('subject').value='plant'
 box.showModal();tab(j)
}
$('roots').onclick=()=>tab(0);$('movie').onclick=()=>tab(1);$('trend').onclick=()=>tab(2)
$('close').onclick=()=>box.close()
$('subject').onchange=()=>{if($('subject').value==='sequence'){$('period').value=base;$('last').value=base+13}else $('period').value=active;preview()}
for(const id of ['against','period','last','organ','bg','ratio','titles','ruler'])$(id).onchange=preview
for(const id of ['earth','rot'])$(id).oninput=()=>{if(!mode&&!$('save').disabled)section()}
$('save').onclick=async()=>{
 if(mode){await exportMovie();return}
 const file=await new Promise(done=>paper.toBlob(done,'image/png'))
 if(file)saveFile(file,D[base][1]+'_'+rows.map(q=>D[q.m.i][2]).join('_')+'_剖面.png')
}
$('cancel').onclick=()=>{++rev;setWorking(false);preview();$('status').textContent='已取消'}
box.onclose=()=>{++rev;setWorking(false);rows=[];cache.clear()}
$('openRoots').onclick=()=>launch(0);$('openMovie').onclick=()=>launch(1);$('openTrend').onclick=()=>launch(2)
})()
