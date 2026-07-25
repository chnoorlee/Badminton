---
name: sar-game-asset-manage
description: 统一负责小游戏素材库维护、asset-list.json 资源契约管理、静态图片生产、音频资源登记、序列帧 / 精灵图素材生产、素材调优与再生产。用于编码前从 MVP.md 与 ui.json 规划素材清单，也用于开发后续阶段补充、替换、重跑和优化已有素材，并回填 raster_image / mp3 / sprite_animation 的 CDN 产物地址。
---

# 小游戏素材生产与素材库管理

> 注意：当用户指明使用其他工具（如外部生图，生视频）时，不要走本 skill 的生产流程，等其他工具生产完成后直接回填 `uri` 即可, 如果是序列帧素材，则要生成正确的plist文件并一起上传到cdn。当平台侧提供了官方的cdn上传方式，也优先使用官方的上传方式，而不是用本skill中的通用cdn上传方式
> 所有游戏运行时使用的素材都必须在 `src/game-art/asset-list.json` 中注册，非程序化素材都必须使用cdn资源而不是本地资源。
> 所有 SVG 素材都必须先通过 `scripts/node/svgToPngAndUpload.js` 转成 PNG 素材并上传 CDN 后才能使用，禁止在 `asset-list.json` 或运行时代码中直接引用 SVG。
> 所有 OGG / WAV 音频素材都必须先通过 `scripts/node/audioToMp3AndUpload.js` 转成 MP3 素材并上传 CDN 后才能使用，禁止在运行时代码中直接引用 OGG / WAV。
> MP3 音频素材必须以 `type: "mp3"` 写入 `asset-list.json`，字段只包含 `id`、`description`、`type`、`uri`、`duration`，其中 `duration` 单位为 s；禁止把 MP3 URL 直接硬编码在运行时代码中。
## 目标

维护 `src/game-art/asset-list.json` 作为游戏素材库与资源契约的唯一来源，并负责素材的规划、生产、回填、调优与再生产。后续编码必须以 `asset-list.json` 的资源 id、`size`、`uri` / `atlas_uri` / `atlas_plist_uri` 作为资源契约。

普通 MVP 首版默认以静态图片为主，优先跑通玩法框架、输入、状态流转和构建发布；序列帧素材属于视觉增强阶段，除非用户明确要求或核心玩法强依赖动画表现，否则不要在 MVP 首版强制生产素材帧。

## 外部素材直通规则

当素材来源是以下情况之一时，**跳过本 skill 的所有生产 / 调优 / 再生产流程**，直接把外部 `uri` 写入 `src/game-art/asset-list.json` 即可：

- 用户自行上传的图片、序列帧、atlas 等素材；
- 由其他工具（如外部生图、第三方 atlas 打包工具、设计稿导出等）已经产出的素材，且用户提供了可访问的 CDN / URL。

约束：
- 仍需符合 `asset-list.json` 的资产结构：`raster_image` 与 `mp3` 写 `uri`；`sprite_animation` 写 `atlas_uri` / `atlas_plist_uri`；并补齐对应类型的必填字段。
- 不要把外部素材重新塞进本 skill 的 `produceTextToImage` / `produceImageToImage` 等脚本再跑一次。
- 仅在用户明确要求"基于外部素材进行调优 / 重生成"时，才回到本 skill 的生产链路。

字段补齐规则：

- **`raster_image`**：自行执行脚本下载并分析图片信息，读出真实宽高后写入 `size`，禁止凭直觉估算或沿用 prompt 中的尺寸。

- **`mp3`**：必须使用 MP3 CDN URL 写入 `uri`，并补齐 `duration` 音频时长（单位 s）；只保留 `id`、`description`、`type`、`uri`、`duration`，不添加 `usage`、`size`、`prompt`、`frame_count` 等图片或动画字段。

- **`sprite_animation`**：必须确认序列帧行列数后再写 `atlas_uri` / `atlas_plist_uri`，按以下两种情况处理：
  1. **已有 plist**：直接从 plist 读取行列数 / 帧尺寸 / `frame_count`，并把外部 plist 的 `atlas_plist_uri` 一并写入清单。
  2. **没有 plist**：根据上下文（动作描述、`frame_count`、合图整体宽高）和图片分析结果，推断出合理的行列数；随后调用 `atlasImageToPlist.js` 基于该行列数补齐 plist 并上传 CDN，再把脚本返回的 `atlas_uri` / `atlas_plist_uri` 写入清单。

