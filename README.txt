禾谷图鉴 V26.0　木易的田间工具箱 出品
V26.0 参考田间照片调整高粱株型与穗部。新增七叶株型、茎基支撑根局部和弯垂穗型。参考照片未随网站发布。
V25.0 细化高粱中脉、节位、须根、穗枝和开花表现。按叶位、根序和穗枝分别设置可复现的随机序列。仍为各期独立示意。
V24.0 新增高粱 14 期、8 个局部视图、2 个成熟株型对照。微风为视觉预览，几何尺寸以静态模型为准。
V23.0 调整马铃薯芽、芽眼与匍匐茎，辣椒分叉、果梗与转色，棉花果枝与吐絮形态。修订六种作物的胚根。
V22.0 修正种子根、侧根和茎基连接，补充水稻晚抽分蘖的穗部。玉米以可见叶领判定叶龄。
V21.0 花生采用半蔓生示意，调整侧枝、复叶与荚果分布。芹菜强化叶柄抱合和色泽渐变，莴笋逐期增粗肉质茎，甘薯调整蔓位和块根，甘蓝调整外叶及结球层次。尺寸为建模参考，各生育期为独立示意。历史叶片匹配记录保留旧版参考坐标。
V20.0 重点调整花生小叶轮廓、荚壳及荚果朝向，甘薯节根着生、叶基和块根膨大，芹菜叶柄内槽、纵棱和叶缘裂刻。同步调整其他作物的叶色与叶姿。仅代表典型单株，器官数量和尺寸未经品种实测标定。各时期独立建模。
V19.0 合入小麦出苗修订，重做油菜盛花至成熟期角果、果梗与主花序，调整花生株型及果针、甘薯块根、马铃薯匍匐茎和块茎、棉花棉铃与吐絮。油菜成熟整株采用410个角果，属于单株示意，不能用于推算产量。
V18.0 更新整株叶基、叶柄和复叶连接，按叶位与相邻时期匹配结果调整心叶、展开角度及下部老叶。轻量预览保留叶片两端。各期为独立的代表性模型，跨期编号是几何估计，不等同田间追踪。历史对照和本次未涉及的特写保留原版。
Blender 场景属性 leaf_tracking 按叶片记录估计编号、首次匹配时期、网格名、分块序号、嫩叶姿态权重、目标基点（网页坐标毫米）、基部调整量（毫米）。种子等无对应叶片的文件不含此属性。
支持根系剖面、同尺度相邻期对照、逐期核查和视频导出。模型几何数据仅供教学示意。H.264 可用时优先输出 MP4，否则尝试 WebM。浏览器需支持 WebCodecs。线上请使用 HTTPS，本机用新版 Chrome 或 Edge。
棉花、马铃薯、番茄、黄瓜、辣椒第 8 至 14 期的末端细根已调整，保持与细根分枝的连接。核查表为结构与尺寸的计算结果，未按实际品种标定。
个人学习、教学科研免费，商用或再分发前请联系作者确认。
请将解压后的文件及 img、models、blends、thumb、lite 文件夹一起放在网站根目录。
生育期组合可按统一模型尺度对齐土面。此处模型坐标以米计，非田间实测结果，早期种子可能很小。独立缩放适合观察各期特征。自定义顺序模式点击已选标签可将该时期向前移一位。土面线可关闭。
种植场景输出透明 PNG 和共享网格的 GLB，支持 1 至 100 株。默认间距仅用于绘图。试验小区按多行矩形排布，不提供田间试验设计或产量预测。
轻量预览仅用于在线部分大模型。顶部“免费下载”获取高清原模型。当前视角导出和透明 PNG 快捷键使用当前显示精度。分组、组合、预设与场景均调用完整精度网格。

16 种作物，每种 14 个代表性观察节点，共 224 个整株模型、409 个局部视图及 3 个株型对照，另有 13 个历史对照数据。
第一辑　水稻、小麦、玉米
第二辑　油菜、大豆、花生
第三辑　棉花、马铃薯、甘薯
第四辑　黄瓜、番茄、辣椒
第五辑　芹菜、莴笋、甘蓝
解压后在本目录执行 python -m http.server 8000，浏览器打开 http://localhost:8000/ 。也可将目录内容直接部署到静态网站根目录。免费下载按生育期或批次导出。单独提供的离线 HTML 支持 GLB、OBJ、PNG、PDF 下载。Blender 源文件收录于完整版 blends 文件夹。
模型为形态教学示意，未按具体品种和田间实测值标定。局部视图单独缩放，图片为模型渲染。图鉴编号仅表示展示顺序。

