# 九州神魔录 · 六派争锋

双击 [九州神魔录.html](九州神魔录.html) 即可在启用 WebGL 的桌面浏览器离线游玩。推荐使用新版 Chrome 或 Edge，横屏操作。首次打开选「地图模式」，再选「青崖渡」「武林」「出征」。建议在行军前建讲武堂，招募铁盾刀客。

## 操作

- 标题页或对局中的「☰ → 行军手札」可打开「英雄图鉴」。点击肖像或按 ← / → 切换六派英雄。拖动旋转模型，滚轮缩放，双击复位。可切换面容、半身、全身和原画三视图。按 Esc 返回原界面，浏览图鉴不会改变战局。

- 在战略地图左上角点「英雄特写」查看骑手的面容和服饰，按住右键拖动环绕，滚轮调整远近。按 H 隐藏界面，按 F 返回战略视角。

- 在标题页选择「城景巡游」可查看六派建成后的城景。点击顶部派系切换城池，点击建筑拉近镜头，点「全景」回到河谷上空。巡游不会覆盖地图存档。
- 对局中点击「城池」进入己方城池，鼠标移到可操作的建筑上，建筑亮起并显示名称，移开后隐藏。点击建筑可建设、招募和调遣驻军。占有多座城时，用城名两旁的箭头切换。建设进度由同一方的城池共享，驻军分城管理。
- 开新局时镜头从英雄身后升至战略视角，可用鼠标随时接管。按 F 或点「随行视角」跟随英雄，再按 F 回到战略视角。空格回到英雄附近并重置镜头。
- 按住鼠标右键拖动可以环绕和调整俯仰，也可以按住 Shift 并拖动左键。滚轮拉近或拉远，左键拖动或 WASD 平移镜头，Q / E 转动，↑ / ↓ 调整俯仰。按 H 隐藏或显示界面，Esc 也可恢复界面。
- 单击草地、道路、物品、城市或敌军预览路线，再点同一目标就会出发。改点别处可更换目标，单击右键或按 Esc 取消。低视角会收起悬浮标记。切到「全图」可以直接定位各派。
- 城外物品没有发光标记。直接点宝箱、木材或矿石模型选定拾取目标，再点一次确认。途经物品、在同一个位置用完步数都不会领取。停在物品旁时也可以点两次原地拾取，不额外扣步。
- 「全图」查看各派位置，「战报」查看城池归属。日终让五派依次行动。音符按钮可开关合成音律。
- 手动布阵时先选队伍再选本方两列内的格子。战斗时青格可走，红格可攻击。悬停看预计伤亡，点人数标记或行动栏头像也可选择目标。每场可施放一次英雄神通。
- 有任意城就不会出局。失去最后一城且有英雄，从次日开始有七天夺城，夺回任意城归零。无城无英雄立即覆灭。其余五派出局即胜。

## 存档与运行

浏览器本地存储保留一个自动存档，新开局会覆盖。行军、整军或各派行动结束后再关页面。离线文件与本机网址的存档相互独立，建议固定使用同一个入口。更换浏览器、清理站点数据或移动离线文件可能影响读档。

源文件入口是 index.html。依赖、美术与字体已在 assets 目录，运行成品无需安装 Node.js。开发时可使用 Node.js 22 运行下列命令。

- `npm test` 验证城池规则，模拟 12 张地图各 6 种起始派系。模拟期间由电脑代替玩家，继续计算到只剩一派。
- `npm run build` 把脚本、字体、立绘和许可打包到九州神魔录.html。
- `npm start` 仅在本机的 http://127.0.0.1:4178/ 提供打包版。

## 英雄面部设定

六位英雄的二维三视图由 ImageGen 生成。每张图从左到右依次是正面、斜侧面和侧面。

- [玄照与云虚子](assets/portraits/temple.png)
- [陆惊鸿与绯月](assets/portraits/moon.png)
- [苍岚与殷冥](assets/portraits/spirit.png)

这些原图也用于骑乘英雄头模的贴图。视图尺寸和像素定位记录在 hero-detail.js 的 faceStudy 中，改变原图构图时需同步调整。运行 node pack.cjs 即可重新内嵌全部贴图并打包离线版。

## 城内景观

[武林全景](preview/river-town.jpg) · [悬停讲武堂](preview/city-hover.jpg) · [沿河街市](preview/river-street.jpg) · [河灯夜景](preview/night-river.jpg)

