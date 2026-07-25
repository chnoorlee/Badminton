---
name: spritesheet-creator
description: 用于生成 cocosx-2d 规范的序列帧文件（包括 atlas 合图和 plist 描述文件），使用者必须提供一张参考图，本skill会基于参考图生产序列帧。生产内容包括游戏角色和通用的地图物件动画。生产流程为：预处理图片 -> 生产 pose 图（可选）-> 生成视频 -> 视频抽帧 -> 抠背景（可选）-> 打包合图，最终产物会被上传到 CDN。
---

# SpriteSheet Creator (分阶段确认的游戏资产生成流水线)

本 Skill 将用户提供的单张参考图，结合动作指令，生成可直接用于 2D 游戏的序列帧 SpriteSheet（可选去背透明底）。它封装了底层 Flowspace 的图像/视频大模型。

**两种运行模式：**
- **默认：分阶段确认模式**。每生产出一个关键中间产物（pose / 视频 / 序列帧），都要先暂停展示给用户确认，确认通过后才进入下一阶段（见 Step 2）。
- **可选：全自动模式**。仅当用户明确要求“全自动运行 / 自动跑完整流程 / 不需要分阶段确认”时，才允许调用 `scripts/auto_pipeline.py` 一次性跑完（见 Step 4）。

**全局约束（两种模式都适用）：**
- 所有中间产物与最终产物默认**永久保留**，流程结束后不自动清理。
- 每个动作的全部产物都集中保存在它**自己的目录**内，不得把视频、抽帧、去背、atlas、plist 分散到公共目录。
- 每次任务最多 **16** 个动作（流水线硬性上限）。

**内置接口与外部口子：**
- 内置脚本当前使用的模型：生图接口为 **Nano2**，生视频接口为 **Seedance 1.5pro**。
- 分阶段模式下，每个产出新素材的阶段（pose / 视频 / 序列帧）开始前都要询问用户：用内置脚本生成，还是用平台方提供的生图/生视频工具自行生成或直接上传现成资产。各阶段的具体话术见 Step 2。
>注意：别在一开始就问，到了对应阶段再问。
- 选外部时，跳过该阶段脚本，把资产放到与内置一致的路径（pose 图 → `pose/pose.png`、视频 → `video/action.mp4`、序列帧 → `frames/raw/`），再作为下一阶段输入继续加工，保证目录结构不受影响。
- 全自动模式（Step 4）不提供外部口子，全部走内置接口。

## 0. 前置准备与信息收集 (Step 0)

1. **环境检查**：默认使用阿里云 PyPI 镜像安装依赖，避免默认源下载过慢或部分镜像 403：
```bash
python -m pip install -r ${SKILL_DIR}/requirements.txt \
  -i https://mirrors.aliyun.com/pypi/simple/ \
  --trusted-host mirrors.aliyun.com \
  --prefer-binary
```
2. **信息收集**：
   - 确认主体是 **角色/生物 (Character)** 还是 **地图要素/道具/建筑 (Map Object)**。
   - 确认用户是否提供了参考图。
   - 确认动作清单。若用户不确定，主动根据参考图推荐常见动作（角色：跑、跳、攻击；地图物件：燃烧循环、开箱、倒塌）。
   - 告知 16 个动作的上限。
3. **动作确认**：必须等用户最终确认动作清单后，才进入配置生成。
4. **工作区初始化**：在当前目录创建以时间戳命名的工作区，如 `.tmp_spritesheet_<timestamp>/`，并按动作拆分子目录。标准结构如下：
```text
.tmp_spritesheet_<timestamp>/
├── task_config.json
├── _shared/
│   └── normalized_center.png      # 共享标准化图，会被拷贝进各动作目录
└── actions/
    └── <action_slug>/
        ├── normalized/
        │   └── normalized_center.png
        ├── pose/
        │   └── pose.png           # 仅 need_pose=true 时生成
        ├── video/
        │   └── action.mp4
        ├── frames/
        │   ├── raw/               # 原始抽帧 frame_000.png, frame_001.png ...
        │   │   ├── frame_000.png
        │   │   └── ...
        │   └── removed_bg/        # 仅 remove_bg=true 时生成，不覆盖 raw
        │       ├── frame_000.png
        │       └── ...
        ├── sheet/
        │   ├── atlas.png
        │   └── atlas.plist
        └── manifest.json          # 记录该动作的输入输出路径、参数与 CDN 地址
```

> 抽帧脚本还会在“最终用于打包的帧目录”里生成预览图 `spritesheet.png` 和 `metadata.json`：去背时落在 `removed_bg/`，否则落在 `raw/`。

## 1. 任务分析与配置生成 (Step 1)

基于 Step 0 的信息，生成流水线配置文件 `task_config.json`（写入工作区根目录）。

1. **状态检测**：判断参考图是否已是纯白/透明底且仅含单一主体。无法确定时可用 `python ${SKILL_DIR}/scripts/check_image_status.py -i <参考图路径>` 辅助。
   - 符合：`need_extract = false`。
   - 不符合（复杂背景或多主体）：`need_extract = true`，并填写 `subject_prompt`（如 `"the cute wizard"`）。
