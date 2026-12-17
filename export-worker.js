importScripts('export-libs.js?v=53')
function cpu(canvas){
 const ctx=canvas.getContext('2d')
 if(!ctx)return null
 let a,idx,w,h,buf,z,P,u={}
 return {soft:true,ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,
 getUniformLocation:(p,n)=>n,uniform1f:(k,x)=>u[k]=x,uniform3fv:(k,x)=>u[k]=x,uniform3f:(k,...x)=>u[k]=x,uniform4f:(k,...x)=>u[k]=x,
 bufferData(t,b){if(t==1){a=b;P=new Float32Array(a.length/9*4)}else idx=b},
 viewport(x,y,W,H){if(w!==W||h!==H){w=W;h=H;buf=ctx.createImageData(w,h);z=new Float32Array(w*h)}},
 clear(){buf.data.fill(0);z.fill(-Infinity);u.project=true},
 finish(){ctx.putImageData(buf,0,0)},
 drawElements(t,m,type,start){
 const pix=buf.data
 if(u.project){
 u.project=false
 const [cx,cy,cz]=u.center,[sx,sy,ox,oy]=u.fit,X=u.ax,Y=u.ay,Z=u.az
 for(let i=0,j=0;i<a.length;i+=9,j+=4){
 let x=a[i]-cx,y=a[i+1]-cy,b=a[i+2]-cz,l=a[i+3],r=a[i+4],s=a[i+5]
 P[j]=((x*X[0]+y*X[1]+b*X[2])*sx+ox+1)*w*.5
 P[j+1]=(1-oy-(x*Y[0]+y*Y[1]+b*Y[2])*sy)*h*.5
 P[j+2]=x*Z[0]+y*Z[1]+b*Z[2]
 let nx=l*X[0]+r*X[1]+s*X[2],ny=l*Y[0]+r*Y[1]+s*Y[2],nz=l*Z[0]+r*Z[1]+s*Z[2]
 P[j+3]=255*Math.sqrt(.52+.62*Math.max(0,(-.47*nx+.68*ny+.53*nz)*(nz<0?-1:1)))
 }}
 for(let j=start/4,end=j+m;j<end;j+=3){
 let id=idx[j],p=id*4,q=idx[j+1]*4,r=idx[j+2]*4
 if(a[id*9+1]>u.cap&&a[idx[j+1]*9+1]>u.cap&&a[idx[j+2]*9+1]>u.cap)continue
 let x=P[p],y=P[p+1],dx=P[q]-x,dy=P[q+1]-y,ex=P[r]-x,ey=P[r+1]-y,det=dx*ey-ex*dy
 if(Math.abs(det)<1e-7)continue
 let x0=Math.max(0,Math.ceil(Math.min(x,x+dx,x+ex))),x1=Math.min(w-1,Math.floor(Math.max(x,x+dx,x+ex))),y0=Math.max(0,Math.ceil(Math.min(y,y+dy,y+ey))),y1=Math.min(h-1,Math.floor(Math.max(y,y+dy,y+ey)))
 for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
 let U=((X-x)*ey-(Y-y)*ex)/det,V=((Y-y)*dx-(X-x)*dy)/det,B=1-U-V
 if(U<0||V<0||B<0||B*a[id*9+1]+U*a[idx[j+1]*9+1]+V*a[idx[j+2]*9+1]>u.cap)continue
 let i=Y*w+X,D=B*P[p+2]+U*P[q+2]+V*P[r+2];if(D<=z[i])continue
 z[i]=D;let shade=B*P[p+3]+U*P[q+3]+V*P[r+3]
 for(let c=0;c<3;c++)pix[4*i+c]=shade*(u.tint[0]>=0?u.tint[c]:B*a[id*9+c+6]+U*a[idx[j+1]*9+c+6]+V*a[idx[j+2]*9+c+6])
 pix[4*i+3]=255
 }
 }
 }}
}

