;(()=>{
const $=el,box=$('d33'),panel=$('body33'),scene=document.querySelector('.scene')
const crops=D.filter((_,i)=>i%14===0)
const button=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
function open(title){pauseRun(true);$('name33').textContent=title;panel.replaceChildren();box.showModal();box.scrollTop=0}
$('close33').onclick=()=>box.close()
const add=(p,tag,txt='',cls='')=>{let x=document.createElement(tag);x.textContent=txt;x.className=cls;p.append(x);return x}
function pick(p,labels,i,title){let x=add(p,'select');x.ariaLabel=title;labels.forEach((l,j)=>x.add(new Option(l,j)));x.selectedIndex=i;return x}
function go(i){box.close();let h='#'+D[i][0];if(location.hash===h)jump();else location.hash=h}
let pins=false
window.stage33=()=>{
 $('diff33').hidden=!key.startsWith('millet-');$('deck33').hidden=blind;$('pins33').replaceChildren();$('adj33').replaceChildren()
 if(blind)return
 if(!before&&key===D[active][0])add($('adj33'),'strong','辨期依据　'+window.clues33[active])
 for(let i of [active-1,active+1])if(Math.floor(i/14)===Math.floor(active/14)){
  let r=D[i];$('adj33').append(button((i<active?'上一期':'下一期')+' · '+r[2]+'　'+window.clues33[i],()=>choose(i)))
 }
}
const rules=[['穗部',/panicle|spike_rachis|tassel|spikelet/],['花',/flower_petals|flower_standard|anthers/],['果实',/berry|cuke$|chili$|boll$|soy_pods|ground_pods|silique/],['块茎',/^tuber$/],['块根',/^storage$/],['叶片',/expanded_leaf|leaf_blade|head_leaf|true_leaf/],['茎',/main_culm|main_stem|short_stem|stalk|^culm$|fleshy_stem/],['根系',/root_tap|root_nodal|root_bundle|root_seminal|radicle/]]
let memo,points
function anchors(){
 if(memo===model)return points
 memo=model;points=[];let ranges=[],off=0
 for(let [n,num] of organList){ranges.push([n,off,num]);off+=num}
 for(let [label,re] of rules){
 let group=ranges.filter(a=>re.test(a[0])).sort((a,b)=>b[2]-a[2])[0];if(!group)continue
 let [,start,n]=group,pt=[],score=-Infinity
 for(let i=start;i<start+n;i+=Math.ceil(n/1200)){let [x,y,z]=model.subarray(9*i,9*i+3),q=label==='叶片'?x:label==='根系'?-y:label==='茎'?-Math.abs(y-savedCenter[1]):y;if(q>score){score=q;pt=[x,y,z]}}
 points.push([label,pt])
 }return points
}
window.paint33=(ax,ay,w,h,s)=>{
 let host=$('pins33');host.replaceChildren();if(probe33.on||!pins||layer||blind||solo||peel||paint||noRoots||marking||!model)return
 let seen=[]
 for(let [name,p] of anchors()){
 let dot=a=>a.reduce((r,x,i)=>r+x*(p[i]-center[i]),0),x=w/2+pan[0]+dot(ax)*s,y=h/2+pan[1]-dot(ay)*s
 if(x<4||x>w-58||y<34||y>h-45||seen.some(([a,b])=>Math.abs(a-x)<65&&Math.abs(b-y)<26))continue
 let tag=add(host,'span',name);tag.style.left=x+'px';tag.style.top=y+'px';seen.push([x,y])
 }
}
$('views33').onclick=()=>{
 open('观察设置');let bar=add(panel,'div','','row33')
 for(let [label,a,b] of [['正视',0,0],['侧视',Math.PI/2,0],['俯视',0,Math.PI/2],['斜上方',.65,.45]])bar.append(button(label,()=>{rx=a;ry=b;pan=[0,0];draw();box.close()}))
 let bg=add(panel,'div','','row33')
 for(let [label,color] of [['自然',''],['白底','#fff'],['深色','#16322f'],['暖灰','#f2eee5']])bg.append(button(label,()=>{scene.style.background=color;scene.classList.toggle('dark33',label==='深色');box.close()}))
 panel.append(button(pins?'隐藏器官标注':'显示器官标注',()=>{pins=!pins;draw();box.close()}))
 add(panel,'p','标注锚定在模型的器官网格上。重叠标签会隐藏，旋转可查看其他部位。分层或单独观察时暂停标注。')
}
$('diff33').onclick=$('delta33').onclick=()=>{
 open('谷子　/　V32 与 V33')
 let bar=add(panel,'div','','row33'),im=add(panel,'img','','delta-img'),desc=add(panel,'p'),modelLink=button('进入三维观察',()=>{box.close();location.hash=im.dataset.dest})
 panel.append(modelLink)
 const data=[['五叶期','stem','观察叶鞘与茎基部的粗细，再看节根从哪里长出。','millet-05'],['整穗','head','沿穗轴辨认穗码，比较弯垂的轮廓。','millet-14'],['穗码','close','放大后看同一穗码中的籽粒如何聚集。','millet-14-head']]
 function change(i){let [name,file,text,dest]=data[i];im.src='revision/'+file+'.webp';im.alt=name+' 左侧 V32，右侧 V33';im.dataset.dest=dest;desc.textContent='左 V32　/　右 V33　'+text;[...bar.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 data.forEach(([name],i)=>bar.append(button(name,()=>change(i))));change(!atHome&&key==='millet-05'?0:1)
}
function pair(){
 open('跨作物对照');add(panel,'small','两图分别缩放。时期可独立选择，相同序号不代表发育程度相同。')
 let g=add(panel,'div','','compare33')
 for(let start of [atHome?10:active,atHome||active<14?24:10]){
 let col=add(g,'div'),row=add(col,'div','','row33'),crop=pick(row,crops.map(r=>r[1]),Math.floor(start/14),'作物'),period=add(row,'select');period.ariaLabel='时期'
 let img=add(col,'img'),link=button('',()=>go(+crop.value*14+period.selectedIndex));col.append(link);let q=add(col,'p'),tip=add(col,'small')
 function render(){let [k,c,s,f,t,,n]=D[+crop.value*14+period.selectedIndex];img.src='img/'+k+'.webp?v=3611';img.alt=c+s;link.textContent=c+' · '+s+' ↗';q.textContent=f+'。'+t;tip.textContent=window.clues33[+crop.value*14+period.selectedIndex]+' '+n}
 function change(i){period.replaceChildren(...D.slice(crop.value*14,crop.value*14+14).map((r,j)=>new Option(r[2],j)));period.selectedIndex=i;render()}
 crop.onchange=()=>change(period.selectedIndex);period.onchange=render;change(start%14)
 }
}
$('cross33').onclick=$('pair33').onclick=pair
$('catalog33').onclick=()=>{
 open('素材中心');let row=add(panel,'div','','row33'),crop=pick(row,['全部作物',...crops.map(r=>r[1])],0,'作物'),term=add(row,'input');term.placeholder='输入时期或器官名称'
 let fmt=pick(row,['全部格式','PNG','PDF','GLB','Blender'],0,'格式'),hint=add(panel,'small'),list=add(panel,'div');list.id='list33'
 function render(){list.replaceChildren();let n=0;D.forEach(([k,c,s,f,q],i)=>{
 if(crop.selectedIndex&&crop.selectedIndex-1!==Math.floor(i/14)||!norm(c+s+f+q).includes(norm(term.value)))return
 n++;let b=button('',()=>{box.close();window.pickDownload(i);let kind=['','png','pdf','glb','blend'][fmt.selectedIndex];if(kind)$('downloads').querySelector('[data-file="'+kind+'"]')?.click()})
 let im=add(b,'img');im.loading='lazy';im.src=getImage(k);let name=add(b,'span',c+' · '+s);add(name,'small',f);add(b,'b',fmt.selectedIndex?fmt.options[fmt.selectedIndex].text+' ↓':'选择格式');list.append(b)
 });hint.textContent=n+' 项 · 选择具体格式后，点击条目直接生成文件。'}
 term.oninput=crop.onchange=fmt.onchange=render;render()
}
$('qr33').onclick=()=>{
 open(D[active][1]+' · '+D[active][2]);let url=location.origin+location.pathname+'#'+key
 if(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)){add(panel,'p','本地地址仅供当前设备使用。部署后可生成扫码链接。');return}
 add(panel,'small','链接定位作物与时期或局部模型，视角和分层设置不随链接保存。');let qr=qrcode(0,'M');qr.addData(url);qr.make();let c=add(panel,'canvas'),n=qr.getModuleCount();c.width=c.height=(n+8)*9;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#113b31'
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect((j+4)*9,(i+4)*9,9,9)
 add(panel,'p',url).style.overflowWrap='anywhere';panel.append(button('复制链接',()=>$('share').click()),button('保存二维码',()=>save(c,'二维码')))
 if(navigator.share)panel.append(button('系统分享',()=>navigator.share({url,title:document.title}).catch(()=>{})))
}
function save(c,name){c.toBlob(b=>{let a=document.createElement('a');a.download=D[active][1]+'_'+key+'_'+name+'.png';a.href=URL.createObjectURL(b);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000)})}
$('export33').onclick=()=>{
 open('按用途导出 PNG');if(!ready||!model){add(panel,'p','请等待三维模型载入后重试。');return}
 add(panel,'p','按当前视角出图。需要完整植株时请先复位。');let row=add(panel,'div','','row33')
 for(let [name,w,h] of [['科研白底',2400,2400],['PPT 横版',1920,1080],['竖屏科普',1080,1920]])row.append(button(name+' '+w+' × '+h,()=>{
 let c=document.createElement('canvas');c.width=w;c.height=h;let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h)
 try{draw(Math.max(w,h));let a=v,sw=a.width,sh=a.height;let ratio=Math.min(w/sw,(h-100)/sh);x.drawImage(a,(w-sw*ratio)/2,(h-sh*ratio)/2,sw*ratio,sh*ratio);x.fillStyle='#174738';x.font='32px sans-serif';x.textAlign='center';x.fillText('禾谷图鉴    /    '+D[active][1]+' · '+D[active][2]+'    '+partName(key),w/2,h-40);save(c,name)}finally{draw()}
 }))
}
function counter(){$('result33').textContent='当前显示 '+$('cards').childElementCount+' 种作物'}
new MutationObserver(counter).observe($('cards'),{childList:true});counter();if(!atHome)window.stage33()
})()

;(()=>{
 const pic=el('real'),fig=el('reference')
 let scale=1,x=0,y=0,p=null
 function apply(){
  let dx=pic.clientWidth*(scale-1)/2,dy=pic.clientHeight*(scale-1)/2
  x=Math.max(-dx,Math.min(dx,x));y=Math.max(-dy,Math.min(dy,y))
  pic.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
 }
 const change=m=>{scale=Math.max(1,Math.min(10,scale*m));apply()}
 window.photoReset33=el('phHome').onclick=()=>{scale=1;x=y=0;p=null;apply()}
 el('phPlus').onclick=()=>change(1.4);el('phMinus').onclick=()=>change(1/1.4)
 pic.onwheel=e=>{e.preventDefault();change(Math.exp(-e.deltaY*.0015))}
 pic.draggable=false;pic.onpointerdown=e=>{pic.setPointerCapture(e.pointerId);p=[e.clientX-x,e.clientY-y]}
 pic.onpointermove=e=>{if(p){x=e.clientX-p[0];y=e.clientY-p[1];apply()}}
 pic.onlostpointercapture=pic.onpointercancel=pic.onpointerup=()=>p=null
 el('studyHere').onclick=()=>window.open('study33.html#'+D[active][0],'_blank','noopener')
})()
