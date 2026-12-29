importScripts('export-libs.js?v=3611')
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
 P[j+2]=(x*Z[0]+y*Z[1]+b*Z[2])*(u.mul||1)+(u.offset||0)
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
function restore35(meta,src){
 const out=new Uint8Array(src.length)
 let p=0
 for(const [,n,m] of meta){
  for(const [count,w] of [[3*n,2],[6*n,1],[m,n>65535?4:2]]){
   let prev=0
   for(let i=0;i<count;i++){
    let x=src[p+i]
    if(w>1)x|=src[p+i+count]<<8
    if(w===4)x|=src[p+i+2*count]<<16|src[p+i+3*count]<<24
    prev=(prev+((x>>>1)^-(x&1)))|0
    let j=p+i*w
    out[j]=prev
    if(w>1)out[j+1]=prev>>>8
    if(w===4){out[j+2]=prev>>>16;out[j+3]=prev>>>24}
   }
   p+=count*w
  }
 }
 if(p!==src.length)throw Error('模型数据长度异常')
 return out
}

async function mesh(k){
 const [meta,b64,codec35]=JSON.parse(await (await get('models/'+k+'.json?v=3611')).text())
 let raw=fflate.gunzipSync(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))
 if(codec35==='delta35')raw=restore35(meta,raw)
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
function glb({arr,idx,meta},items){
 const doc={asset:{version:'2.0',generator:'Hegu Atlas 26.0'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.78}}]}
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
 if(items){
  const refs=doc.nodes;doc.nodes=[];doc.scenes[0].nodes=[]
  for(const [i,{p,s,a}] of items.entries()){
   const children=refs.map(node=>doc.nodes.push(node)-1)
   const id=doc.nodes.push({name:'Plant_'+(i+1),children,translation:p,rotation:[0,Math.sin(a/2),0,Math.cos(a/2)],scale:[s,s,s]})-1
   doc.scenes[0].nodes.push(id)
  }
 }
 doc.buffers.push({byteLength:length})
 const json=bytes(JSON.stringify(doc)),pad=bytes(' '.repeat((4-json.length%4)%4)),jl=json.length+pad.length
 return new Blob([new Uint32Array([0x46546c67,2,28+jl+length,jl,0x4e4f534a]),json,pad,new Uint32Array([length,0x004e4942]),...blocks],{type:'model/gltf-binary'})
}
function obj({arr,idx,meta}){
 let s='# Hegu Atlas 26.0 | meters | Y up | RGB vertex colors\ns 1\n',vi=0,ni=0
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
const belowGround=name=>/root|radicle|^ground_pods$|^pod_ribs$|^peg$|^stolon$|^storage$|^tuber|^mother|^eye_rim$|below_soil|mesocotyl/.test(name)
const inLayer=(name,layer)=>!layer||belowGround(name)===(layer==='地下部')

function isolate(m,layer){
 const meta=m.meta.filter(r=>inLayer(r[0],layer))
 if(!meta.length)throw Error('此期没有可独立导出的部位')
 let n=0,l=0
 for(const r of meta){n+=r[1];l+=r[2]}
 const arr=new Float32Array(n*9),idx=new Uint32Array(l)
 let a=0,b=0,c=0,d=0
 for(const [name,N,M] of m.meta){
  if(inLayer(name,layer)){
   arr.set(m.arr.subarray(a*9,(a+N)*9),c*9)
   for(let j=0;j<M;j++)idx[d+j]=m.idx[b+j]-a+c
   c+=N;d+=M
  }
  a+=N;b+=M
 }
 return {meta,arr,idx}
}
const dot3=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
function basis(angle){
 const [a,b]=({front:[0,0],diagonal:[Math.PI/4,0],side:[Math.PI/2,0],top:[0,Math.PI/2],field:[.54,.51],row:[.16,.24],almost:[.28,.93]})[angle]
 const c=Math.cos(a),s=Math.sin(a),h=Math.sin(b),d=Math.cos(b)
 return [[c,0,-s],[-s*h,d,-c*h],[s*d,h,c*d]]
}
function bounds(m,angle){
 const [x,y]=basis(angle),v=m.arr
 let l=Infinity,r=-Infinity,b=l,t=r
 for(let i=0;i<v.length;i+=9){
  const X=v[i]*x[0]+v[i+1]*x[1]+v[i+2]*x[2],Y=v[i]*y[0]+v[i+1]*y[1]+v[i+2]*y[2]
  l=Math.min(l,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)
 }
 return {l,r,b,t,w:r-l,h:t-b}
}
function tile(m,angle,w,h,factor,cx,cy){
 const pic=new OffscreenCanvas(w,h),g=cpu(pic),[ax,ay,az]=basis(angle)
 g.viewport(0,0,w,h);g.clear();g.bufferData(1,m.arr);g.bufferData(2,m.idx)
 for(const [k,a] of Object.entries({ax,ay,az,center:[0,0,0],fit:[2*factor/w,2*factor/h,-2*factor*cx/w,-2*factor*cy/h],tint:[-1,0,0],cap:100}))g.uniform3fv(k,a)
 g.drawElements(null,m.idx.length,null,0);g.finish()
 return pic
}
function baseCanvas(w,h,white){
 const c=new OffscreenCanvas(w,h),ctx=c.getContext('2d')
 if(white){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
 ctx.fillStyle='#123d31';ctx.textAlign='center'
 return [c,ctx]
}
async function pngDone(canvas,name){
 postMessage({file:await canvas.convertToBlob({type:'image/png'}),name:name+'.png'})
}
function filterPart(m,part){
 if(!part)return m
 if(part==='noRoot'){
  const meta=m.meta.map(([name,...rest])=>[/root|radicle/.test(name)?'root':'shoot',...rest])
  if(meta.every(r=>r[0]==='root'))return m
  return isolate({...m,meta},'地上部')
 }
 return isolate(m,part)
}
async function compose(o){
 const n=o.rows.length,w=Math.min(1250,Math.floor(8050/n)),font=Math.round(w*.057),h=w+(o.labels?font*2:0)
 const uniform=o.mode==='uniform',align=o.align&&o.angle!=='top'
 const [c,ctx]=baseCanvas(w*n,h,o.white)
 const sizes=[]
 const getOne=async k=>filterPart(await mesh(k),o.part)
 for(const [j,[k]] of o.rows.entries()){
  postMessage({n:j*.5,msg:'读取尺寸 · '+(j+1)+' / '+n})
  const q=bounds(await getOne(k),o.angle)
  if(align){q.t=Math.max(0,q.t);q.b=Math.min(0,q.b);q.h=q.t-q.b}
  sizes.push(q)
 }
 const above=Math.max(...sizes.map(q=>q.t)),below=Math.min(...sizes.map(q=>q.b))
 const split=Math.max(.12,Math.min(.93,above/(above-below||1)))
 const common=.91*w/Math.max(align?above-below:0,...sizes.map(q=>Math.max(q.w,q.h)))
 const base=uniform?w/2+(above+below)*.5*common:w*(.045+.91*split)
 ctx.font='600 '+font+'px "Noto Sans CJK SC",sans-serif'
 if(align&&o.line){ctx.strokeStyle='#78927b99';ctx.lineWidth=Math.max(1,w*.002);ctx.setLineDash([w*.014,w*.012]);ctx.beginPath();ctx.moveTo(.03*w,base);ctx.lineTo((n-.03)*w,base);ctx.stroke()}
 for(const [j,[k,crop,stage]] of o.rows.entries()){
  postMessage({n:(n+j)/2,msg:'正在绘制 '+(j+1)+' / '+n+' · '+stage})
  const q=sizes[j],scale=uniform?common:align?Math.min(w*.91/q.w,(base-w*.04)/(q.t||1e-8),(w*.96-base)/(-q.b||1e-8)):.91*w/Math.max(q.w,q.h)
  const cy=align?(base-w/2)/scale:(q.t+q.b)/2
  const pic=tile(await getOne(k),o.angle,w,w,scale,(q.l+q.r)/2,cy)
  ctx.drawImage(pic,j*w,0)
  if(o.labels)ctx.fillText(stage,(j+.5)*w,w+font*1.15,w*.94)
 }
 await pngDone(c,n+'期_'+({uniform:'统一模型尺度',fit:'独立缩放',custom:'自定义顺序'})[o.mode])
}
async function preset(o){
 const [k,crop,stage]=o.rows[0],kind=o.preset
 const root=kind==='促根试验',teach=kind==='农业培训',bar=kind==='科研配图'
 const m=filterPart(await mesh(k),root?'地下部':''),angle=kind==='肥料宣传'?'diagonal':'front'
 const q=bounds(m,angle),px=o.px,area=Math.round(px*(teach||bar?.86:1)),scale=area*.91/Math.max(q.w,q.h)
 const [pic,ctx]=baseCanvas(px,px,teach||bar)
 ctx.drawImage(tile(m,angle,px,area,scale,(q.r+q.l)/2,(q.t+q.b)/2),0,0)
 if(teach){ctx.font='600 '+Math.round(px*.04)+'px "Noto Sans CJK SC",sans-serif';ctx.fillText(crop+' · '+stage,px/2,px*.935,px*.91)}
 if(bar){
  const unit=px*.24/scale,base=10**Math.floor(Math.log10(unit)),len=[5,2,1].find(x=>x*base<=unit)*base
  const w=len*scale,x=px*.065,y=px*.929
  ctx.fillRect(x,y,w,px*.004)
  for(const u of [x,x+w])ctx.fillRect(u,y-px*.008,px*.003,px*.02)
  ctx.font=Math.round(px*.024)+'px sans-serif';ctx.fillText(len>=1?len+' m':len>=.01?+(len*100).toFixed(3)+' cm':+(len*1000).toFixed(3)+' mm',x+w/2,y-px*.018)
  ctx.textAlign='right';ctx.fillText('模型尺度 · 非实测',px*.94,y)
 }
 await pngDone(pic,kind)
}
function placements(o){
 let seed=o.fieldSeed||201
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296-.5}
 const all=[]
 for(let j=0;j<o.nr;j++)for(let i=0;i<o.nc;i++){
  const f=o.variation&&o.nr*o.nc>1?1:0,s=1+rand()*.15*f,a=rand()*1.55*f
  all.push({p:[(i-(o.nc-1)/2+rand()*.09*f)*o.dx,0,(j-(o.nr-1)/2+rand()*.09*f)*o.dz],s,a})
 }
 return all
}
async function field(o){
 const m=filterPart(await mesh(o.rows[0][0]),o.part),items=placements(o),label=o.layout+'_'+o.nr+'行'+o.nc+'株每行'+(o.variation&&o.nr*o.nc>1?'_排布'+(o.fieldSeed||201):'')
 if(o.kind==='fieldglb'){postMessage({file:glb(m,items),name:label+'.glb'});return}
 const axes=basis(o.cam),w=o.kind==='draft'?780:2400,h=Math.round(w*.69)
 const [pic,ctx]=baseCanvas(w,h,false),g=cpu(pic)
 let l=Infinity,r=-Infinity,b=l,t=r
 const low=[0,1,2].map(j=>Math.min(...m.meta.map(q=>q[3][j]))),high=[0,1,2].map(j=>Math.max(...m.meta.map(q=>q[3][j]+q[4][j])))
 for(const it of items){
  const c=Math.cos(it.a),s=Math.sin(it.a)
  it.rot=axes.map(([x,y,z])=>[x*c-z*s,y,x*s+z*c])
  it.xyz=axes.map(v=>dot3(it.p,v))
  const [X,Y]=it.xyz
  for(let j=0;j<8;j++){
   const p=low.map((u,i)=>j&(1<<i)?high[i]:u),x=X+it.s*dot3(p,it.rot[0]),y=Y+it.s*dot3(p,it.rot[1])
   l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)
  }
 }
 const zoom=.955*Math.min(w/(r-l),h/(t-b))
 g.viewport(0,0,w,h);g.clear();g.bufferData(1,m.arr);g.bufferData(2,m.idx)
 for(const [j,it] of items.entries()){
  const [ax,ay,az]=it.rot,[X,Y,Z]=it.xyz
  if(j%4===0)postMessage({n:j/items.length,msg:'绘制植株 '+(j+1)+' / '+items.length})
  const z=it.s*zoom
  for(const [k,v] of Object.entries({ax,ay,az,center:[0,0,0],fit:[2*z/w,2*z/h,(2*X-r-l)*zoom/w,(2*Y-t-b)*zoom/h],tint:[-1,0,0],cap:100,project:true,offset:Z,mul:it.s}))g.uniform3fv(k,v)
  g.drawElements(null,m.idx.length,null,0)
 }
 g.finish()
 if(o.kind==='draft'){postMessage({draft:await pic.convertToBlob({type:'image/png'})});return}
 await pngDone(pic,label)
}