const enc=new TextEncoder(),bytes=s=>enc.encode(s)
async function get(path){
 for(let retry=0;retry<3;retry++){
  try{const r=await fetch(path);if(!r.ok)throw Error();return await r.blob()}catch{if(retry===2)throw Error(path)}
 }
}
async function mesh(k){
 const [meta,b64]=JSON.parse(await (await get('models/'+k+'.json?v=51')).text())
 const raw=fflate.gunzipSync(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))
 let n=0,m=0,off=0
 for(const a of meta){n+=a[1];m+=a[2]}
 const arr=new Float32Array(9*n),idx=new Uint32Array(m),dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 let ni=0,vi=0
 for(const [name,N,M,lo,size] of meta){
  for(let j=0;j<N;j++)for(let c=0;c<3;c++){
   const b=c*N+j,p=9*(vi+j)+c
   arr[p]=lo[c]+size[c]*dv.getUint16(off+2*b,true)/65535
   arr[p+3]=dv.getInt8(off+6*N+b)/127;arr[p+6]=raw[off+9*N+b]/255
  }
  off+=N*12
  const t=N>65535?4:2
  for(let j=0;j<M;j++,off+=t)idx[ni++]=vi+(t===2?dv.getUint16(off,true):dv.getUint32(off,true))
  vi+=N
 }
 if(off!==raw.byteLength)throw Error(k)
 return {arr,idx,meta}
}
function glb({arr,idx,meta}){
 const doc={asset:{version:'2.0',generator:'Hegu Atlas 5.3'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.78}}]}
 let length=0,vi=0,ni=0;const blocks=[]
 function accessor(data,type,count,extra={}){
  const bufferView=doc.bufferViews.push({buffer:0,byteOffset:length,byteLength:data.byteLength,target:type==='SCALAR'?34963:34962})-1
  blocks.push(data);length+=data.byteLength
  return doc.accessors.push({bufferView,type,count,componentType:type==='SCALAR'?5125:5126,...extra})-1
 }
 for(const [name,n,m] of meta){
  const pos=new Float32Array(n*3),normal=new Float32Array(n*3),rgb=new Float32Array(n*3),ids=new Uint32Array(m)
  const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity)
  for(let i=0;i<n;i++){
   const q=(i+vi)*9,len=Math.hypot(arr[q+3],arr[q+4],arr[q+5])
   for(let c=0;c<3;c++){
    const x=arr[q+c],u=arr[q+c+6],b=i*3+c
    min[c]=Math.min(min[c],x);max[c]=Math.max(max[c],x)
    pos[b]=x;normal[b]=len?arr[q+c+3]/len:+(c===1)
    rgb[b]=u<=.04045?u/12.92:((u+.055)/1.055)**2.4
   }
  }
  for(let i=0;i<m;i++)ids[i]=idx[ni+i]-vi
  const attributes={POSITION:accessor(pos,'VEC3',n,{min,max}),NORMAL:accessor(normal,'VEC3',n),COLOR_0:accessor(rgb,'VEC3',n)}
  doc.scenes[0].nodes.push(doc.nodes.length);doc.nodes.push({name,mesh:doc.meshes.length})
  doc.meshes.push({name,primitives:[{attributes,indices:accessor(ids,'SCALAR',m),material:0}]})
  vi+=n;ni+=m
 }
 doc.buffers.push({byteLength:length})
 const json=bytes(JSON.stringify(doc)),pad=bytes(' '.repeat((4-json.length%4)%4)),jl=json.length+pad.length
 return new Blob([new Uint32Array([0x46546c67,2,28+jl+length,jl,0x4e4f534a]),json,pad,new Uint32Array([length,0x004e4942]),...blocks],{type:'model/gltf-binary'})
}
function obj({arr,idx,meta}){
 let s='# Hegu Atlas 5.3 | meters | Y up | RGB vertex colors\ns 1\n',vi=0,ni=0
 const chunks=[]
 for(const [name,n,m] of meta){
  s+='o '+name+'\n'
  for(let i=0;i<n;i++,vi+=9){
   s+='v '+arr[vi].toFixed(8)+' '+arr[vi+1].toFixed(8)+' '+arr[vi+2].toFixed(8)+' '+arr[vi+6].toFixed(4)+' '+arr[vi+7].toFixed(4)+' '+arr[vi+8].toFixed(4)+'\n'
   if(!(i%4096)){chunks.push(bytes(s));s=''}
  }
  for(let i=0;i<m;i+=3,ni+=3){
   s+='f '+(idx[ni]+1)+' '+(idx[ni+1]+1)+' '+(idx[ni+2]+1)+'\n'
   if(!(i%8192)){chunks.push(bytes(s));s=''}
  }
 }
 return new Blob([...chunks,s],{type:'text/plain'})
}
function view({arr,idx},angle,px,white){
 const canvas=new OffscreenCanvas(px,px),g=cpu(canvas)
 const [x,y,z]=angle==='front'?[[1,0,0],[0,1,0],[0,0,1]]:angle==='top'?[[1,0,0],[0,0,-1],[0,1,0]]:[[0,0,-1],[0,1,0],[1,0,0]]
 const low=[Infinity,Infinity,Infinity],hi=low.map(()=>-Infinity)
 for(let j=0;j<arr.length;j+=9)for(let c=0;c<3;c++){low[c]=Math.min(low[c],arr[j+c]);hi[c]=Math.max(hi[c],arr[j+c])}
 const center=hi.map((a,c)=>(a+low[c])/2),size=hi.map((a,c)=>a-low[c]),scale=1.86/Math.max(...size.map((u,i)=>z[i]?0:u))
 g.viewport(0,0,px,px);g.bufferData(1,arr);g.bufferData(2,idx);g.clear()
 for(const [k,a] of Object.entries({ax:x,ay:y,az:z,center,fit:[scale,scale,0,0],tint:[-1,0,0],cap:100}))g.uniform3fv(k,a)
 g.drawElements(null,idx.length,null,0);g.finish()
 if(white){const ctx=canvas.getContext('2d');ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,px,px)}
 return canvas
}
function pdf(pages){
 const chunks=[],offsets=[0];let length=0
 function put(s){const a=typeof s==='string'?bytes(s):s;chunks.push(a);length+=a.size??a.byteLength}
 function obj(n,s){offsets.push(length);put(n+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>')
 pages.forEach((jpg,i)=>{
  let n=3+3*i
  obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R >>')
  const stream='q 595 0 0 842 0 0 cm /Photo Do Q\n'
  obj(n+1,'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')
  offsets.push(length);put((n+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1488 /Height 2105 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size+' >>\nstream\n')
  put(jpg);put('\nendstream\nendobj\n')
 })
 const start=length;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))put(String(n).padStart(10,'0')+' 00000 n \n')
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
const clues=[
'稃壳包裹颖果，胚端尚未见根芽。','胚端可见新生的根或芽，尚未形成展开叶。','芽鞘伸出土面，最早露出的叶还不完整。','主茎上已有多片叶，基部尚不见明显侧蘖。','基部长出带独立叶片的侧蘖，叶鞘与主茎相连。','茎秆下部节间开始明显伸长。','生长点转向穗的分化，需剖开茎尖辨认幼穗。','旗叶鞘因幼穗发育而膨大，穗尖尚未露出。','穗尖开始从旗叶鞘口伸出。','部分小穗可见外露花药，开花与抽穗可能重叠。','籽粒内有乳白色液体。','胚乳变软实，受压后容易变形。','胚乳进一步变硬，仍可留下压痕。','谷粒变硬，稃壳逐渐转为成熟色。', 
'籽粒腹面可见纵沟，胚端尚未长出根芽。','胚端伸出种子根，鞘向上生长。','芽鞘出土，第一叶由鞘口伸出。','主茎前三片叶已经展开。','分蘖节上形成新的侧枝。','基部节间伸长，茎节由密集变为分离。','麦穗在旗叶鞘内发育，鞘部膨大。','穗体开始露出旗叶鞘口。','小穗间可见外露花药，常从穗中部观察。','籽粒已形成，挤出液仍较清。','籽粒内容物呈乳白色。','胚乳呈软面团状，挤压后易变形。','籽粒变硬，用力按压可留痕。','籽粒坚硬，穗部失水干燥。', 
'粒顶较宽，胚面可见浅色胚区，根芽尚未伸出。','初生根和胚芽鞘从胚端伸出。','胚芽鞘刚出土，第一片叶尚未露出叶领。','主茎可数到三个可见叶领。','以六个可见叶领定位，观察茎基部节根。','以九个可见叶领定位，留意基部老叶。','以十二个可见叶领定位，冠层进一步扩大。','雄穗最后一个分枝已露出。','雌穗花丝从苞叶外露。','籽粒呈小泡状，内容物较清。','籽粒充实，内含乳白色液体。','胚乳呈稠厚面团状。','马齿型籽粒冠部形成凹陷，剖面可观察乳线。','籽粒基部可见黑层。']
async function card(row,o){
 const [k,c,s,f,q,,n]=row,j=o.stages.findIndex(r=>r[0]===k),i=j%14,other=i===0?j+1:j-1
 const page=new OffscreenCanvas(1488,2105),x=page.getContext('2d'),ink='#103f34',green='#176b50',muted='#48695d'
 function rect(color,...a){x.fillStyle=color;x.fillRect(...a)}
 function label(t,X,Y,size=37,weight=400,color=ink,max=1280){
  x.fillStyle=color;x.font=weight+' '+size+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.fillText(t,X,Y,max)
 }
 function para(t,X,Y,max,size=37){
  let line='';x.font='400 '+size+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  for(const a of t){if(x.measureText(line+a).width>max-24&&!'，。！？、；）'.includes(a)){label(line,X,Y,size,400,ink,max);line='';Y+=size*1.52}line+=a}
  label(line,X,Y,size,400,ink,max)
 }
 rect('#fff',0,0,1488,2105);rect(ink,0,0,1488,146)
 label('禾谷图鉴    /    生育期观察卡',90,94,43,700,'white')
 label('图鉴序号    '+k.slice(-2)+'  /  14',1070,92,35,500,'#e6f3c6')
 label(c+' · '+s,90,282,78,700,ink,965)
 label(k.toUpperCase(),1120,272,42,600,green,280)
 const part=['tiller','collars','v1','macro','boot','fill','press','section-drop','section','young','ear','blade'].find(p=>o.assets[k+'-'+p])
 const main=await createImageBitmap(await get('img/'+k+'.webp'))
 x.drawImage(main,66,375,765,765)
 if(part){
  const detail=await createImageBitmap(await get('img/'+k+'-'+part+'.webp'))
  x.drawImage(detail,892,405,504,504);detail.close()
 }else{
  const [a,b]=({'rice-03':[.48,.55],'wheat-03':[.50,.52],'maize-08':[.5,.19]})[k]||[.5,.5]
  const d=main.width*.37;x.drawImage(main,main.width*a-d/2,main.height*b-d/2,d,d,892,405,504,504)
 }
 main.close()
 label(part&&o.names[part]!==f?o.names[part]:"局部观察",896,974,35,700,green)
 para(f,896,1036,490,35)
 rect('#e8f1eb',86,1180,1316,6)
 label('形态识别',90,1270,40,700,green);para(clues[j],340,1270,1050)
 label('观察方法',90,1435,40,700,green);para(q,340,1435,1050)
 label('相邻时期',90,1600,40,700,green);para('对照'+o.stages[other][2]+'　'+clues[other],340,1600,1050)
 rect('#edf4ee',85,1740,1318,280)
 label('观察提示',125,1814,36,700,green);para(n,125,1882,960,34)
 label('扫码打开本期三维模型',125,1980,29,500,muted)
 const qr=qrcode(0,'M');qr.addData('https://ymuyi20-web.github.io/hegu-atlas/#'+k);qr.make()
 const cells=qr.getModuleCount(),u=Math.floor(254/(cells+8)),side=u*(cells+8),x0=Math.round(1250-side/2),y0=Math.round(1880-side/2)
 rect('#fff',x0,y0,side,side)
 for(let a=0;a<cells;a++)for(let b=0;b<cells;b++)if(qr.isDark(a,b))rect('#091e18',x0+u*(b+4),y0+u*(a+4),u,u)
 label('教学模型示意　 ·　 局部与整株比例不同　 ·　 图鉴序号仅表示本站展示顺序',90,2077,27,400,muted)
 return page.convertToBlob({type:'image/jpeg',quality:.94})
}
async function build(o){
 const {kind,rows,angle,white,px}=o
 const batch=['models','images','stage','all'].includes(kind),all=kind==='all',models=['models','stage','all'].includes(kind)
 const parts=[],pages=[]
 const zip=batch?new fflate.Zip((err,a)=>{if(err)throw err;parts.push(a)}):null
 async function add(name,file){
  const z=/\.(obj|glb)$/.test(name)?new fflate.ZipDeflate(name,{level:1}):new fflate.ZipPassThrough(name)
  zip.add(z)
  const a=new Uint8Array(await file.arrayBuffer())
  for(let i=0;i<a.length;i+=262144)z.push(a.subarray(i,i+262144),i+262144>=a.length)
 }
 function finish(file,name){postMessage({file,name})}
 for(const [i,row] of rows.entries()){
  const [k,c,s]=row,base=(all?c+'/':'')+k.slice(-2)+'_'+c+'_'+s.replace(/[\\/:*?"<>|]/g,'-')
  const say=what=>postMessage({n:i,msg:(i+1)+' / '+rows.length+'　'+c+' · '+s+'　'+what})
  if(models||kind==='blend'){
   say('获取 Blender 模型')
   const b=await get('blends/'+k+'.blend')
   if(![40,31,66].includes(new Uint8Array(await b.slice(0,1).arrayBuffer())[0]))throw Error(k+'.blend')
   if(!batch)return finish(b,'完整模型.blend')
   await add(base+'.blend',b)
  }
  let m
  if(models||['glb','obj','images'].includes(kind)||kind==='png'&&!o.snapshot){
   say('读取网格');m=await mesh(k)
  }
  if(kind==='glb')return finish(glb(m),'完整模型.glb')
  if(kind==='obj')return finish(obj(m),'完整模型.obj')
  if(models){say('打包模型');await add(base+'.glb',glb(m));await add(base+'.obj',obj(m))}
  if(['stage','images','png','all'].includes(kind)){
   say('生成图片')
   const pic=o.snapshot||await view(m,angle,px,white).convertToBlob({type:'image/png'})
   const suffix=({current:'当前视角',front:'正视图',side:'侧视图',top:'俯视图'})[angle]+'_'+(white?'白底':'透明')+'_'+px+'.png'
   if(!batch)return finish(pic,suffix)
   await add(base+'_'+suffix,pic)
  }
  m=null
  if(['pdf','stage','book','all'].includes(kind)){
   say('编排观察卡');const page=await card(row,o)
   if(kind==='pdf')return finish(pdf([page]),'观察卡.pdf')
   if(batch)await add(base+'.pdf',pdf([page]))
   if(all||kind==='book')pages.push(page)
   if(all&&pages.length===14){await add(c+'/'+c+'_生育期图鉴.pdf',pdf(pages));pages.length=0}
  }
 }
 if(kind==='book')return finish(pdf(pages),'生育期图鉴.pdf')
 zip.end();finish(new Blob(parts,{type:'application/zip'}),({images:'高清图片',models:'模型合集',stage:'本期资源',all:'全套资源'})[kind]+'.zip')
}
onmessage=e=>build(e.data).catch(err=>postMessage({error:String(err.message||err).slice(0,150)}))