## 序列帧生产链路

序列帧 / `sprite_animation` 资产的生产**统一交给 `spritesheet-creator` skill** 完成，本 skill 不直接生产序列帧合图与 plist。

工作流程：

1. 在 `asset-list.json` 中先把 `sprite_animation` 资产骨架写好（`id` / `description` / `type` / 动作描述等），`size` / `frame_count` / `frame_rate` / `atlas_uri` / `atlas_plist_uri` 可先留空。
2. 调用 `spritesheet-creator` 完成序列帧合图与 plist 的生产并上传 CDN，拿到产物的 `atlas_uri` 与 `atlas_plist_uri`。
3. 从 `spritesheet-creator` 返回结果（或下载下来的 plist）中**提取序列帧参数**，回写 `asset-list.json` 对应资产：
   - `size`：单帧尺寸（plist 中每个 frame 的宽高，所有帧应一致，默认是256*256）。
   - `frame_count`：plist 中 frame 的数量，默认是16。
   - `frame_rate`：按动作节奏设定（常用 8-15）；若 `spritesheet-creator` 已给出建议帧率，沿用其值；默认是12。
   - `atlas_uri` / `atlas_plist_uri`：直接写入 `spritesheet-creator` 返回的 CDN URL。
4. 若用户自行上传序列帧素材，需要补 plist，可继续使用 `atlasImageToPlist.js`

注意：
- 不要用本 skill 的图片生产脚本（`produceTextToImage` / `produceImageToImage` / `labelImageByWorkflow`）来生产序列帧。
- 写回 `asset-list.json` 时必须保证 `frame_count` 与 plist 中 frame 数量严格一致；不一致会导致运行时帧错位。

## 通用 CDN 上传方式

当本 skill 内置脚本之外产生了需要进入资源契约的本地文件（例如手动补齐的 plist、外部工具产物等），通过 该指令 上传 CDN：
```bash
curl -s -X POST 'https://flowspace.bytedance.net/flowspace/api/asset/upload' \
  -F 'owner=spreadsheet-creator' \
  -F 'file=@<本地文件绝对路径>'
```
或
```bash
curl -s -X POST 'https://flowspace.bytedance.net/flowspace/api/asset/upload' \
  -F 'owner=spreadsheet-creator' \
  -F 'url=https://xxx.xxx'
```
返回体里包含上传后的 CDN URL，将其作为 `uri` / `atlas_uri` / `atlas_plist_uri` 回填`asset-list.json`即可。`owner` 字段保持 `spreadsheet-creator` 不要改动。
注意：**游戏运行时用到的所有资源必须通过cdn url引用，不得在编译期和运行期直接使用本地文件路径**，本地文件可以用于加工或提取信息，但不能直接用于游戏运行与参与编译构建。

### PNG 压缩并上传 CDN

仅当用户主动要求压缩 PNG 图片素材时，才使用该脚本处理；默认素材生产、外部素材直通和资源回填流程不要频繁压缩。

```bash
node plugins/sar-game-design/skills/sar-game-asset-manage/scripts/node/compressPng.js <本地 PNG 路径或 HTTP(S) PNG URL>
```

脚本会先下载远程图片到本地临时目录，再通过 `sharp` 压缩 PNG，上传到 CDN，并打印压缩后 PNG 的 CDN URL。将该 CDN URL 回写 `asset-list.json`

### SVG 转 PNG 并上传 CDN

所有 SVG 素材都必须使用该脚本转换成 PNG 并上传 CDN 后才能进入游戏资源契约。禁止直接把 SVG 本地路径、SVG CDN URL 或 HTTP(S) SVG 地址写入 `asset-list.json` / 运行时代码。

当输入素材是 SVG 时，使用脚本转换后上传 CDN：

```bash
node plugins/sar-game-design/skills/sar-game-asset-manage/scripts/node/svgToPngAndUpload.js <本地 SVG 路径或 HTTP(S) SVG URL>
```

首次使用前如未安装脚本依赖，先在 `scripts/node` 目录执行 `npm install`。

脚本会按 SVG 原始尺寸转成 PNG，上传到 CDN，并打印 PNG 的 CDN URL。将该 PNG URL 回写 `asset-list.json` 中。

### OGG / WAV 转 MP3 并上传 CDN