function view({arr,idx},angle,px,white){
 const canvas=new OffscreenCanvas(px,px),g=cpu(canvas)
 const q=Math.SQRT1_2,[x,y,z]=angle==='diagonal'?[[q,0,-q],[0,1,0],[q,0,q]]:angle==='front'?[[1,0,0],[0,1,0],[0,0,1]]:angle==='top'?[[1,0,0],[0,0,-1],[0,1,0]]:[[0,0,-1],[0,1,0],[1,0,0]]
 let l=Infinity,r=-Infinity,b=l,t=r
 for(let i=0;i<arr.length;i+=9){
  const X=arr[i]*x[0]+arr[i+2]*x[2],Y=arr[i+1]*y[1]+arr[i+2]*y[2]
  l=Math.min(l,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)
 }
 const center=x.map((n,i)=>n*(l+r)/2+y[i]*(b+t)/2),scale=1.86/Math.max(r-l,t-b)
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
clues.push(...["深色种皮表面可见小块种脐。", "种皮外可见胚根，幼芽开始伸长。", "两个子叶展开，顶缘有浅凹。", "子叶上方已有两片真叶。", "真叶增至四片，叶缘裂片更加明显。", "叶片从短缩茎向四周展开。", "茎节拉开，叶片沿主轴分布。", "顶端出现成簇花蕾，花瓣尚未展开。", "花序下段先有开放的黄色花朵。", "多条花序同时开花，较早的花已形成幼角果。", "角果增多，仅花序上端仍可见少量花。", "长角果伸长，内部籽粒逐步充实。", "部分角果由绿转黄，籽粒颜色逐渐加深。", "多数角果黄褐，种子呈深色。", "种子近椭圆形，侧面有长条状种脐。", "胚根突破种皮，幼根开始分枝。", "下胚轴将子叶带到土面以上。", "子叶上方一对单叶展开。", "对生单叶已充分展开，其上可见第一片三出复叶。", "主茎已有三个符合判定要求的节位。", "主茎任一节出现一朵开放花。", "主茎最上方两个有充分展开叶的节中已有开放花。", "主茎上部四个有效节位之一出现约 5 毫米长的荚。", "主茎上部四个有效节位之一的荚长达到约 2 厘米。", "上部四个有效节位之一的荚内有约 3 毫米长的种子。", "上部四个有效节位之一的绿粒已充满所在的荚腔。", "主茎上至少一个正常豆荚达到成熟色。", "约 95% 的豆荚达到成熟色。", "去壳种仁外有一层薄种皮。", "种仁一端伸出胚根和幼芽。", "子叶在地表附近可见，幼芽向上生长。", "第一片展开的复叶有两对小叶。", "主茎陆续展开多片复叶。", "主茎下部侧枝向外伸展。", "植株出现第一朵开放花。", "受精后出现可见果针，示例中尖端尚未入土。", "果针入土后，尖端膨大至果针直径的两倍左右。", "荚果外形已接近品种正常大小，内部仍较空。", "切开荚果可见发育中的种仁。", "种仁逐渐充满荚腔。", "部分荚壳内侧及中果皮开始呈现成熟色。", "多数可收荚果的中果皮已经转色。"])
clues.push(...["种皮深褐，种子一端较窄。", "胚根从种子一端突出。", "两片子叶相对展开。", "子叶之间出现第一片真叶。", "主茎上可见三片真叶，叶形开始变化。", "主茎伸长，掌状叶片渐多。", "下部果枝出现被苞叶围住的花蕾。", "花蕾增多，尚未见开放花。", "下部果枝先开花，上部仍有蕾。", "同株可见蕾、开放花和幼铃。", "部分青铃体积增大，表面有纵沟。", "下部棉铃开裂，白色纤维露出。", "多个铃壳张开，纤维团明显。", "叶片减少，开铃在果枝上更显眼。", "种薯表面分布多个芽眼。", "芽体在种薯表面伸长，尚未出土。", "芽向地表生长，基部出现根。", "绿色新梢和幼叶露出地表。", "多个茎上展开羽状复叶。", "地下茎节生出横向伸展的匍匐茎。", "匍匐茎末端出现细小膨大。", "地上花蕾紧闭，地下幼薯继续发育。", "花序中可见紫色花冠及黄色花药。", "新薯继续增大，中央种薯仍可见。", "同株各薯块大小不同。", "块茎轮廓饱满，芽眼可辨。", "下部叶片减少，留存叶片变黄。", "地上部衰老，地下块茎保持膨大形态。", "薯苗带有茎节和叶片，尚未入土。", "部分茎节埋入土中，顶端留在地上。", "入土茎节发生多条不定根。", "部分根开始增粗，仍有细根伴生。", "侧蔓从近基部向另一方向伸展。", "部分不定根中段形成可辨的膨大。", "藤蔓延长，叶片沿茎节展开。", "贴地茎节也可生根。", "膨大部与根颈、尾根逐渐分明。", "藤蔓向不同方向伸展，叶片相互遮挡。", "同株块根大小不一，多呈纺锤形。", "块根中段粗大，向两端逐渐变细。", "叶色转淡，下部老叶减少。", "主要块根集中在插苗处附近。"])
clues.push(...["长椭圆形种子。", "胚根突破种皮。", "两片子叶相对展开。", "第一片有棱角的真叶展开。", "两片真叶分处不同节位。", "节间拉长，卷须可见。", "主蔓继续伸长。", "叶腋出现花蕾。", "花冠后方带有细长的下位子房。", "幼果伸长，花冠萎蔫。", "瓜条增粗，表面有瘤点。", "下部瓜达到示意采收大小。", "已采下部节位不再挂瓜。", "上部仍有新叶和幼瓜。", "浅褐色小种子。", "胚根从种子一端伸出。", "两片子叶展开。", "真叶开始展开。", "复叶轮廓逐渐清楚。", "节间伸长，叶片增多。", "主茎侧方出现第一花序。", "靠近主茎的花先开放。", "同一花序可见小青果和花。", "果梗弯曲，青果逐渐变大。", "下层果实饱满，仍呈绿色。", "同一果穗开始出现橙色果。", "首穗部分果实转红。", "下层红果和上层青果并存。", "扁平种子呈浅黄色。", "胚根伸出种皮。", "子叶呈对生状。", "子叶上方出现真叶。", "真叶增至两片。", "叶片增加，叶形渐尖。", "主茎节数增加。", "首次分叉处出现花蕾。", "白色花冠展开。", "第一分叉处形成幼椒。", "下垂幼椒逐渐变长。", "绿色果实达到示意采收大小。", "部分果面由绿转红。", "下部红椒和上部青椒并存。"])
clues.push(...["种实细小，表面有纵棱。", "胚根自一端伸出。", "子叶成对展开。", "新叶从植株中心长出。", "两片真叶先后展开。", "叶柄从基部向外展开。", "叶片增多，根群展开。", "心叶和外叶开始分层。", "叶丛扩大，外叶向外斜伸。", "叶柄长度增长明显。", "叶柄成束，心叶继续伸长。", "肉质叶柄下部加宽。", "外层叶柄长而舒展。", "多枚肉质叶柄组成叶丛。", "种实扁长，两端较窄。", "浅色胚根伸出。", "一对子叶展开。", "中间出现第一片真叶。", "两片真叶先后展开。", "叶片集中于短茎上。", "外叶逐渐展开。", "叶丛覆盖茎基部。", "叶丛向上抬高，茎开始拉长。", "叶片间可见新伸长的茎段。", "茎中下部开始增粗。", "地上茎逐渐呈柱状。", "下部茎段外露，顶端仍有心叶。", "肉质茎长成，上部叶丛保留。", "种子近球形，种皮呈褐色。", "胚根从种皮中伸出。", "两片子叶向外伸展。", "第一片较宽的真叶展开。", "两片真叶逐渐展开。", "外叶张开，叶脉可辨。", "外叶扩展，中心尚未形成叶球。", "内叶开始向上弯曲。", "内叶向内靠拢，顶部仍敞开。", "内叶互相覆盖形成小叶球。", "叶球轮廓逐渐清楚。", "内叶继续包叠，叶球增大。", "顶部基本闭合。", "叶球紧实，外叶仍向外展开。"])
clues.push('单粒近圆，腹面可见浅色胚区。','胚芽鞘和胚根分别向上、向下伸长。','芽鞘突破土表，初生根继续向下。','三片叶露出叶领，心叶尚卷合。','可见五个叶领，节根发育。','新叶陆续展开，内部开始形成幼穗。','节间拉长，株高明显增加。','最后一片叶的尖端露出。','旗叶鞘鼓起，穗未外露。','穗从上部叶鞘中抽出。','花药外露，开花由上向下推进。','籽粒开始充实，穗部以黄绿色为主。','籽粒趋于饱满，逐渐转色。','籽粒基部可见黑层，叶片逐渐衰老。')
clues.push('谷粒被稃壳包裹，胚端尚未见根芽。','胚根先伸长，胚芽鞘向上生长。','短宽第一叶展开，中央新叶尚细窄。','可辨三片展开叶，第一叶较短。','第五片叶展开，茎基节根增多。','基部出现分蘖，主茎与分蘖各有新叶。','节间伸长，幼穗分化需剖检确认。','最上方的旗叶已经展开。','旗叶鞘膨大，谷穗尚未完全露出。','谷穗伸出叶鞘，穗轴较直。','小穗间可见外露的花药和柱头。','穗颈开始明显弯曲，需取粒核实乳熟。','籽粒趋于饱满，稃壳逐渐转黄。','穗部转为黄褐色，穗颈弯垂程度随品种而异。')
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
 if(!self.brandBitmap)self.brandBitmap=await createImageBitmap(await (await fetch('data:image/png;base64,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')).blob())
 x.save();x.beginPath();x.arc(116,73,53,0,Math.PI*2);x.clip();x.drawImage(self.brandBitmap,63,20,106,106);x.restore()
 label('禾谷图鉴    /    生育期观察卡',190,94,43,700,'white')
 label('图鉴序号    '+k.slice(-2)+'  /  14',1070,92,35,500,'#e6f3c6')
 label(c+' · '+s,90,282,78,700,ink,965)
 label(k.toUpperCase(),1120,272,42,600,green,280)
 const part=['grain','head','layers','heart','shaft','bundle','stalk','longleaf','wrapper','fruitset','cluster','coil','lamina','capsule','chain','swelling','soilview','roots','opened','flower','pegview','axil','raceme','four','trifoliate','rosette','nodules','tiller','collars','v1','macro','boot','fill','press','section-drop','section','young','ear','blade'].find(p=>o.assets[k+'-'+p])
 const main=await createImageBitmap(await get('img/'+k+'.webp?v=3611'))
 x.drawImage(main,66,375,765,765)
 if(part){
  const detail=await createImageBitmap(await get('img/'+k+'-'+part+'.webp?v=3611'))
  x.drawImage(detail,892,405,504,504);detail.close()
 }else{
  const [a,b]=({'rice-03':[.48,.55],'wheat-03':[.50,.52],'maize-08':[.5,.19]})[k]||[.5,.5]
  const d=main.width*.37;x.drawImage(main,main.width*a-d/2,main.height*b-d/2,d,d,892,405,504,504)
 }
 main.close()
 label(k.startsWith('sorghum-')&&part==='collars'?'判定叶龄':part==='capsule'?['棉蕾','棉蕾','开放花','青铃','青铃','开铃','吐絮','吐絮'][i-6]:part==='opened'&&k.startsWith('rape')?'角果剖视':part&&o.names[part]!==f?o.names[part]:"局部观察",896,974,35,700,green)
 para(f,896,1036,490,35)
 rect('#e8f1eb',86,1180,1316,6)
 label('形态识别',90,1270,40,700,green);para(clues[j],340,1270,1050)
 label('观察方法',90,1435,40,700,green);para(q,340,1435,1050)
 label('相邻时期',90,1600,40,700,green);para('对照'+o.stages[other][2]+'　'+clues[other],340,1600,1050)
 rect('#edf4ee',85,1740,1318,280)
 label('观察提示',125,1814,36,700,green);para(n,125,1882,960,34)
 if(o.online){label('扫码打开本期三维模型',125,1980,29,500,muted)
 const qr=qrcode(0,'M');qr.addData('https://ymuyi20-web.github.io/hegu-atlas/#'+k);qr.make()
 const cells=qr.getModuleCount(),u=Math.floor(254/(cells+8)),side=u*(cells+8),x0=Math.round(1250-side/2),y0=Math.round(1880-side/2)
 rect('#fff',x0,y0,side,side)
 for(let a=0;a<cells;a++)for(let b=0;b<cells;b++)if(qr.isDark(a,b))rect('#091e18',x0+u*(b+4),y0+u*(a+4),u,u)
 }else{label((j>=224?'禾谷图鉴 · 谷子    ':j>=210?'禾谷图鉴 · 高粱     ':j>=168?'禾谷图鉴 · 第五辑     ':j>=126?'禾谷图鉴 · 第四辑     ':j>=84?'禾谷图鉴 · 第三辑     ':j>=42?'禾谷图鉴 · 第二辑     ':'禾谷图鉴 · 第一辑     ')+k.toUpperCase(),125,1980,29,500,muted)}
 label('木易的田间工具箱 出品',1080,2077,26,500,muted,320)
 label('教学模型示意　 ·　 局部与整株比例不同　 ·　 图鉴序号仅表示本站展示顺序',90,2077,27,400,muted)
 return page.convertToBlob({type:'image/jpeg',quality:.94})
}
async function build(o){
 if(o.kind==='preset')return preset(o)
 if(['fieldglb','fieldpng','draft'].includes(o.kind))return field(o)
 if(o.kind==='strip')return compose(o)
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
  if(kind==='blend')throw Error('请使用下载窗口的 Blender 直链')
  if(models&&i===0)await add('Blender-links.txt',new Blob([rows.map(([id])=>'https://github.com/ymuyi20-web/hegu-atlas/releases/download/'+(/^(peanut|sweet|potato)-[0-9]{2}$/.test(id)?'assets-v36-1/':'assets-v35/')+id+'.blend').join('\r\n')]))
  let m
  if(models||['glb','obj','images'].includes(kind)||kind==='png'&&!o.snapshot){
   say('读取网格');m=await mesh(k);if(o.layer)m=isolate(m,o.layer)
  }
  if(kind==='glb')return finish(glb(m),o.piece?(o.layer||'局部_'+k)+'.glb':'完整模型.glb')
  if(kind==='obj')return finish(obj(m),o.piece?(o.layer||'局部_'+k)+'.obj':'完整模型.obj')
  if(models){say('打包模型');await add(base+'.glb',glb(m));await add(base+'.obj',obj(m))}
  if(['stage','images','png','all'].includes(kind)){
   say('生成图片')
   const pic=o.snapshot||await view(m,angle,px,white).convertToBlob({type:'image/png'})
   const suffix=({current:'当前视角',front:'正视图',diagonal:'45度斜视',side:'侧视图',top:'俯视图'})[angle]+'_'+(white?'白底':'透明')+'_'+px+'.png'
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