第二批分期与形态参考
油菜 Kansas State University
https://bookstore.ksre.ksu.edu/pubs/canola-growth-and-development_MF3236.pdf
大豆 South Dakota State University 和 University of Georgia
https://extension.sdstate.edu/soybean-physiology-reproductive-stages
https://site.extension.uga.edu/plowpoints/files/2023/03/2023-Soybean-Production-Guide.pdf
花生 NC State University
https://peanut.ces.ncsu.edu/wp-content/uploads/2022/08/Growth-Stages.pdf


V7.0 更新说明
新建 42 个整株和 79 个局部模型。甘薯采用扦插苗，马铃薯采用种薯。14 个节点用于教学观察，田间各过程会重叠，未作为固定的分期标准。油菜第 6 至 14 节点更新整株，并增加 7 个茎叶与分枝视图。模型网格按器官分组，颜色为顶点色，建议用 Blender 4.3 或更新版本打开。
半透明土层为浏览器中的地表位置参照，在倾斜角度较大时隐藏，不随三维模型导出。实拍对照仅在本地临时显示选中的照片。页面内的标准图和观察卡由模型渲染生成，不含田间实拍。
本地预览 HTML 不含导出文件。完整网站包包含所有 Blender 文件，其余格式在网页中按需生成。批量导出建议使用电脑。

本次建模与分期参考
油菜　Canola growth stages，含不同开花程度的实拍对照
https://resources.bayer.com.au/resources/uploads/Canola/file10681.pdf
油菜　Canola Council of Canada
https://www.canolacouncil.org/canola-encyclopedia/growth-stages/
棉花　University of California, Davis
https://labs.plb.ucdavis.edu/rost/cotton/reproduction/flower.html
马铃薯　North Dakota State University
https://www.ag.ndsu.edu/potatoextension/6.ThorntonCropsExpoFeb20.pdf
甘薯　Mississippi State University Extension
https://www.extension.msstate.edu/publications/sweetpotato-storage-root-initiation

V8.0 更新说明
本辑新增 42 个整株、71 个局部视图。选用吊蔓长瓜型、无限生长型番茄、下垂长椒型作教学示意。各作物的观察节点不是统一生育期标准，种植方式和品种会影响株型及结果顺序。未使用基地实拍照片标定，吊绳及部分侧枝、花果已简化。实拍对照由使用者临时在本地选择照片。
棉花调整果枝和棉絮，甘薯调整块根与藤蔓，大豆调整冠层与荚果。离线 HTML 供交互观察。完整网站版提供下载，批量导出时建议电脑操作。
第四批形态与栽培类型参考
黄瓜 Purdue University https://hort.purdue.edu/plant-id-pal/Vegetables/cucumber.html
番茄 Purdue University https://www.purdue.edu/hla/sites/cea/wp-content/uploads/sites/15/2024/05/Greenhouse-Tomato-Production.pdf
辣椒 Purdue University https://hort.purdue.edu/plant-id-pal/Vegetables/pepper.html

V9.0 更新说明
第五辑加入 42 个整株模型及 91 个局部视图。食用叶柄的芹菜、茎用莴苣和结球甘蓝均展示到商品采收期。14 个节点用于观察，未涵盖抽薹、开花和留种。模型展示典型结构，非特定品种的精密测量。芹菜单叶与叶柄、莴笋去叶看茎和甘蓝叶球剖切可在局部视图中选择。剖切仅表示内叶层次，不能用于估算叶片数、叶球密度或产量。
棉花果枝、铃壳和棉絮进行了调整，黄瓜调整了叶面、瓜条位置与主蔓姿态，甘薯调整了蔓叶覆盖、块根曲线与表面细节。完整网站保留所有分辑的下载入口。图片为模型渲染，照片对照需用户自行选取本地图像。网页版导出的 3D 模型为当前生育期整株，局部视图可保存为 PNG。
第五批与本次修订的形态参考
芹菜　University of Florida
https://gardeningsolutions.ifas.ufl.edu/mastergardener/resources/plantid/vegetables/celery/
莴笋　University of California, Davis
https://plantbreeding.ucdavis.edu/celtuce
结球甘蓝　Cornell University
https://ecommons.cornell.edu/server/api/core/bitstreams/63b76faa-da7e-469d-b4fb-f58f1f6bd983/content
棉花　Purdue University
https://caps.ceris.purdue.edu/wp-content/uploads/2025/07/cotton-reference-2012-maps-fixed.pdf
黄瓜　University of Alaska Fairbanks
https://www.uaf.edu/ces/publications/database/gardening/growing-cucumbers-greenhouses.php
甘薯　Mississippi State University
https://www.extension.msstate.edu/publications/sweetpotato-storage-root-initiation