所有 OGG / WAV 音频素材都必须使用该脚本转换成 MP3 并上传 CDN 后才能在运行时代码中使用。禁止直接把 OGG / WAV 本地路径、CDN URL 或 HTTP(S) 地址写入运行时代码。

```bash
node plugins/sar-game-design/skills/sar-game-asset-manage/scripts/node/audioToMp3AndUpload.js <本地 OGG/WAV 路径或 HTTP(S) OGG/WAV URL>
```

脚本会先下载远程资源到本地，再通过 `ffmpeg` 转成 MP3，上传到 CDN，并打印 MP3 的 CDN URL。
脚本输出的 MP3 CDN URL 必须写入 `asset-list.json` 的 `type: "mp3"` 资源项 `uri` 字段，并补齐 `duration` 字段。

## 游戏素材清单与批量生产

本章节面向游戏 MVP 制作链路，负责维护 `src/game-art/asset-list.json`，并通过批量脚本生产 `raster_image` 资产。它是编码前的资源契约，不等同于人工临时触发的通用素材生产。

### 输入输出

输入：
- `src/game-plan/MVP.md`：游戏名称、设计尺寸、玩法对象、主舞台素材、视觉方向。
- `src/game-art/ui.json`：UI 节点与 `asset_id` 引用。
- `src/game-art/asset-list.json`：已有骨架或旧清单；没有则创建。
- 可选：`src/game-code/common/canvas-image-manager.ts` 或已有代码，用于确认既定资源 id、尺寸和用途。

输出：
- `src/game-art/asset-list.json`
  - UI 与主舞台资产完整、去重。
  - 真实素材写为 `raster_image`，带 `usage`、`size`、`prompt`。
  - 音频素材写为 `mp3`，带 `description`、`uri`、`duration`。
  - 序列帧素材写为 `sprite_animation`，带 `size`、`frame_count`、`frame_rate`，生产成功后带 `atlas_uri`、`atlas_plist_uri`。
  - 程序化素材写为 `canvas_image`，不带 `usage`、`size`、`prompt`、`uri`。
  - 生产成功后脚本回填 `uri` 或 `atlas_uri` / `atlas_plist_uri`。

职责边界：
- 编码前：从 MVP 与 UI 规划素材库，生成或维护 `asset-list.json`。
- 编码中：保证代码引用的资源 id、尺寸和 CDN 地址稳定可用。
- 编码后：支持已有素材调优、单个素材重跑、静态图替换、序列帧补充与再生产。
- 不负责游戏逻辑实现、UI 结构编写或视觉动效代码落地；这些仍由对应开发 / UI / visual-polish skill 处理。

### 流程

1. 读 `MVP.md`：提取游戏名、设计尺寸、玩法对象、主舞台对象、反馈对象、视觉方向。
2. 读 `ui.json`：递归收集 `image/button.asset_id`、`progress.frame_asset_id/fill_asset_id`、`joystick.bg_asset_id/thumb_asset_id`。
3. 补齐 MVP 隐含资产：角色/单位、障碍物、平台、地块、可破坏物、关键交互物、掉落物、收集物、目标物、玩法反馈对象。
4. 合并去重：所有顶层资产和 `sub_assets` 的 id 必须全局唯一。
5. 按 Yes / No 规则决定 `raster_image` 或 `canvas_image`；只有进入视觉增强阶段或用户明确要求时，才规划 `sprite_animation`。
6. 为所有 `raster_image` 补齐 `usage`、`size`、`prompt`；为所有 `mp3` 补齐 `description`、`uri`、`duration`；为所有 `sprite_animation` 补齐 `size`、`frame_count`、`frame_rate` 和动作描述，写入 `asset-list.json`。
7. 运行生产脚本，生成所有 `raster_image` 并回填 `uri`；需要序列帧时按“静态图 -> 视频 -> 序列帧”阶段生产并回填 `atlas_uri` / `atlas_plist_uri`。
8. 失败时优先修 `prompt`、`usage`、workflow 配置或单独重跑该资产；不要在缺少资源契约时进入编码。

### 提取规则

- UI 语义图标、角色头像、封面插图、背景装饰可生产真实素材；按钮底板、纯色框、进度条填充、摇杆底盘、交互状态底层结构通常保持程序化。
- 多状态角色/敌对单位用父 asset + `sub_assets`：
  - 父素材为默认状态，通常是 `Idle`，`usage` 为 `character`。
  - 子素材只允许 `Move`、`Jump`、`Attack`、`Hurt`、`Death`，`usage` 为 `character_extend`。
  - 衍生状态禁止顶层平铺。
