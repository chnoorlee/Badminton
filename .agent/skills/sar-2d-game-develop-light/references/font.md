# SAR 字体使用指南
Updated At: 2026-07-12

本文说明如何在 `LabelRenderer` 中使用系统字体、TTF 字体资源和 BMFont。

## 1. 公共初始化

使用文字渲染前必须注册 `LabelSystem`，并用 `UITransform.width/height` 设置排版区域：

```ts
import { LabelAlign, LabelRenderer, LabelSystem, UITransform } from '@sar-creator/engine/core';

world.addSystem(LabelSystem);
const entity = world.createEntity('Title', UITransform, LabelRenderer);
const ui = entity.getComponent(UITransform)!;
ui.width = 360;
ui.height = 80;
const label = entity.getComponent(LabelRenderer)!;
label.text = 'Hello SAR';
label.fontSize = 40;
label.lineHeight = 44;
label.align = LabelAlign.Center;
uiCanvas.addChild(entity);
```

未设置 `label.font` 时，引擎使用 `sans-serif`。字体选择：

| 类型 | 适用场景 |
|---|---|
| `SystemFontResource` | 使用设备已有字体；默认传 `sans-serif` |
| `TTFontResource` | 项目自带字体、动态文本和较大字符集 |
| `BMFontResource` | 固定字符集、像素字体、得分和装饰标题 |

`fontSize`、`lineHeight`、`align`、`verticalAlign`、`letterSpacing` 等排版属性对字体资源生效。

## 2. 系统字体 SystemFontResource

`SystemFontResource` 默认传 `sans-serif`，保持与 2D/3D 模板一致。不要传带逗号和引号的 CSS `font-family` 回退链；当前 LabelRenderer 会把该字符串直接拼进 canvas font 描述，可能导致运行时文字贴图生成异常。

```ts
import { LabelWeight, SystemFontResource } from '@sar-creator/engine/core';

label.font = new SystemFontResource('sans-serif');
label.text = '系统字体示例';
label.fontSize = 40;
label.lineHeight = 40;
label.weight = LabelWeight.Bold;
```

- 通用中文 UI label 默认使用 `new SystemFontResource('sans-serif')`。
- 只有明确要锁定某个已验证可用的单一系统字体族时，才传具体字体名。
- 不要传包含逗号和引号的 CSS 字体族列表。
- 字体是否存在及可用字重取决于运行设备，应提供 `serif` 等通用回退字体。
- 需要跨设备保持视觉一致时，使用项目自带 TTF 或 BMFont。

## 3. TTF 字体资源

AssetManager 会根据 `.ttf` 后缀选择 TTF loader，加载并注册字体：

```ts
import { TTFontResource } from '@sar-creator/engine/core';

const { resourceObject: font, error } =
  await world.engine.assetManager.loadRemoteAsset<TTFontResource>(fontUrl);
if (error || !font) {
  throw error ?? new Error(`Failed to load TTF: ${fontUrl}`);
}
label.font = font;
label.text = 'Custom TTF label';
label.fontSize = 40;
label.lineHeight = 40;
```

- 优先使用 `loadRemoteAsset<TTFontResource>(url)`，不要手动构造资源或内部 font name。
- URL 应保留 `.ttf` 后缀，并在加载完成后再设置 `label.font`。
- Web 使用 `FontFace` 注册字体；小游戏和小程序使用各自平台接口。
- Node 平台不支持 `loadFontTTF()`；加载失败时应保留错误处理或字体回退方案。

## 4. BMFont

BMFont 由文本描述文件和字符纹理 atlas 组成。当前支持 AngelCode BMFont Text Format，描述文件可使用 `.fnt` 或 `.bmf` 后缀；不支持 Binary、XML 或 JSON 格式。

### 4.1 加载和使用

```ts
import {
  BMFontResource,
  TextResource,
  Texture2D,
} from '@sar-creator/engine/core';

const { resourceObject: fontText } =
  await assetManager.loadRemoteAsset<TextResource>(fontDataUrl);
if (!fontText) throw new Error(`Failed to load BMFont data: ${fontDataUrl}`);
const image = (await loadImage(fontTextureUrl)) as HTMLImageElement;
const texture = new Texture2D(image);
const font = new BMFontResource(fontText.text, texture);

label.font = font;
label.text = 'SCORE 12345';
label.fontSize = 40;
label.lineHeight = 44;
```

引擎不会根据描述文件中的 `page.file` 自动加载纹理，必须自行加载匹配的 `Texture2D` 并构造 `BMFontResource`。

### 4.2 必需字段

BMFont 文本使用 `key=value` 行格式，例如：

```text
info face="GameFont" size=32
common lineHeight=40 scaleW=512 scaleH=512 pages=1
page id=0 file="font.png"
char id=65 x=10 y=20 width=18 height=22 xoffset=0 yoffset=3 xadvance=19 page=0
kerning first=65 second=86 amount=-2
```

- `info.face/size`：字体名称和原始字号。
- `common.lineHeight/scaleW/scaleH`：行高和 atlas 尺寸。
- `char.id`：Unicode code point；其余 `char` 字段描述 atlas 区域、偏移和推进距离。
- `kerning.first/second/amount`：字符对字距修正。
- 文本字符没有对应 `char.id` 时，不会生成该字符的字形。

### 4.3 当前限制

- 只推荐单页 BMFont；多页记录可以解析，但渲染资源只绑定一个 `Texture2D`。
- 不支持自动加载 `page.file`、多页分页渲染、SDF/MSDF 和 distance field shader。
- `fontSize` 会缩放贴图字形，放大质量受 atlas 分辨率限制。
- BMFont 适合固定小字符集和装饰文本，不适合大量中文、多语言正文及任意倍率缩放。

## 5. 常见问题

- 所有字体：检查 `LabelSystem`、`UITransform` 尺寸、`fontSize` 和 `lineHeight`。
- SystemFont：检查字体族是否存在，并添加通用回退字体。
- TTF：检查 URL、文件后缀、加载结果和目标平台字体加载能力。
- BMFont：检查字符是否存在于 `char.id`、描述文件是否匹配纹理，以及是否误用了多页字体。
