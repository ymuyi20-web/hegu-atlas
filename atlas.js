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

const D=[["rice-01", "水稻", "播种", "无芒稻种", "旋转看两片稃壳的接缝。外稃包住内稃边缘，短小的退化外稃位于基部。", "改为有纵棱的内外稃曲面，去掉原先悬在上方的直线。", "稻种有无芒受品种影响。"], ["rice-02", "水稻", "萌发", "胚端萌发", "找出种子同一端伸出的鞘和向下延伸的根。", "重建带壳种子、胚芽鞘和带分枝的种子根。", "根芽出现的先后受水氧环境影响。"], ["rice-03", "水稻", "出苗", "出土与不完全叶", "看土面上方的鞘口，第一片不完全叶从鞘内继续伸出。", "把分开的两束结构接回一条鞘叶生长路径。", "当前为破土后的一个瞬间。"], ["rice-04", "水稻", "秧苗", "主茎叶序", "沿主茎从基部向上追踪叶鞘与叶片的连接。", "保留幼苗轮廓，调整叶面明暗与根色。", "未给出精确叶龄。"], ["rice-05", "水稻", "分蘖", "分蘖基部", "先看整株，再切换分蘖基部。深绿为主茎，浅绿为一级蘖，橙色为二级蘖。", "裁取茎基部，移除遮挡叶鞘，保留出蘖方向。", "分色和截口仅用于教学，蘖数因环境而异。"], ["rice-06", "水稻", "拔节", "节间伸长", "从茎基部向上找节，比较相邻节之间的距离。", "调整叶片展开角和中脉明暗。", "拔节和幼穗分化可能重叠。"], ["rice-07", "水稻", "幼穗分化", "幼穗分化", "纵剖定位生长点，切到原基，看毫米级穗轴和枝梗突起。", "保留纵剖与独立的毫米级原基。", "不要把放大倍率当作真实长度。"], ["rice-08", "水稻", "孕穗", "旗叶鞘膨大", "看旗叶鞘外形，再看纵剖，穗尖仍被包裹。", "保留外观及纵剖，核对穗尖在鞘口以下。", "本例小穗上缘约在鞘口下方 6 毫米。"], ["rice-09", "水稻", "抽穗", "初始抽穗", "转到穗部，看已经露出的部分。与孕穗期比较鞘口的位置。", "保留鞘内外两种视图和未开放的小穗。", "抽穗与开花可以重叠。"], ["rice-10", "水稻", "扬花", "扬花", "在分枝之间找露出颖壳的花药，与尚未开放的小穗对照。", "调整整株穗枝姿态，保留花药局部。", "开花的先后并不一致。"], ["rice-11", "水稻", "乳熟", "乳熟", "选择籽粒剖面，观察乳白色内容物及挤出液。", "调整稻穗弯曲和小穗之间的色差。", "同一穗上的籽粒进程也有差异。"], ["rice-12", "水稻", "软蜡熟", "软蜡熟", "选择轻压对照。左粒为原状，右粒展示受压后的变形。", "调整胚乳形状及粒宽，加入轻压对照。", "未模拟实测压力与含水率。"], ["rice-13", "水稻", "硬蜡熟", "硬蜡熟", "比较剖面中已变硬的胚乳和早期乳状内容物。", "保留硬化组织，增加穗部弯垂和叶尖枯黄。", "外观相似时需要实测质地。"], ["rice-14", "水稻", "成熟", "成熟", "选择充实对照。左侧为饱满糙米，右侧为欠充实示意。", "剖面独立塑形，补去壳粒对照和穗部色差。", "欠充实并不等同于未成熟。"], ["wheat-01", "小麦", "播种", "腹沟与胚端", "斜看腹面内凹的纵沟，翻转至背面找基部胚区，远端有刷毛。", "用连续凹面重建腹沟，补刷毛和胚区。", "春性小麦示意，未标定具体品种。"], ["wheat-02", "小麦", "萌发", "种子根", "观察胚端向外伸展的多条种子根，区别鞘和根。", "沿用腹沟和刷毛造型，保留种子根。", "种子根数量不固定。"], ["wheat-03", "小麦", "出苗", "第一叶", "用土面线定位破土处，观察幼叶与鞘的关系。", "更新种子形态和叶片姿态。", "鞘出土和第一叶展开不是同时发生。"], ["wheat-04", "小麦", "三叶苗", "三叶苗", "在主茎上逐叶追踪，区别已展开叶和心叶。", "调整叶片弯曲、脉部明暗和根色。", "只展示代表性叶龄。"], ["wheat-05", "小麦", "分蘖", "分蘖节", "隐藏叶片后看侧蘖从哪一根茎上长出，再切到分蘖基部比对。", "深绿为主茎，浅绿为一级蘖，橙色为二级蘖。", "分色仅用于教学，叶片数和分蘖数需要分开记录。"], ["wheat-06", "小麦", "拔节", "拔节", "对比前一阶段，观察基部节位和被拉开的节间。", "保留茎节结构并调整侧蘖张角。", "未用第一节实测距离细分代码。"], ["wheat-07", "小麦", "孕穗", "孕穗", "先观察叶鞘，再查看包在鞘内的麦穗。", "保留幼穗和旗叶鞘细节。", "麦芒可能早于穗体露出。"], ["wheat-08", "小麦", "抽穗", "抽穗", "在穗轴两侧寻找交错排列的小穗，比较穗体与芒的位置。", "强化颖片间的明暗差异。", "计算抽穗比例时区分芒与穗体。"], ["wheat-09", "小麦", "扬花", "扬花", "沿穗中段找花药与花丝，观察同一穗内开花进度差异。", "保留穗中部外露的花药。", "花药脱落后单看外观易误判。"], ["wheat-10", "小麦", "水熟", "水熟", "看轻压后的水样液滴，再与乳熟对照。", "保留压前压后与纵剖两种视图。", "液滴为受压情景。"], ["wheat-11", "小麦", "乳熟", "乳熟", "挤出液由水样变为乳白，剖看内部胚乳。", "保留乳液对照并调整叶面色差。", "挤压应使用同一粒位样本。"], ["wheat-12", "小麦", "软蜡熟", "软蜡熟", "先看轻压后的形变，再对照纵剖，观察软面团状内容物。", "与成熟期分开塑造剖面，优先展示受压变化。", "形变程度仅作教学示意。"], ["wheat-13", "小麦", "硬蜡熟", "硬蜡熟", "轻压对照右侧可见保留的压痕，区别于更早的软质状态。", "保留指甲压痕，表现下位叶衰老。", "不能由渲染图推算硬度。"], ["wheat-14", "小麦", "成熟", "成熟", "对照硬蜡熟，观察坚硬的籽粒和变干的穗部。", "独立调整剖面及胚部，增强叶尖枯色。", "成熟与适宜收获时间并非同一概念。"], ["maize-01", "玉米", "播种", "黄粒马齿型玉米", "先看胚面下部的浅色区域，再看宽阔粒顶上的凹陷。较窄的基部原先与穗轴相连。", "保留马齿型籽粒的胚面和基部。", "本例为马齿型示意，其他类型的粒顶形状会有差异。"], ["maize-02", "玉米", "萌发", "萌发", "看初生根与胚芽鞘向不同方向生长。", "保留根鞘结构和种子着生位置。", "播深为示意。"], ["maize-03", "玉米", "VE 出苗", "VE 与 V1", "VE 只见胚芽鞘破土。切到 V1，找圆钝的第一叶和第一个可见叶领。", "移除 VE 提前出现的展开叶，另建 V1 样本。", "V1 单独列在此阶段的对照中。"], ["maize-04", "玉米", "V3 三叶", "V3 · 三个叶领", "沿茎由下向上数三个可见叶领，不计未露领的心叶。", "调整叶片展开方向，保留叶领局部。", "按叶领计数。"], ["maize-05", "玉米", "V6 六叶", "V6 · 六个叶领", "数叶领，观察节根的扩展。", "保留六个独立可见叶领，增加叶缘起伏。", "教学株保留低位叶。"], ["maize-06", "玉米", "V9 九叶", "V9 · 九个叶领", "转动叶领局部，排查被叶片遮挡的叶位。", "减少相邻叶片重复弧度。", "田间低位叶可能已经脱落。"], ["maize-07", "玉米", "V12 十二叶", "V12 · 十二个叶领", "对照叶领与心叶，观察迅速扩大的冠层。", "增加叶片横向扭转和中脉色差。", "营养阶段只选代表叶龄。"], ["maize-08", "玉米", "VT 抽雄", "VT · 抽雄", "查看顶端雄穗，判断最后一处分枝是否已露出。", "调整叶姿并保留雄穗分枝。", "抽雄和散粉需要分别观察。"], ["maize-09", "玉米", "R1 吐丝", "R1 · 吐丝", "切换果穗，找苞叶外露的花丝。", "保留花丝与苞叶相接的位置。", "花丝外露不代表已全部授粉。"], ["maize-10", "玉米", "R2 籽粒泡期", "R2 · 籽粒泡", "剥苞看小籽粒，再看剖面，顶部圆钝、内容物偏清。", "缩短、收圆泡状籽粒，缩小胚区，增加清液示意。", "挤出液用浅冷色增强可见性。"], ["maize-11", "玉米", "R3 乳熟", "R3 · 乳熟", "与 R2 比较，籽粒更充实，内容物呈乳白。", "单独制作更饱满剖面、胚区及乳白液滴。", "不要单凭外皮颜色判断。"], ["maize-12", "玉米", "R4 面团期", "R4 · 面团期", "剖开看稠厚的胚乳，与前期乳状和后期凹陷对照。", "保留面团状胚乳和完整果穗。", "质地需要实际取样复核。"], ["maize-13", "玉米", "R5 凹陷期", "R5 · 凹陷期", "找到冠部凹陷和剖面乳线，乳线向基部推进。", "保留凹陷和乳线，增加整株下位叶的干枯变化。", "仅代表马齿型样本。"], ["maize-14", "玉米", "R6 生理成熟", "R6 · 生理成熟", "看纵剖最下方、靠近穗轴的一端，黑层在基部。", "保留黑层位置，突出苞叶及叶尖衰老。", "生理成熟不等于可以立即机收。"]],assets={"maize-01": 1, "maize-02": 1, "maize-03-v1": 1, "maize-03": 1, "maize-04-blade": 1, "maize-04-collars": 1, "maize-04": 1, "maize-05-blade": 1, "maize-05-collars": 1, "maize-05": 1, "maize-06-blade": 1, "maize-06-collars": 1, "maize-06": 1, "maize-07-blade": 1, "maize-07-collars": 1, "maize-07": 1, "maize-08-blade": 1, "maize-08": 1, "maize-09-blade": 1, "maize-09-ear": 1, "maize-09": 1, "maize-10-blade": 1, "maize-10-ear": 1, "maize-10-section-drop": 1, "maize-10-section": 1, "maize-10": 1, "maize-11-blade": 1, "maize-11-ear": 1, "maize-11-section-drop": 1, "maize-11-section": 1, "maize-11": 1, "maize-12-blade": 1, "maize-12-ear": 1, "maize-12-section": 1, "maize-12": 1, "maize-13-blade": 1, "maize-13-ear": 1, "maize-13-section": 1, "maize-13": 1, "maize-14-blade": 1, "maize-14-ear": 1, "maize-14-section": 1, "maize-14": 1, "rice-01": 1, "rice-02": 1, "rice-03": 1, "rice-04": 1, "rice-05-blade": 1, "rice-05-tiller": 1, "rice-05": 1, "rice-06-blade": 1, "rice-06": 1, "rice-07-blade": 1, "rice-07-macro": 1, "rice-07-young": 1, "rice-07": 1, "rice-08-blade": 1, "rice-08-boot": 1, "rice-08-young": 1, "rice-08": 1, "rice-09-blade": 1, "rice-09-ear": 1, "rice-09-young": 1, "rice-09": 1, "rice-10-blade": 1, "rice-10-ear": 1, "rice-10": 1, "rice-11-blade": 1, "rice-11-ear": 1, "rice-11-section": 1, "rice-11": 1, "rice-12-blade": 1, "rice-12-ear": 1, "rice-12-press": 1, "rice-12-section": 1, "rice-12": 1, "rice-13-blade": 1, "rice-13-ear": 1, "rice-13-section": 1, "rice-13": 1, "rice-14-blade": 1, "rice-14-ear": 1, "rice-14-fill": 1, "rice-14-section": 1, "rice-14": 1, "v1-maize-04": 1, "v1-maize-07": 1, "v1-maize-09": 1, "v1-maize-14": 1, "v1-rice-05": 1, "v1-rice-06": 1, "v1-rice-08": 1, "v1-rice-09": 1, "v1-rice-14": 1, "v1-wheat-05": 1, "v1-wheat-08": 1, "v1-wheat-10": 1, "v1-wheat-14": 1, "wheat-01": 1, "wheat-02": 1, "wheat-03": 1, "wheat-04": 1, "wheat-05-blade": 1, "wheat-05-tiller": 1, "wheat-05": 1, "wheat-06-blade": 1, "wheat-06": 1, "wheat-07-blade": 1, "wheat-07-young": 1, "wheat-07": 1, "wheat-08-blade": 1, "wheat-08-ear": 1, "wheat-08": 1, "wheat-09-blade": 1, "wheat-09-ear": 1, "wheat-09": 1, "wheat-10-blade": 1, "wheat-10-ear": 1, "wheat-10-press": 1, "wheat-10-section": 1, "wheat-10": 1, "wheat-11-blade": 1, "wheat-11-ear": 1, "wheat-11-press": 1, "wheat-11-section": 1, "wheat-11": 1, "wheat-12-blade": 1, "wheat-12-ear": 1, "wheat-12-press": 1, "wheat-12-section": 1, "wheat-12": 1, "wheat-13-blade": 1, "wheat-13-ear": 1, "wheat-13-press": 1, "wheat-13-section": 1, "wheat-13": 1, "wheat-14-blade": 1, "wheat-14-ear": 1, "wheat-14-press": 1, "wheat-14-section": 1, "wheat-14": 1},el=id=>document.getElementById(id),v=el('v'),gl=v.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})||cpu(v);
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
vec3 c=color*color*(.46+.66*d+.10*n.y)+.047*shine+vec3(.012,.009,.003)*pow(1.-abs(n.z),2.);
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
let solo=false,paint=false,peel=false,noRoots=false;const blades=/leaf_blades|expanded_leaf|whorl_leaf|flag_leaf_blade/,roots=/root|radicle/;let savedCenter,savedSpan,organList,lockScale=0,curScale=0,active=4,key='',before=false,blind=false,ver=0,count=0,center,span,zoom=1,rx=0,ry=0,pan=[0,0],turn=false,ready='',model;
const names={'blade':'叶面细看','ear':'穗部','section':'籽粒纵剖','section-drop':'挤出液','boot':'旗叶鞘','young':'内部结构','macro':'幼穗原基','tiller':'分蘖基部','press':'轻压对照','fill':'充实对照','v1':'V1 一叶','collars':'数叶领'}
function partName(k){return names[k.slice(D[active][0].length+1)]||((active%14===0)?'种子':'整株')}
async function show(k,old=false){
 if(k.endsWith('-blade')!==key.endsWith('-blade'))lockScale=0;let keep=solo&&!blind&&k.split('-').length==2,colored=paint;let id=++ver;key=k;before=old;ready='';count=0;el('lenses').replaceChildren();el('poster').src='img/'+k+'.webp';el('poster').hidden=false;document.body.classList.add('flat');update();
 if(!gl||!window.DecompressionStream){el('error').textContent='静态浏览 · 三维模式需新版浏览器和硬件加速';return}
 el('error').textContent='正在加载三维模型…';
 try{
 let [meta,b64]=await fetch('models/'+(old?'v1-':'')+k+'.json?v=51').then(r=>r.json()),bytes=Uint8Array.from(atob(b64),a=>a.charCodeAt(0)),raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(ver!=id)return
 let nv=0,ni=0,off=0;for(let a of meta){nv+=a[1];ni+=a[2]}
 let arr=new Float32Array(9*nv),idx=new Uint32Array(ni),l=[1e5,1e5,1e5],h=l.map(x=>-x);nv=ni=0;
 for(let [name,n,m,lo,z] of meta){
 let xx=new Uint16Array(raw,off,3*n),nn=new Int8Array(raw,off+6*n,3*n),cc=new Uint8Array(raw,off+9*n,3*n);off+=12*n;
 for(let a=0;a<3;a++){l[a]=Math.min(l[a],lo[a]);h[a]=Math.max(h[a],lo[a]+z[a]);
 for(let j=0;j<n;j++){let q=9*(nv+j)+a,b=a*n+j;arr[q]=lo[a]+z[a]*xx[b]/65535;arr[q+3]=nn[b]/127;arr[q+6]=cc[b]/255}}
 let t=n>65535?4:2,read=new DataView(raw,off,m*t);for(let j=0;j<m;j++)idx[ni+j]=nv+(t==2?read.getUint16(j*2,true):read.getUint32(j*4,true));off+=t*m;ni+=m;nv+=n}
 if(off!==raw.byteLength)throw Error('size')
 gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);count=ni;
 center=h.map((x,a)=>(x+l[a])/2);span=h.map((x,a)=>x-l[a]);model=arr;savedCenter=center;savedSpan=span;organList=meta;document.body.classList.remove('flat');el('poster').hidden=true;el('error').textContent='';reset();if(keep&&meta.some(r=>r[0]=="root_nodal")){solo=true;paint=colored;focusRoots()}lenses();ready=(old?'v1-':'')+k
 }catch(e){if(id!=ver)return;el('error').textContent='载入未完成，建议使用新版 Chrome 打开';console.error(e)}
}
function focusRoots(){
 let rows=organList.filter(r=>roots.test(r[0])),lo=[0,1,2].map(i=>Math.min(...rows.map(r=>r[3][i]))),hi=lo.map((_,i)=>Math.max(...rows.map(r=>r[3][i]+r[4][i])))
 center=lo.map((x,i)=>(x+hi[i])/2);span=lo.map((x,i)=>hi[i]-x);noRoots=false;zoom=1;lockScale=0;pan=[0,0];ry=.09;rx=.18;draw()
}
function lenses(){
 let ls=[['根部',/root|radicle/],['分蘖节',/secondary_tiller|primary_tiller/],['穗部',/spike_rachis|panicle_rachis|spikelets|paired_glumes|compact_unopened_spikelets/],['雄穗',/tassel/],['雌穗',/closed_husks|ear_silk/],['胚区',/embryo/],['刷毛',/brush/],['黑层',/black_layer/]]
 let root=el('lenses');root.replaceChildren();root.style.display=blind?'none':'flex';
 root.style.flexWrap='wrap'
 function switcher(label,on,cb){let b=document.createElement('button');b.textContent=label;b.className=on?'on':'';b.onclick=()=>{cb();draw();lenses()};root.append(b)}
 if(!blind)el('tag').textContent=solo?(paint?'根系 · 教学分色':'根系 · 原色'):(before?'V4　':'V5　')+partName(key)
 if(key==='maize-01'){
 for(let [label,x,y] of [['胚面',0,0],['背面',Math.PI,.10],['侧面',1.54,.13],['粒顶',.16,1.27],['基部',.12,-1.23]]){
 switcher(label,false,()=>{turn=false;el('spin').textContent='旋转';lockScale=0;reset();rx=x;ry=y})
 }}
 let has=organList.some(r=>r[0]=='root_nodal')
 if(has){
 switcher(solo?'返回整株':'单看根系',solo,()=>{if(solo){reset();return}solo=true;focusRoots()})
 switcher(paint?'恢复原色':'根系分色',paint,()=>{paint=!paint;noRoots=false})
 if(solo){let note=document.createElement('div');note.style.cssText='font-size:13px;width:100%';note.textContent=(key.startsWith('rice')?'看冠根上的短侧根与继续分枝的长侧根。':key.startsWith('wheat')?'看种子根与茎基节根的起点差异。':'先找地下节根，再看抽雄后示例中的地上支撑根。')+'  根量与深度仅作形态示意。';root.append(note)}
 if(paint){let box=document.createElement('div');box.style.cssText='width:100%;font-size:13px;line-height:1.9';box.innerHTML='<b style="color:#995017">● 种子根</b>　<b style="color:#087462">● 节根</b>　<b style="color:#3561b3">● 侧根</b>'+(organList.some(r=>r[0]=='root_brace')?'　<b style="color:#a23c6b">● 支撑根</b>':'');root.append(box)}
 }
 if(!solo&&organList.some(r=>blades.test(r[0])))switcher(peel?'恢复叶片':'隐藏叶片',peel,()=>peel=!peel)
 if(!solo&&organList.some(r=>roots.test(r[0]))&&organList.some(r=>!roots.test(r[0])))switcher(noRoots?'恢复根系':'隐藏根系',noRoots,()=>{noRoots=!noRoots;if(noRoots)paint=false})
 if(key!=='maize-01')switcher('俯视',ry>1.5,()=>{ry=1.56;pan=[0,0];zoom=.92})
 for(let [title,pat] of ls){if(solo&&title!="根部")continue
 let rows=organList.filter(r=>pat.test(r[0]));if(!rows.length)continue
 let btn=document.createElement('button');btn.textContent='定位'+title;btn.onclick=()=>{
 let l=[0,1,2].map(i=>Math.min(...rows.map(r=>r[3][i]))),h=l.map((a,i)=>Math.max(...rows.map(r=>r[3][i]+r[4][i])))
 center=l.map((a,i)=>(a+h[i])/2);span=l.map((a,i)=>(h[i]-a)*1.23)
 if(title=='分蘖节'){center=[0,.023,0];span=[.105,.096,.09]}
 if(title=='雌穗'){rx=-.61;ry=.12}if(title=='分蘖节'){peel=true;rx=.72;ry=.22}if(title=='根部'){noRoots=false;ry=.08}
 zoom=1;pan=[0,0];lockScale=0;draw();lenses()};root.append(btn)}
 let btn=document.createElement('button');btn.textContent=lockScale?'解除同尺度':'锁定比例';btn.className=lockScale?'on':'';btn.onclick=()=>{lockScale=lockScale?0:curScale;zoom=1;draw();lenses()};root.append(btn)
}
function reset(){solo=paint=peel=noRoots=false;center=savedCenter;span=savedSpan;zoom=1;pan=[0,0];rx=key==='maize-01'?.30:key.endsWith('tiller')?.72:key.includes('section')||key.endsWith('press')?0:.16;ry=key==='maize-01'?.33:key=='wheat-01'?1.03:key=='rice-01'?.53:.03;draw()}
function draw(exportSize){
 if(!count||!span||!v.clientWidth)return
 let w=v.clientWidth,h=v.clientHeight,dpr=gl.soft?Math.min(1.65,1350/Math.max(w,h)):Math.min(2.3,Math.max(1.5,devicePixelRatio));if(typeof exportSize==="number")dpr=exportSize/Math.max(w,h);if(v.width!=Math.round(w*dpr)||v.height!=Math.round(h*dpr)){v.width=Math.round(w*dpr);v.height=Math.round(h*dpr)}
 gl.viewport(0,0,v.width,v.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),ax=[a,0,-b],ay=[-b*d,c,-a*d],az=[b*c,d,a*c];
 for(let [n,u] of Object.entries({ax,ay,az,center}))gl.uniform3fv(loc(n),u)
 let scale=(lockScale||Math.min(w*.86/Math.max(span[0],span[2]*.9),h*.79/Math.max(span[1],span[2]*.85)))*zoom;curScale=scale
 gl.uniform1f(loc('cap'),solo?(key.startsWith('maize')?.095:.026):100);
 gl.uniform1f(loc('bladeWidth'),key.endsWith('-blade')?savedSpan[0]:-1)
 gl.uniform4f(loc('fit'),2*scale/w,2*scale/h,2*pan[0]/w,-2*pan[1]/h);gl.uniform1f(loc('depth'),1/(2*Math.hypot(...savedSpan)));gl.uniform3f(loc('tint'),-1,0,0);if(!peel&&!noRoots&&!paint&&!solo)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);else{let offset=0;for(let [name,n,m] of organList){let hue=paint&&solo&&!roots.test(name)?[.42,.42,.35]:paint&&roots.test(name)?(name==='root_seminal'?[.93,.48,.09]:name==='root_nodal'?[.035,.63,.5]:name==='root_brace'?[.93,.21,.52]:name.includes('lateral')||name.includes('second_order')?[.28,.51,.88]:[.49,.39,.28]):[-1,0,0];gl.uniform3fv(loc('tint'),hue);if(!(solo&&!roots.test(name)&&!/main_culm|primary_tiller|secondary_tiller|elongating_main_stalk|compressed_true_stem/.test(name)||peel&&blades.test(name)||noRoots&&roots.test(name)))gl.drawElements(gl.TRIANGLES,m,gl.UNSIGNED_INT,offset*4);offset+=m}}
 if(gl.soft)gl.finish();
 let size=78/scale,mag=10**Math.floor(Math.log10(size)),r=[5,2,1].find(x=>x*mag<=size)*mag;
 el('rule').style.width=r*scale+'px';el('rule').textContent=r>=1?r+' m':r>=.01?+(r*100).toFixed(3)+' cm':+(r*1000).toFixed(3)+' mm'
 let soil=el('soil'),y=h/2+pan[1]+center[1]*scale;soil.hidden=key!=D[active][0]||Math.abs(ry)>.18||y<21||y>h-27;soil.style.top=y+'px'
}
function buttons(id,ls,index,cb){el(id).replaceChildren(...ls.map((s,j)=>{let b=document.createElement('button');b.textContent=s;b.className=index==j?'on':'';b.onclick=()=>cb(j);return b}))}
function choose(i){if(Math.floor(active/14)!=Math.floor(i/14)||blind)lockScale=0;active=i;let k=D[i][0];show(!blind&&key.endsWith('-blade')&&assets[k+'-blade']?k+'-blade':k)}
function update(){
 let [k,c,s,f,q,r,n]=D[active],g=Math.floor(active/14),j=active%14;
 if(!blind&&location.hash!=='#'+k)history.replaceState(null,'','#'+k);
 buttons('crop',['水稻','小麦','玉米'],g,t=>{blind=false;solo=false;key='';choose(14*t+[4,5,8][t])})
 let ks=[k,...Object.keys(assets).filter(t=>t.startsWith(k+'-'))];
 buttons('parts',ks.map(partName),ks.indexOf(key),u=>show(ks[u]));el('parts').style.display=blind?'none':'flex'
 buttons('timeline',D.slice(14*g,14*g+14).map((a,i)=>a[2].replace(/^[A-Z]\d* /,'')),j,i=>choose(14*g+i))
 let time=el('timeline')
 ;[...time.children].forEach((b,i)=>{let item=D[g*14+i],img=new Image();img.src='img/'+item[0]+'.webp';img.alt='';b.prepend(img);b.title=item[2]})
 if(!blind){let a=time.children[j];time.scrollLeft=a.offsetLeft-time.children[0].offsetLeft-(time.clientWidth-a.offsetWidth)/2}
 el('lenses').style.display=blind?'none':'flex';el('timeline').style.display=blind?'none':'grid';el('info').hidden=blind
 el('test').textContent=blind?'揭晓答案':'随机辨期';el('test').className=blind?'on':''
 el('corner').textContent=blind?'? / 14':String(j+1).padStart(2,'0')+' / 14';el('counter').textContent=blind?'观察后揭晓':c+' · '+s
 el('latin').textContent=['Oryza sativa','Triticum aestivum','Zea mays'][g];el('title').textContent=blind?'这是哪个时期？':c+' · '+s
 el('tag').textContent=blind?'盲看练习':(before?'V4　':'V5　')+partName(key)
 if(key.endsWith('-blade')){f='叶片中段 · '+(g==2?'中层展开叶':'主茎最上部建模叶');q='拖动查看中脉隆起、侧脉和叶边起伏。截面上下两端是取样切口。';r='从整株网格截取并转正，保留原始尺寸与弧度，近看时叠加示意性表面细纹。';n='叶脉疏密与颜色为示意，不能据此判定品种、营养状态或生育期。'}
 el('focus').textContent=f;el('cue').textContent=q;el('revision').textContent=r;el('note').textContent=n
 el('previous').hidden=!assets['v1-'+key];el('previous').textContent=before?'返回 V5':'查看 V4 对照';el('previous').className=before?'on':''
 el('back').disabled=blind||!j;el('next').disabled=blind||j==13
}
el('previous').onclick=()=>show(key,!before);el('back').onclick=()=>choose(active-1);el('next').onclick=()=>choose(active+1);
el('test').onclick=()=>{blind=!blind;if(blind)choose(Math.floor(active/14)*14+(active+1+Math.floor(Math.random()*13))%14);else {update();if(ready)lenses()}}
function scaleBy(a){zoom=Math.max(.25,Math.min(80,zoom*a));draw()}
el('plus').onclick=()=>scaleBy(1.38);el('minus').onclick=()=>scaleBy(.72);el('reset').onclick=()=>{lockScale=0;reset();lenses()}
function spin(){if(turn){rx+=gl.soft?.026:.009;draw();requestAnimationFrame(spin)}}
el('spin').onclick=()=>{turn=!turn;el('spin').textContent=turn?'暂停':'旋转';if(turn)spin()}
let pts=new Map();v.oncontextmenu=e=>e.preventDefault()
v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])}
v.onlostpointercapture=v.onpointerup=v.onpointercancel=e=>pts.delete(e.pointerId)
v.onpointermove=e=>{if(!pts.has(e.pointerId))return;let a=pts.get(e.pointerId),b=[e.clientX,e.clientY],x=b[0]-a[0],y=b[1]-a[1];pts.set(e.pointerId,b)
 if(pts.size>1){let p=[...pts.values()].find(v=>v!==b);scaleBy(Math.hypot(b[0]-p[0],b[1]-p[1])/Math.max(1,Math.hypot(a[0]-p[0],a[1]-p[1])));pan[0]+=x*.5;pan[1]+=y*.5}
 else if(e.buttons==2||e.shiftKey){pan[0]+=x;pan[1]+=y}else{rx-=x*.01;ry=Math.max(-1.55,Math.min(1.55,ry+y*.01))}draw()}
v.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.001))};onresize=draw;onkeydown=e=>{if(document.querySelector('dialog').open)return;if(e.key=='ArrowLeft')el('back').click();if(e.key=='ArrowRight')el('next').click()}
el('help').onclick=()=>document.querySelector('dialog').showModal()
el('full').onclick=()=>{document.querySelector('.scene').classList.toggle('large');draw()}
addEventListener('keydown',e=>{if(e.key=='Escape'&&document.querySelector('.large'))el('full').click()})
new ResizeObserver(()=>draw()).observe(v)
function jump(){let i=D.findIndex(a=>a[0]===location.hash.slice(1));blind=solo=false;key='';choose(i<0?4:i)}
window.addEventListener('hashchange',jump);jump()