- 序列帧不使用逐帧 `sub_assets` 平铺。需要动画时新增独立 `sprite_animation` 资产，运行时消费 `atlas_uri` 与 `atlas_plist_uri`。
- 普通 MVP 首版尽量不要使用序列帧。先使用 `raster_image` 静态图完成可玩闭环；当玩法框架已通过构建验证，或用户明确要求“动作动画 / 序列帧 / 更强表现力”时，再为主角、Boss、核心敌人或关键交互物补 `sprite_animation`。
- 非角色类素材默认不用 `sub_assets`。
- 纯程序化线条、粒子、路径、特效不需要为了清单完整而强行生产图片。

### Yes / No 规则

Yes：可明确归入六种usage之一的素材，适合真实贴图的"身份识别素材"。要求静态可定稿、轮廓/尺寸/锚点稳定、状态可枚举、与玩法数据不强动态耦合。

No：边界模糊，难以归入usage的素材，必须保持程序化的"规则驱动素材"。包括不规则且需要灵活变换、状态难枚举、与玩法数据强耦合、需要贴合路径/碰撞/网格/输入、高频生成销毁或连续变形的素材。

**硬规则（不可违反）**：
- 凡是可归入 `character`、`background`、`prop`、`scene_part`、`icon`、`illustration` 六种 usage 之一的素材，**必须**标为 `raster_image` 并走生图流程，**禁止**降级为 `canvas_image`。
- 仅当素材明确属于第 2 条中列举的"规则驱动素材"（飞行物/投射物/弹幕/路径/拖尾/粒子/VFX/UI底层结构等）时，才允许标为 `canvas_image`。
- 不允许因为"素材形状简单""可以用 Canvas 画""程序化也能实现"等理由将身份识别素材降级为 `canvas_image`。

判断顺序：
1. 可归入 `character`、`background`、`icon`、`prop`、`scene_part`、`illustration` 的，**必须 Yes**（raster_image）。
2. 飞行物、投射物、弹幕流、路径、拖尾、液体、轨迹、粒子、爆炸、命中闪光、电弧、噪声扰动、VFX、UI 组件底层结构，必须 No。
3. 无法确定时，只要"不规则 + 需要灵活变换 + 难与代码稳定绑定"，归 No。

### usage 类型

| usage | 用途 |
|---|---|
| `character` | 角色/单位基础姿态：玩家、敌人、Boss、NPC、宠物、载具、机甲、怪物、炮塔单位 |
| `character_extend` | 角色衍生姿态：`Move`、`Jump`、`Attack`、`Hurt`、`Death`，仅用于 `sub_assets` |
| `prop` | 功能物件：金币、钥匙、宝箱、药水、武器、补给、开关、按钮、门、陷阱、路障 |
| `scene_part` | 场景部件：树、草丛、岩石、柱子、路灯、栅栏、木箱、废墟、装饰、建筑 |
| `background` | 背景：战场、森林、城市、太空、房间、地图底图、关卡底图、远景环境 |
| `icon` | HUD 图标：金币、血量、能量、技能、buff、debuff、属性、任务、背包、商店 |
| `illustration` | 插画：剧情画面、角色展示图、章节封面、结算图 |

### asset-list 格式

顶层：

```json
{
  "game_name": "游戏名",
  "game_art_style": "题材与美术方向，画面表现形式",
  "assets": []
}
```

`game_art_style` 不要写成泛泛的口语描述，必须使用更接近游戏行业 / 美术设计行业的风格术语，并至少覆盖以下维度中的 4 个：
- 题材 / 世界观基调：如 `和风忍者`、`废土柴油朋克`、`奇幻森林`、`赛博都市`
- 渲染范式：如 `2D Stylized`、`扁平插画渲染`、`赛璐璐分层`、`像素美术`
- 造型语言 / 形体特征：如 `剪影优先`、`大中小形体对比明确`、`硬边轮廓`、`圆角友好`
- 配色策略 / 光照策略：如 `冷色低饱和夜景配色`、`高对比危险色点缀`、`局部高光聚焦`
- 画面目标 / 可读性目标：如 `高识别度角色与障碍分层`、`竖屏纵深构图`、`HUD 友好留白`
推荐写法：
- `题材与世界观基调，渲染范式，造型语言，配色/光照策略，可读性目标`
不要这样写：
- `月夜忍者动作风，冷色高塔场景，简洁卡通插画风`
更推荐这样写：
- `和风忍者潜入题材，2D Stylized 卡通渲染，剪影优先的硬边造型语言，冷色低饱和夜景配色，高对比危险物点缀，竖屏关卡可读性导向`

