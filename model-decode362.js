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

async function decode362([meta,b64,codec35]){
 let bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),a=>a.charCodeAt(0)),raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(codec35==='delta35')raw=restore35(meta,new Uint8Array(raw)).buffer

 let nv=0,ni=0,off=0;for(let a of meta){nv+=a[1];ni+=a[2]}
 let arr=new Float32Array(9*nv),idx=new Uint32Array(ni),l=[1e5,1e5,1e5],h=l.map(x=>-x);nv=ni=0;
 for(let [name,n,m,lo,z] of meta){
 let xx=new Uint16Array(raw,off,3*n),nn=new Int8Array(raw,off+6*n,3*n),cc=new Uint8Array(raw,off+9*n,3*n);off+=12*n;
 for(let a=0;a<3;a++){l[a]=Math.min(l[a],lo[a]);h[a]=Math.max(h[a],lo[a]+z[a]);
 for(let j=0;j<n;j++){let q=9*(nv+j)+a,b=a*n+j;arr[q]=lo[a]+z[a]*xx[b]/65535;arr[q+3]=nn[b]/127;arr[q+6]=cc[b]/255}}
 let t=n>65535?4:2,read=new DataView(raw,off,m*t);for(let j=0;j<m;j++)idx[ni+j]=nv+(t==2?read.getUint16(j*2,true):read.getUint32(j*4,true));off+=t*m;ni+=m;nv+=n}
 if(off!==raw.byteLength)throw Error('size')

 return {meta,arr,idx,l,h,ni}
}

self.postMessage({ready:true})
self.onmessage=async({data:{id,packet}})=>{
 try{
  const result=await decode362(packet)
  self.postMessage({id,result},[result.arr.buffer,result.idx.buffer])
 }catch(error){self.postMessage({id,error:String(error)})}
}