2. **动作参数推断**：对每个动作参考【附录：决策表】推断参数。
   - **`subject_type`**：`"character"` 或 `"map_object"`。
   - **`actions[].name`**：只描述动作本身与视觉表现，**不要**把 `loop` / `one-shot` / `seamless` / `need_pose` / `content_aware` / “首帧” / “循环” 等控制信息写进 `name`，这些应落在结构化字段里。
   - **`need_pose`（是否先生成首帧/姿态图）**：
     - 角色：仅当循环类动作 (Loop) 且参考图姿态与目标不匹配时设 `true`；单次类动作 (One-shot) 必须 `false`。
     - 地图物件：有前置“蓄力/隐藏”状态（关着的箱子要打开、静止炮塔要发射、完好建筑要坍塌）时设 `true`；环境常态循环（火把燃烧、旗帜飘动）设 `false`。
   - **`content_aware`（是否用自相关找完美单周期）**：
     - 视频中会**重复多次**的短循环动作（待机、跑、走）设 `true`。
     - 视频中**只执行一次**的动作（攻击、受击、死亡、长施法）设 `false`，即使 `type` 是 `loop`；此时直接等距截取全片。
     - 注意：`subject_type = "map_object"` 时，流水线会强制把 `content_aware` 视为 `false`。
3. **顶层字段**：
   - **`reference_image`**：参考图来源，**同时支持本地绝对路径和 remote URL（http/https，含 CDN 地址）**。填 URL 时预处理会自动下载；若 `need_extract = true`（走主体提取）则**必须**填 URL，本地文件需先上传。
   - **`remove_bg`**：是否对抽帧结果去背。`true` 时产物为透明底序列帧。
   - **`bg_color`**：预处理画布底色，`"white"` 或 `"black"`。图片高亮且动作带高亮效果（闪电、火焰、激光）用 `"black"`；图片偏暗且动作无高亮用 `"white"`；难分辨时默认 `"white"`。

> 底层 API 已完全封装 System Prompt，无需自己编写。`actions[].name` 只填简短动作意图词即可。

配置示例：
```json
{
  "reference_image": "/绝对路径/参考图.png 或 https://cdn.example.com/参考图.png",
  "subject_type": "character",
  "need_extract": true,
  "subject_prompt": "a cute wolf character",
  "remove_bg": false,
  "bg_color": "white",
  "actions": [
    { "name": "idle",   "type": "loop",     "need_pose": false, "content_aware": true  },
    { "name": "run",    "type": "loop",     "need_pose": true,  "content_aware": true  },
    { "name": "attack", "type": "loop",     "need_pose": false, "content_aware": false },
    { "name": "die",    "type": "one-shot", "need_pose": false, "content_aware": false }
  ]
}
```

`name` 字段对比：
- 错误：`"running seamless loop"` / `"walk with first pose"` / `"attack one-shot"`
- 正确：`"running"` / `"walking with shield forward"` / `"heavy spear attack"`

## 2. 分阶段执行与确认 (Step 2，默认模式)

`task_config.json` 准备好后，**默认不要调用 `auto_pipeline.py`**，而是逐阶段执行。下列每个产出 pose / 视频 / 序列帧的检查点都**必须暂停、展示产物、等待用户确认后再继续**。所有路径都落到对应动作目录 `actions/<action_slug>/` 下。每个产新素材的阶段开始前，先按“内置接口与外部口子”规则询问走内置还是外部。

### 2.1 预处理

```bash
python ${SKILL_DIR}/scripts/preprocess.py \
  --input <参考图路径或 CDN URL> \
  --position center \
  --bg_color <white|black> \
  --output ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/normalized/normalized_center.png
```

- `need_extract = true` 时，`--input` 须传 CDN URL（本地文件需先上传），并追加 `--extract_prompt "<subject_prompt>"`。
- 默认主体缩放 `--scale 0.65`，一般无需手动指定。
- 此阶段通常作为内部准备，不强制确认；但若结果明显异常（主体被裁坏、底色不对、主体太小），必须停下让用户确认。
- 多动作复用同一张标准化图时，仍要在各动作目录保留副本，保证目录自包含。

### 2.2 Pose（仅 `need_pose = true`）

**阶段前询问**：本阶段会为动作生成一张起始姿态首帧图，内置走 **Nano2** 生图接口。询问用户是用内置脚本生成，还是用平台方提供的生图工具生成，或直接上传一张 pose 图。

- 内置：调用 `action_generator.py --pose`，把 pose 图保存到 `pose/pose.png`。
- 用平台方提供的生图工具生成：跳过脚本，生成后把 pose 图放到 `pose/pose.png`。
- 上传：跳过脚本，把用户提供的 pose 图放到 `pose/pose.png`。

无论哪种来源，得到 pose 图后都要**暂停**展示（本地路径 / URL），询问是否符合预期。**未确认前不得生成视频。**

### 2.3 视频

**阶段前询问**：本阶段会基于参考图 / pose 图生成一段动作视频，内置走 **Seedance 1.5pro** 生视频接口。询问用户是用内置脚本生成，还是用平台方提供的生图工具自行生成，或直接上传一段视频。