**`raster_image`格式**：
```json
{
  "id": "asset_id",
  "description": "用途与视觉特征",
  "type": "raster_image",
  "usage": "prop",
  "size": [128, 128],
  "prompt": "完整中文提示词",
  "uri": "生成后脚本回填"
}
```
**`canvas_image`格式**：
```json
{ "id": "asset_id", "description": "用途与视觉特征", "type": "canvas_image" }
```

**`mp3`格式**：
```json
{
  "id": "bgm_main",
  "description": "主场景背景音乐，用于游戏开始后的循环播放",
  "type": "mp3",
  "uri": "https://xxx.xxx/bgm_main.mp3",
  "duration": 60
}
```

**`sprite_animation`格式**：
```json
{
  "id": "player_move_anim",
  "description": "玩家移动序列帧，用于主舞台中玩家移动状态动画",
  "type": "sprite_animation",
  "size": [180, 180],
  "frame_count": 8,
  "frame_rate": 12,
  "atlas_uri": "",
  "atlas_plist_uri": ""
}
```

`sprite_animation` 字段约束：
- `id`：稳定资源 id，建议使用 `<actor>_<action>_anim`，例如 `player_move_anim`、`boss_attack_anim`。
- `description`：说明主体、动作、用途和视觉特征。
- `type`：固定为 `sprite_animation`。
- `size`：单帧渲染基准尺寸，不是 atlas 整图尺寸。
- `frame_count`：归一化后实际进入 atlas 的帧数，必须与 atlas plist 中帧数量一致。
- `frame_rate`：运行时默认播放帧率，常用 8-15；动作越快可适当提高。
- `atlas_uri`：打包后的 atlas PNG CDN 地址。生产前可为空或省略，生产成功后必须回填。
- `atlas_plist_uri`：atlas plist CDN 地址。生产前可为空或省略，生产成功后必须回填。

字段约束：
- `description` 必须说明它是什么、用于哪里、视觉特征。
- `raster_image.size` 是编码和渲染基准尺寸；生产脚本会把生成图片缩放回该尺寸。
- `canvas_image` 禁止添加 `usage`、`size`、`prompt`、`uri`。
- `mp3` 只允许添加 `id`、`description`、`type`、`uri`、`duration`；`uri` 必须是 MP3 CDN URL，`duration` 单位为 s。
- `sprite_animation` 普通 MVP 首版尽量不要使用，优先用静态 `raster_image` 或 `canvas_image`跑通玩法框架；只有用户明确要求或进入视觉打磨阶段时再补充。
- 生产脚本会给 `uri`、`atlas_uri`、`atlas_plist_uri` 追加 `?t=<timestamp>` 或 `&t=<timestamp>` 避免 CDN 缓存。

### prompt 规范

`prompt` 只写资产主体描述，必须中文。

通用要求：
- 使用文字描述颜色，不写色号。
- 明确主体、材质、结构、朝向、放置状态、光照、构图和限制条件。
- 主体居中展示。
- prompt中禁止出现"像素值、坐标、具体色号、可读文字、logo、水印、二维码"。

固定结构：`主体，素材类别固定短语，画面描述`。

固定短语：
- `character`：游戏角色素材贴图
- `character_extend`：游戏角色衍生素材贴图
- `prop`：游戏道具素材贴图
- `scene_part`：游戏场景部件素材贴图
- `background`：游戏背景素材贴图
- `icon`：游戏图标素材
- `illustration`：游戏插画素材贴图