V10.0 形态与光影修订
保留原有五辑，调整 15 种作物的株型、表面或器官细节。棉花突出开裂的铃壳、分瓣棉絮和表面细丝。叶片和果实加入局部遮蔽与材质差异。历史对照数据原样保留。
邻期对照使用各期的整模渲染图。默认按世界坐标统一比例，视角可以不同。切换到分别放大便于查看局部特征，点击图片进入对应模型。模型尺寸为模型坐标系的外接范围，隐藏的根、叶仍计入。局部视图可能截取部分器官，无法直接作为农艺测量值。
温室长黄瓜尺寸参考　Auburn University / Alabama Cooperative Extension
https://www.aces.edu/wp-content/uploads/2022/09/ANR-2926_GreenhouseCucumberProduction_091422L-G.pdf
芹菜株高参考　Utah State University
https://extension.usu.edu/permaculture/files/VegetablesFruitsHerbsBook.pdf

V11.0 十种作物细节修订
本次针对棉花、花生、甘薯、马铃薯、油菜、大豆、莴笋、芹菜、黄瓜和辣椒。变更 118 个整株、247 个局部视图及对应预览图。原有 15 种作物共 210 期，保留原有编号与下载方式。教学模型中的微小结构做了适度夸张，不能据此测定茸毛密度、果刺长度、芽眼数量和实际产量。
选择作物，再点生育历中下列序号的阶段，点“细看”按钮打开定向特写。按“复位”返回局部全景，按“整株”回到植株。各期序号只表示图鉴内的顺序。
棉花 11 青铃瓣缝    花生 12 荚壳网纹    甘薯 11 块根膨大与须根    马铃薯 12 芽眼与匍匐茎
油菜 10 花瓣曲面与脉纹    大豆 11 豆荚缝线与茸毛    莴笋 14 茎表叶痕
芹菜 14 叶柄沟槽与纵棱    黄瓜 12 瓜刺与瘤基    辣椒 14 果肩和萼片

V12.0 四种作物结构修订
花生采用直立丛生型示意，调整复叶、小叶、基部分枝、花、果针入土与地下果簇。花生第 8 至 14 期选择“看果针与土面”可回看各期结构。收获期保留部分叶片。独立的花生对照版内置本次有调整的上一版模型，完整站点保留原有的历史对照入口。
棉花增加基部营养枝，调整果枝和棉絮。甘薯调整块根起点、膨大程度、根尾、蔓和节根。马铃薯调整匍匐茎走向、块茎分布和枝叶。尺寸和数量为教学示意，未针对具体品种进行田间标定。
花生株型和发育过程参考
University of Georgia · Peanut Scout Handbook
https://peanuts.caes.uga.edu/content/dam/caes-subsite/peanuts/docs/peanut-scout-handbook.pdf
University of Wisconsin · Peanut
https://corn.agronomy.wisc.edu/Crops/Peanut.aspx

V13.0  模型库
首页可按作物名、学名和分类查找。点图片预览，点卡片上的下载可直接指定生育期。网页保留本期资源、14 期和同辑 3 种作物批量下载，生成过程在浏览器本地进行。
原有阶段链接仍有效，例如 #peanut-12。直接打开首页显示 16 种作物，进入预览后按需加载三维网格。选择播放可逐期观察，非连续生长模拟。更多观察工具包含测量、实拍对照和随机辨期等。
本版沿用 V12.0 的三维数据和渲染图，仅调整界面、播放和下载。未包含田间实拍图。

V14.0  搜索与局部下载
采用木易的田间工具箱公众号标识。支持作物别名、生育期和组合搜索。每种作物显示一个匹配阶段。
局部链接可直接打开，例如 #peanut-12-opened。局部网格可单独导出 GLB 或 OBJ。Blender 和资源包内的模型仍为本期完整模型。
保留 V13.0 全部三维数据和渲染图。PNG 和模型无水印。网站请使用 HTTP 服务打开 index.html。


第十六种　高粱　Sorghum bicolor
参考 Kansas State University, How a Sorghum Plant Develops https://bookstore.ksre.ksu.edu/pubs/how-a-sorghum-plant-develops_S3.pdf