六派城池共用一条沿山势展开的水街，各有地标、屋瓦和植被。可按住右键环视，滚轮拉近到桥头和市集。点「夜景」亮灯，按 H 隐藏或恢复界面。

## 战略地图 3D 版

[陆惊鸿](preview/hero-wulin.jpg) · [绯月](preview/hero-fox.jpg) · [英雄骑乘](preview/ride.jpg) · [实机镜头环绕短片](preview/orbit.mp4) · [英雄视角](preview/hero-3d.jpg) · [战略视角](preview/terrain-3d.jpg)

战略图采用透视投影，山体、地表、树干、城楼、人物与披风均由三维网格构成，带透明纹理的枝叶固定在树枝上。河水使用倒影和动态法线。WebGL 2 且支持浮点颜色缓冲时开启基于深度的接触阴影。桌面浏览器建议打开硬件加速。

英雄骑马行军，可以穿过草地抄近路，过河仍需走桥。预览时显示所需步数。WASD 只移动镜头。马蹄按照路程交替落地。战场采用十二列十行方格，双方在各自最靠外的两列布阵。每场有两处山石，地面近战可走 5 格，地面远程可走 3 格。飞行兵种可走 7 格，能飞越山石或队伍，落点必须为空。下方的头像按本轮行动顺序排列。按住右键环绕和俯仰，左键拖动平移，滚轮缩放，F 切换临阵视角，空格回看全阵。

[战场全景](preview/field-demo.jpg) · [兽族近景](preview/dragon-detail.jpg) · [兽族对妖族](preview/field-demon.jpg) · [应龙模型](preview/dragon-book.jpg)