按 usage 写法：
- `character`：职业/外形/服饰/姿态/朝向/表情/材质/光照。例：`土豆战士，游戏角色素材贴图，圆润饱满的土豆身体，简洁战斗护具与轻量装备，身体与面部朝向右侧，站立待机姿态稳定自信，表情机警，主体居中展示`
- `character_extend`：具体姿态，只用 `Move/Jump/Attack/Hurt/Death`，保持父角色外形与朝向。例：`土豆战士，游戏角色衍生素材贴图，将输入素材转换为 Move 姿态，保持一致的外形与护具，身体朝向右侧，表现轻微前倾与明确脚步节奏，主体居中展示`
- `prop`：物件类型/结构/材质/颜色/朝向或放置状态/用途。例：`废土手枪道具，游戏道具素材贴图，枪身结构紧凑，枪口水平朝向右侧，金属质感明确，主体居中展示`
- `scene_part`：形体/材质/细节密度/氛围/结构朝向。例：`废铁残骸物件，游戏场景部件素材贴图，卷曲金属边缘与锈迹质感明显，底部平直适合放置在地面上，主体居中展示`
- `background`：地点/时代/环境/氛围/光照/留白。例：`废土荒野战场，游戏背景素材贴图，远景残破设施集中在画面中心区域，顶部与底部保持干净用于 UI，内容填满画面`
- `icon`：图标元素/语义/线条/识别特征。例：`生命值图标，游戏图标素材，醒目心形主体，外轮廓硬朗简洁，适合 HUD 小尺寸显示，主体居中展示`
- `illustration`：主体/构图/叙事/氛围/光照。例：`废土主题插画，游戏插画素材贴图，主体内容与叙事焦点集中在画面中心，画面干净无杂物，主要画面内容居中展示`

### 尺寸规则

- 背景：略大于游戏画面尺寸。
- 角色：游戏画面尺寸短边的 10%-20%。
- 道具/收集物：角色尺寸的 25%-70%。
- 场景部件：按关卡摆放、底部、锚点、碰撞区域评估。
- 图标：按 HUD 使用尺寸评估，常见 48-128。
- 插画：按结算弹窗、章节封面等使用场景比例评估。

### 批量生产脚本

```bash
node ${SKILL_DIR}/scripts/node/generateAllAssetsByBanana.js src/game-art/asset-list.json
node ${SKILL_DIR}/scripts/node/generateOneAssetByBanana.js src/game-art/asset-list.json <asset_id>
```

脚本只处理 `type === "raster_image"` 的资产。`character_extend` 会使用父资产当前 `uri` 作为输入，所以父角色必须先生产成功。

### 完成检查

- `asset-list.json` JSON 可解析。
- UI 和主舞台必要资产都有唯一 id。
- 所有 `raster_image` 都有 `usage`、`size`、`prompt`。
- 所有 `canvas_image` 不带 `usage`、`size`、`prompt`、`uri`。
- 所有 `mp3` 都有 `description`、`uri`、`duration`，且不带 `usage`、`size`、`prompt`。
- 所有已生产完成的 `sprite_animation` 都有 `size`、`frame_count`、`frame_rate`、`atlas_uri`、`atlas_plist_uri`。
- 普通 MVP 首版没有强制引入 `sprite_animation`；若引入，必须有对应静态图可回退。
- `character_extend` 只存在于角色父资产的 `sub_assets` 中。
- 角色动作只使用 `Idle`、`Move`、`Jump`、`Attack`、`Hurt`、`Death`。
- 已尝试生产所有 `raster_image`，成功素材已写回 `uri`。

### asset-list 示例

```json
{
  "game_name": "导水林",
  "game_art_style": "自然幻想森林题材，2D Stylized 扁平插画渲染，圆润友好的造型语言，清新中高明度配色，前后景层次分明，轻度装饰化的关卡可读性导向",
  "assets": [
    {
      "id": "stage_bg_forest",
      "description": "主舞台背景图，用于森林导水玩法背景层，深绿森林与柔和薄雾",
      "type": "raster_image",
      "usage": "background",
      "size": [900, 1600],
      "prompt": "茂密森林深处，游戏背景素材贴图，远景层叠的浓绿树冠与隐约薄雾集中在画面中心区域，地面覆盖苔藓与落叶的泥土路径，光照从顶部洒下柔和绿光，中央预留大面积空白区域用于承载玩法元素，内容填满画面"
    },
    {
      "id": "player_idle",
      "description": "玩家默认待机姿态，用于主舞台中可控制的森林守护者角色",
      "type": "raster_image",
      "usage": "character",
      "size": [180, 180],
      "prompt": "森林守护者，游戏角色素材贴图，小巧灵活的树叶斗篷角色，身体与面部朝向右侧，站立待机姿态稳定，木质护具与藤蔓细节清晰，主体居中展示",
      "sub_assets": [
        {
          "id": "player_move",
          "description": "玩家移动姿态，用于主舞台角色移动状态显示",
          "type": "raster_image",
          "usage": "character_extend",
          "size": [180, 180],
          "prompt": "森林守护者，游戏角色衍生素材贴图，将输入素材转换为 Move 姿态，保持一致的树叶斗篷、木质护具与藤蔓细节，身体朝向右侧，动作清晰，主体居中展示"
        }
      ]
    },
    {
      "id": "water_bonus",
      "description": "水滴补给道具，用于主舞台中恢复水量",
      "type": "raster_image",
      "usage": "prop",
      "size": [72, 72],
      "prompt": "森林露珠补给球，游戏道具素材贴图，晶莹饱满的球形水珠，整体色调为清澈天蓝与透白，轮廓圆润识别清晰，主体居中展示"
    },
    {
      "id": "bgm_main",
      "description": "主场景背景音乐，用于游戏开始后的循环播放",
      "type": "mp3",
      "uri": "https://xxx.xxx/bgm_main.mp3",
      "duration": 60
    },
    {
      "id": "btn_start_bg",
      "description": "开始按钮底板，用于开始游戏覆盖层，程序化圆角矩形",
      "type": "canvas_image"
    },
    {
      "id": "flow_trail",
      "description": "水流拖尾路径，用于主舞台中随玩家输入变化的连线路径，规则驱动程序化绘制",
      "type": "canvas_image"
    }
  ]
}
```

