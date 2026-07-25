# CardBackgroundUrl 图片约束

## 适用范围

本规则**仅**适用于**自定义 Feed 卡（opencard）**。`CardBackgroundUrl` 须 **9:16**；**禁止一次生图直出 9:16**，须完成下方四步。

**与 `DESIGN.md` 分离**：背景图 URL、算色主题色**不写入 `DESIGN.md`**；终稿只落 `feed-card.json` → `CardBackgroundUrl`。

通用 URL 规则（背景、素材、`feed-card.json` 内图片/视频字段）：

- `image_url` / `video_url` **保持完整**（含 `x-expires`、`signature` 等 query，勿截断）
- **禁止**在 `feed-card.json` 写本地路径

## 工作目录

四步流程中所有本地图片（16:9 生图、算色输入、9:16 拼接输出、meta JSON）须在固定目录处理：

- **目录**：`/workspace/tmp/images`
- 开始前若目录不存在，先 `mkdir -p /workspace/tmp/images`
- Step ①～④ 的读写、拼接脚本输入/输出、`transfer_file` 上传路径均使用该目录下的语义化文件名
- **禁止**写入项目源码目录、`DESIGN_SKILL_DIR` 或其他临时路径

## 文件命名

背景图本地文件须放在 **`/workspace/tmp/images`**，且文件名**语义化**（见「工作目录」）；本地文件名**不要**手写时间戳（CDN 去重由 Step 4 `transfer_file` 上传时处理）。

| 阶段 | 命名格式 | 示例 |
| --- | --- | --- |
| Step 1 本地 16:9 | `/workspace/tmp/images/{语义}-hero-16x9.png` | `/workspace/tmp/images/fishing-spot-hero-16x9.png` |
| Step 3 本地 9:16 | `/workspace/tmp/images/{语义}.png` | `/workspace/tmp/images/fishing-spot.png` |
| Step 4 CDN 终稿 | 由 `transfer_file` 上传后返回 URL | `https://…/fishing-spot-….png` |

**语义段 `{语义}` 规则**：

- 用**小写英文 + 连字符**，概括卡片主题 / 场景 / 业务（如 `world-cup`、`us-iran-watch`、`naval-fleet`）
- **禁止**泛化名：`background.png`、`output.png`、`bg.png`；也**禁止**无主题前缀的 `hero-16x9.png`
- 同一卡片重跑流程时**保持语义段不变**；CDN 去重靠 `transfer_file` 重新上传

## 四步流程

> ⛔ **顺序不可颠倒**：① 16:9 生图 → ② 取色 → ③ 拼接 → ④ 上传 CDN

```
① 16:9 生图 → ② get_image_main_color → ③ convert 脚本 → ④ transfer_file
                                                              ↓
                                              feed-card.json → CardBackgroundUrl
```

### ① 生图（16:9 横图）

| 参数 | 值 |
| --- | --- |
| 保存路径 | **`/workspace/tmp/images/{语义}-hero-16x9.png`** |
| 比例 / 尺寸 | **16:9**，**`2560×1440`**（宽/高均 ÷32） |
| 水印 | `ignore_watermark: true` |
| 构图 | 全幅主题视觉即可；**勿**在 Prompt 写 top 30% / bottom 70% 分区 |

```
16:9 horizontal landscape image. Cinematic commercial poster.

[主题] scene. [主体元素]. [主色] palette, atmospheric lighting, particles, depth of field.

NO text, NO logos, NO watermarks, NO UI elements.
Style: film grain, high quality, vivid composition across full frame.
```

### ② 取色

对 Step 1 保存在 `/workspace/tmp/images/` 下的 16:9 图调用 `get_image_main_color`（**禁止** Agent / 脚本自行采样）。`BaseResp.StatusCode` 须为 **0**。

| 字段 | 用途 |
| --- | --- |
| `MainColor` | **必传** Step 3 拼接脚本 |
| `StyleColor` / `MainLightness` | 可选；**仅**拼接流程使用，**不写入 `DESIGN.md`** |

### ③ 拼接（脚本）

取色后执行（**只需传 `MainColor`**；比例归一化、渐变、羽化、meta 均由脚本默认处理）：

```bash
mkdir -p /workspace/tmp/images
pip install Pillow
python3 "${DESIGN_SKILL_DIR}/scripts/convert-card-background-to-9x16.py" \
  /workspace/tmp/images/fishing-spot-hero-16x9.png \
  /workspace/tmp/images/fishing-spot.png '#051328'
```

meta 默认落盘为 `/workspace/tmp/images/fishing-spot-meta.json`（调试用，**不写入 `DESIGN.md`**）。

产出为本地 **9:16 终图**，Step 4 上传前**不可**写入 `feed-card.json`。

### ④ 上传 CDN → 写入 feed-card.json

使用 **`transfer_file`** 工具上传 Step 3 产出的本地 9:16 终图：

1. 调用 `transfer_file`，传入 `/workspace/tmp/images/{语义}.png`（如 `/workspace/tmp/images/fishing-spot.png`）
2. 工具返回 **https:// CDN URL** → 写入 `feed-card.json` → `CardBackgroundUrl`

`transfer_file` 返回的 **https:// CDN URL 即为终稿**。**禁止**写本地路径；**禁止**让用户手动上传。

## 禁止事项

- 直出 9:16 替代上述四步
- 跳过取色、拼接或上传
- 自算色、手写拼接/渐变逻辑（须用 convert 脚本）
- 将 Step 3 本地路径或未上传的拼接图 URL 写入 `feed-card.json`
- 在 `/workspace/tmp/images` 以外目录读写背景图中间产物
- 在 `DESIGN.md` 中写入 `CardBackgroundUrl`、算色主题色或背景图流程说明
- 使用泛化文件名（见上文「文件命名」）

## 交付检查

- [ ] 四步齐全；本地文件均在 **`/workspace/tmp/images`**，文件名为**语义化名字**（见「文件命名」）
- [ ] `feed-card.json` → `CardBackgroundUrl` 为 **Step 4 `transfer_file` 返回的 CDN URL**
- [ ] 终稿为 **https://** 完整路径；生图均 `ignore_watermark: true`