从标题页进「六派兵谱」，选择任意派系后点「本派试阵」，即可用五队满编阵容和电脑对战。试阵不读取或改写地图进度。本机服务也可直接打开 [武林对兽族](http://127.0.0.1:4178/#battle)。

从「六派兵谱」点「查看 3D」可拖动旋转模型，指向脸部或脚下用滚轮放大细节，双击复位，也可以切换上一个与下一个兵种。

## 第一版范围

单人独立地图模式，六派各一名英雄。地形、楼阁、战棋和棋子通过 Three.js 实时绘制。各地图使用同一套道路生成系统和不同参数。人形兵种共用关节结构并按派系、兵阶配置服饰与装备。兽族和妖族使用四足、八足、飞禽、盘龙、蛇身等造型。首版采用公开地图，道路和草地均可通行，战役、完整战争迷雾、逐兵种专属动作和配音未制作。模拟测试不代表真人平衡性或游玩时长。

## 资产

地表、山岩和河岸采用 Poly Haven 的 [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock)、[Rock Face 03](https://polyhaven.com/a/rock_face_03)、[Coast Sand Rocks 02](https://polyhaven.com/a/coast_sand_rocks_02) 的 1K 材质，按 [CC0](https://polyhaven.com/license) 提供。textures.cjs 将本地 JPG 打包为 assets/surfaces.js，游戏运行时不访问素材站。

Three.js 和马善政字体许可分别在 assets/three.LICENSE 与 assets/font.LICENSE。以下是使用内置 imagegen 生成的插图及完整提示词。立绘图集由 CSS 分区显示。

### assets/mountains.png

Ultra-wide 3:1 horizontal Chinese fantasy landscape handscroll, cover illustration for an original strategy game. On the RIGHT two-thirds, a tiny vermilion-cloaked traveler on a pine cliff looks over a winding pale river, ancient bridges and a towering jade mountain citadel with golden curved roofs and waterfalls above clouds. A vermilion sun and three ink cranes. Layered mineral malachite, deep blue-green ink, restrained fine gold lines, warm ivory silk. Lyrical Song landscape with striking scale and intricate brushwork. The LEFT third is pale empty mist for a future title. Full bleed. No lettering, stamps, borders or interface.

### assets/heroes.png

Create an immaculate high budget Chinese fantasy strategy game asset: a precisely aligned character portrait sprite sheet of SIX original adult Chinese demigod heroes with beautiful faces. Wide landscape 3:2 aspect ratio total, edge to edge exactly THREE equal columns by TWO equal rows of SQUARE individual portraits, no gutters, no borders, no text or symbols. Each square a separate dramatic painterly lifelike AAA digital splash illustration with shoulders and head, face CENTERED within its square, well lit, fills 55% of square height, gorgeous hair blowing and detailed brocade, subtle misty backgrounds. Unique memorable silhouettes and expression. TOP LEFT: handsome serene young male shaven Buddhist monk saffron gold kasaya and huge amber prayer beads, luminous golden halo. TOP CENTER: regal mature Taoist master long white hair tied with jade lotus topknot, white beard, cyan and pure white silk robes amidst misty turquoise peaks. TOP RIGHT: handsome fierce young Chinese wuxia male hero long messy black hair high ponytail, flying scarlet red headband red scarf and black leather robes, autumn orange leaves. BOTTOM LEFT: elegant bewitching adult fox queen with white fox ears, flowing pure white hair, amethyst jewelry and violet silk, purple spirit flame. BOTTOM CENTER: powerful male forest guardian with bronze golden antlers crown, wild dark brown hair, beard, emerald jade beast scale armor in green and gold light. BOTTOM RIGHT: underworld judge king, dignified adult man with pale skin, red eyes, long black hair, ornate tall black imperial crown with red gems, brooding indigo blue ghost fire. Exquisite facial detail, expressive critical highlights and rim lighting, painterly realism. Strict uniform contact sheet 3 across, 2 down, no margin.

## 英雄服饰建模

六派英雄的肩甲与披肩保存在 [Blender 源文件](tools/hero_armor.blend) 中。每个物件以右肩关节为原点，左肩在游戏中镜像生成。为保留阵营配色，编辑网格时请保留物件名与八个材质槽的顺序。

在项目根目录运行以下命令，将编辑后的模型导出为 `assets/shoulders.js` 并更新离线版。这里的 `blender` 指本机 Blender 5.3 可执行文件。

```sh
blender -b tools/hero_armor.blend --python-exit-code 1 -P tools/hero_armor.py -- export
node pack.cjs
```

脚本的 `-- export` 参数仅导出模型。省略该参数会从程序重新生成并覆盖 Blender 源文件。

## 陆惊鸿的 Tripo 试作

进入「英雄图鉴」并选中陆惊鸿，点击「Tripo 试作」查看站姿，点击「骑乘」查看奔马。可暂停、旋转、缩放，或点击「立体模型」对照原版。网址末尾加上 `#tripo` 可直达站姿，`#ride` 可直达骑乘预览。点击「坐骑」或通过 `#steed` 进入跟随马头的近景。

战略地图上的陆惊鸿自动使用同一份模型。Blender 脚本生成骨骼、蒙皮和 `Saddle` 坐姿形态键，游戏按马匹步幅驱动躯干、头部与手臂，并实时连接手掌和马衔。坐姿下的衣摆和靴子由形态键定位。模型加载期间沿用原骑手，其他英雄保留原有外观。

[四面参考图](assets/lu/turnaround.png) 由 ImageGen 生成，拆分为正面、左侧、背面、右侧四张 PNG 后提交至 Tripo H3.5（v3.5-20261108）。本次使用 detailed 几何和纹理、PBR 材质，面数上限 140000。[原始模型](assets/lu/tripo.glb) 与[图鉴模型](assets/lu/gallery.glb) 都已保存到项目中。

图鉴模型由 Blender 对齐朝向和身高，保留 4K 底色贴图，将法线和金属度、粗糙度贴图降至 2K。图鉴渲染时还会叠加原画面部细节并调整皮肤反光。这部分效果仅在游戏中可见。[对比截图](preview/lu-comparison.jpg)

在项目根目录运行以下命令可重新导出图鉴模型并打包。生成离线版需要先用 `npm ci` 安装锁定版本的 Three.js。重新打包和游玩都不调用 Tripo API，无需密钥。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/lu_gallery.py
node pack.cjs
```

### 陆惊鸿的坐骑

[坐骑近景](preview/steed.jpg) · [奔跑实录](preview/lu-steed.mp4) · [Blender 源文件](tools/steed.blend)

[建模脚本](tools/steed.py) 在 Blender 中生成马匹、马具和毛束。模型的 `dye` 属性记录毛色，`flow` 属性记录毛流方向。浏览器端的 `steed.js` 负责短毛光照、鬃尾摆动和图鉴近景的细毛。地图使用同一套模型和材质，省去近景的额外细毛几何体。

手工修改并保存 `tools/steed.blend` 后，可以从项目根目录重新导出并打包。

```sh
blender -b tools/steed.blend --python-exit-code 1 -P tools/steed.py -- export
npm run build
```

从脚本重新建模时运行 `blender -b --factory-startup --python-exit-code 1 -P tools/steed.py`。该命令会覆盖源模型中的手工修改。