## 通用素材生产脚本

本章节面向人工交互触发的素材生产，用于用户临时要求的补图、重跑、参考图改图、首帧 / 首尾帧视频生成、视频转序列帧、图片打标等任务。

通用脚本只输出 CDN URL，不自动改写 `asset-list.json`。如果产物需要进入游戏资源契约，调用方需要在用户确认后手动回填 `uri`、`atlas_uri` 或 `atlas_plist_uri` 或 补充item。

文生图：

```bash
node ${SKILL_DIR}/scripts/node/produceTextToImage.js --prompt <prompt> --name <name> [--cdn-dir <cdn_dir>]
```
生成时间20s, 输出并上传 `<name>_normal.png` 与 `<name>_alpha.png`，返回 `normal_uri` / `alpha_uri`。**prompt里必须带上图片尺寸**，否则生成的图质量低，大概率返工。

图生图：

```bash
node ${SKILL_DIR}/scripts/node/produceImageToImage.js --prompt <prompt> --image-url <image_url> --name <name> [--cdn-dir <cdn_dir>]
```
生成时间20s, 输出并上传 `<name>_normal.png` 与 `<name>_alpha.png`，返回 `normal_uri` / `alpha_uri`。

图片打标：

```bash
node ${SKILL_DIR}/scripts/node/labelImageByWorkflow.js --prompt <prompt> --image-url <image_url> --name <name> [--cdn-dir <cdn_dir>]
```
生成时间40s, 调用图片打标工作流，输出并上传 `<name>_marked.png`，返回 `marked_uri`。
用于 2D 地图可行走区域、可建筑点位、出生点、资源点等结构化标记时，必须先读取 `references/image-labeling.md`；拿到标记图后，后续按具体游戏需求灵活处理，不使用固定通用扫描脚本。

已有合图制作 plist：

```bash
node ${SKILL_DIR}/scripts/node/atlasImageToPlist.js <atlas_image> <rows> <columns> --name <asset_id> [--cdn-dir <cdn_dir>] [--inset <pixels>]
```

`atlasImageToPlist.js` 用于已有规则网格合图：输入本地路径、file URL 或远程图片 URL，以及序列帧行列数，生成 TexturePacker/Cocos 风格 plist，并将原合图和 plist 一起上传 CDN。默认 `--inset 2`，每个 `textureRect` 会向格子内侧收缩，避让合图分割线；如分割线更粗需显式调大 `--inset`。该脚本会输出 `atlas_uri` 和 `atlas_plist_uri`，但不会自动写回 `asset-list.json`。

所有通用生产脚本都支持：
- `--cdn-dir <cdn_dir>`：上传 CDN 目录；不传时默认 `ai-game/asset-produce/<name>`，基准图生成序列帧合图、视频转序列帧和已有合图制作 plist 默认 `ai-game/sprite-animation/<name>`。
- `--work-dir <path>`：指定本地工作目录。
- `--keep-workdir`：保留下载后的本地产物，便于排查。
- `--prompt-file <path>`：图片 / 视频生成 / 图片打标脚本支持从文本文件读取 prompt。