- 内置：生成动作视频，保存到 `video/action.mp4`。
- 用平台方提供的生视频工具生成：跳过脚本，生成后把视频放到 `video/action.mp4`。
- 上传：跳过脚本，把用户提供的视频放到 `video/action.mp4`。


得到视频后**暂停**展示视频 URL 与关键动作说明，询问是否继续抽帧。**未确认前不得抽帧。**

确认继续后，**必须再询问用户想要几乘几（行 × 列）的序列帧**（如 4×4、5×5）。该网格决定抽帧数量 `N = 行 × 列`，并作为 2.4 抽帧的 `-n` 值；打包阶段会按 `ceil(sqrt(N))` 自动排布列数，因此用接近正方形的网格（如 4×4=16、5×5=25）能精确得到该行列布局。

### 2.4 序列帧

**阶段前询问**：本阶段会把视频等距 / 自相关抽帧（可选抠背景），不依赖大模型生图。改阶段无需询问用户，直接进行抽帧与去背景处理

```bash
python ${SKILL_DIR}/scripts/content_aware_extractor.py \
  -i ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/video/action.mp4 \
  -o ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/frames/raw \
  -n <N>
```

- `-n <N>` 取 2.3 中用户确认的行 × 列帧数（未指定时默认 16，即 4×4）。
- `content_aware = true` 时追加 `--content_aware`（自相关抽帧）；否则等距抽帧。
- `remove_bg = true` 时追加 `--remove_bg --bg_output_dir <action_slug>/frames/removed_bg`，去背结果单独保存，**不覆盖** `frames/raw/`。
- raw 与 removed_bg 都需本地保留，供对比和返工。

**单帧重抠（返工个别去背失败的帧）**：无需重新抽帧，可用单帧去背模式只对某一帧重跑去背。`--rebg_image` 与 `-i` 互斥，二选一：

```bash
python ${SKILL_DIR}/scripts/content_aware_extractor.py \
  --rebg_image ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/frames/raw/frame_005.png \
  --rebg_out  ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/frames/removed_bg/frame_005.png
```

- `--rebg_out` 为输出路径；省略时原地覆盖 `--rebg_image`。重抠结果应落回 `frames/removed_bg/` 同名帧，保持与整批去背一致的目录与命名。

### 2.5 最终打包

```bash
python ${SKILL_DIR}/scripts/pack_spritesheet.py \
  -i ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/frames/<raw|removed_bg> \
  -o ./.tmp_spritesheet_<timestamp>/actions/<action_slug>/sheet \
  --action_name <action_slug> \
  --output_basename atlas \
  --max_size 1024
```

产物为 `sheet/atlas.png` + `sheet/atlas.plist`。产物上传到CDN, 并把 CDN 地址写回该动作的 `manifest.json`。
>由于抠背景算法的不完美，可能会导致序列帧中出现背景残影。当用户发现某帧不符合预期时，可以手动调整该帧的抠背景脚本，重新抠背景。直到用户满意后重新打包序列帧

## 3. 最终交付 (Step 3)

1. 汇报最终结果；若有动作生成失败，如实告知被跳过的动作。
2. 展示每个动作目录下的完整本地产物路径（`normalized/`、`pose/`、`video/`、`frames/raw/`、`frames/removed_bg/`、`sheet/atlas.png`、`sheet/atlas.plist`）。
3. 若已上传 CDN，同步展示对应地址。
4. 默认保留整个 `.tmp_spritesheet_<timestamp>/`，不自动清理。
5. 结束任务，等待用户进一步反馈。

## 4. 全自动模式 (Step 4，可选)

**仅当用户明确授权“全自动运行”时**才使用。它会跳过 Step 2 的逐阶段确认，一次性跑完预处理 → 生成 → 抽帧 → 打包 → 上传 CDN：

```bash
python ${SKILL_DIR}/scripts/auto_pipeline.py \
  --config ./.tmp_spritesheet_<timestamp>/task_config.json \
  --output ./.tmp_spritesheet_<timestamp>/
```

该脚本会按 Step 0 的目录结构落盘（每个动作独立打包成 `atlas.png/atlas.plist`，`--max_size` 固定 1024），完整保留所有本地产物，并在结尾打印工作区路径与各动作 CDN 地址。用户未明确授权时，不得调用此脚本。

---

## 附录：动作类型决策表

遇到未列出的动作，按常识类比推理：
- **循环类 (Loop)**：首尾相同、或结束后能回到待机的动作（待机、跑、走等）。
- **单次类 (One-shot)**：首尾不同、结束后回不到待机的动作（受击、死亡等）。

| 动作类别 | 角色典型示例 | 地图物件典型示例 | `type` |
| :--- | :--- | :--- | :--- |
| **循环类 (Loop)** | 待机, 跑步, 行走, 飞行, 攻击, 施法, 跳跃, 受击 | 燃烧, 飘动, 机关运作 | `loop` |
| **单次类 (One-shot)** | 倒地/死亡 | 开箱, 门开启, 建筑坍塌 | `one-shot` |
