# SAR 游戏生成规范

本 reference 承接 **SAR 游戏**（SarNative / Sar Engine）场景的项目初始化、游戏开发 SOP、构建产物与 microapp 主应用集成。`sar_game/` 与 `microapp/` 是同一工作区下的**同级目录**

## 适用边界

- 本 reference 只作用于 SAR 游戏项目代码（`sar_game/`）以及构建产物向 microapp 主应用的集成配置（`microapp/config/component_sar_game.ts`、`microapp/src/components/sar-game/`）
- `sar_game/` 与 `microapp/` 是同级目录（共同父目录为 `<workspace_root>`）
- SAR 游戏项目使用 `yarn` 管理依赖和脚本（SAR CLI 模板约定）

## 读取顺序

1. 先读 `${SKILL_DIR}/references/microapp/microapp.md`，确认 microapp 主项目入口与初始化边界。
2. 读取本文件，确认 SAR 游戏子项目的目录、初始化、构建与集成流程。
3. 完成初始化和入口配置后，按「游戏开发」章节读取对应模板 SOP。
4. 如需服务端能力（排行榜、存档、多人等），再读 `${SKILL_DIR}/references/common/fullstack.md`。

## 使用流程

1. 先确定模板类型：
   - `2d`：默认选择，适用于常规 2D 小游戏开发。
   - `3d`：适用于需要 3D 模型或复杂交互的游戏。
   - 如果无法判断，向用户确认。
2. 再确定设计尺寸：
   - `2d` 默认竖屏 `750x1600`，横屏 `1600x750`。
   - `3d` 默认竖屏 `750x1600`，横屏 `1600x750`。
   - **小程序适配**：不管项目模板和 skill 里写了什么尺寸，在小程序环境下优先默认使用 `750x1600`，如果用户明确给出其他尺寸，按用户值使用。
   - 如果无法判断，向用户确认。

## 项目关系

`sar_game/` 与 `microapp/` 是同级目录，构建后 SAR 游戏产物以 Taro 组件形式集成到 microapp 主应用：

```text
<workspace_root>/
├── microapp/                   # microapp 主应用（pnpm）
│   ├── config/
│   │   ├── index.ts            # 主构建配置，需 wrap withSarGameBuild()
│   │   └── component_sar_game.ts # SAR 构建配置（由 install-sar-game.sh 注入）
│   ├── src/
│   │   ├── components/
│   │   │   └── sar-game/       # SAR 游戏 taro 构建产物（build 后 copy 进来）
│   │   │       ├── index.ts    # 游戏组件入口
│   │   │       └── assets/     # 游戏资源（wasm、纹理等）
│   │   └── pages/
│   │       └── index/
│   │           └── index.tsx   # 主应用页面，import SAR 游戏组件
│   └── package.json
└── sar_game/                   # SAR 游戏项目（独立 yarn 工作区）
    ├── src/                    # 游戏源码
    ├── package.json
    └── yarn.lock
```

## 初始化

工作区中不存在 `microapp/` 和 `sar_game/` 时，使用一键初始化命令，你无需关心内部流程：
```bash
bash "${SKILL_DIR}/init.sh" <workspace_root> --with sar -t <2d|3d> --name <project_name> [--ui-fit-strategy <auto|fitheight|fitwidth>]
```

参数说明：

| 参数 | 必须 | 说明 |
| --- | --- | --- |
| `<workspace_root>` | 是 | 工作区根目录（`microapp/` 和 `sar_game/` 的共同父目录） |
| `-t <template>` | 是 | 模板类型：`2d` / `3d` |
| `--name <name>` | 是 | SAR 项目名称 |
| `--ui-fit-strategy <S>` | 否 | UI 适配策略：`auto` / `fitheight` / `fitwidth`，默认 `auto` |

安装进度日志：`<workspace_root>/microapp/install.log`（可通过 Read 工具查看）。


## 游戏开发

工作区准备就绪后，按模板类型读取对应 SOP 开始游戏开发：

1. 按模板读取对应 SOP：
   - `2d`：`${SKILL_DIR}/references/sargame/2d-sop.md`
   - `3d`：`${SKILL_DIR}/references/sargame/3d-sop.md`
2. 基于选定 SOP 更新 todo，并按对应主链路执行。

**重要**：游戏开发阶段的所有 SAR 相关 skill 脚本和命令，必须在 `sar_game/` 目录下执行，并设置 `NODE_PATH` 指向 `sar_game/node_modules`，确保 SAR skill 的模块解析正确：


```bash
cd <workspace_root>/sar_game
export NODE_PATH="$(pwd)/node_modules"
```

SAR skill（如 `sar-xxx` 等）依赖当前工作目录为 `sar_game/` 且 `NODE_PATH` 指向其 `node_modules/`，否则引擎模块和 skill 依赖解析会出错。

## 构建
SAR 游戏开发完成后，执行构建脚本完成 SAR taro 构建 + 产物拷贝到 microapp：
```bash
bash "${SKILL_DIR}/references/sargame/build-sar-game.sh" <workspace_root> --design-width <W> --design-height <H> [--ui-fit-strategy <auto|fitheight|fitwidth>]
```
脚本完成后，`pnpm dev`（watch 模式）会自动检测到产物变更并热更新，无需手动执行 `pnpm build`。

## 改动流程
SAR 游戏改动后，必须重新执行 `build-sar-game.sh`，才能更新构建产物。使用其他方式构建会出问题。产物拷贝完成后 `pnpm dev` 会自动热更新预览。若 `pnpm dev` 未在运行（10086 端口无监听），需在 `microapp/` 下重新后台启动。

## 素材管理
SAR 游戏的素材管理（序列帧、图片的上传、生成和管理）参考 `sar-game-asset-manage` skill中的处理方式。所有游戏运行时使用的非音频素材，都必须在 `asset-list.json` 中注册，游戏运行时使用的非程序化素材都必须使用cdn资源而不是本地资源。音频素材直接把mp3 url写到代码中即可，无需走`asset-list.json`注册。

## 网络请求规范

游戏中所有网络请求（排行榜、存档等）**必须**通过 `mainScript.ts` 中注入的 `httpClient` 发起，**禁止**直接调用 `fetch`。宿主（Taro 组件）通过 `setGameHttpClient` 注入带鉴权、代理等能力的客户端，游戏脚本只需调用即可：

```typescript
// 请求方法中优先走注入客户端
private async requestJson<T>(path: string, options: GameHttpRequestOptions = {}): Promise<T> {
  if (gameHttpClient) {
    return gameHttpClient<T>(path, options);
  }
  // fallback: 直接 fetch（仅用于本地调试）
  ...
}
```

## 游戏生命周期

游戏组件挂载后自动完成以下生命周期，无需手动触发：

1. **初始化**：SarGame 组件挂载 → 引擎初始化 → `onGameReady` 回调触发（仅表示引擎就绪，**不含资源加载**）。
2. **资源加载**：引擎就绪后自动开始加载 `asset-list.json` 中注册的资源，期间通过 `eventBus` 持续向宿主发射 `sar:resource-progress` 事件报告进度。
3. **加载完成**：全部资源加载完毕后发射 `sar:resource-loaded` 事件，宿主可据此更新 loading 界面。
4. **运行中**：宿主可随时通过 `eventBus.emit('sar:state-change', { state: 'pause' })` 暂停引擎，或 `{ state: 'play' }` 恢复运行（如切后台、弹窗遮挡等场景）。

```text
组件挂载 → 引擎初始化 → onGameReady
                              ↓
                        资源加载开始
                              ↓
              sar:resource-progress（持续）
                              ↓
                   sar:resource-loaded
                              ↓
                     游戏正式运行 ←→ sar:state-change (play/pause)
```

## 宿主通信事件

SarGame 组件通过 `eventBus`（`src/lib/event-bus.ts`）与宿主页面通信，内置以下事件：

| 方向 | 事件名 | 说明 | 数据结构 |
| --- | --- | --- | --- |
| 游戏 → 宿主 | `sar:resource-progress` | 资源加载进度 | `{ assetId: string; loaded: number; total: number }` |
| 游戏 → 宿主 | `sar:resource-loaded` | 全部资源加载完成。注意：**`microapp/src/components/sar-game/index.ts`文件中的`onGameReady` 回调仅仅为游戏初始化完成，不包含资源加载完成** | 无 payload |
| 宿主 → 游戏 | `sar:state-change` | 控制游戏状态 | `{ state: 'play' \| 'pause' }` |

示例：

```typescript
import { eventBus } from '@/lib/event-bus'
// 宿主页面监听资源加载进度
useEffect(() => {
  return eventBus.on('sar:resource-progress', (data) => {
    console.log(`${data.assetId}: ${data.loaded}/${data.total}`)
  })
}, [])

// 宿主页面监听全部资源加载完成
useEffect(() => {
  return eventBus.on('sar:resource-loaded', () => {
    console.log('所有资源加载完成')
  })
}, [])

// 宿主页面控制游戏暂停/恢复
eventBus.emit('sar:state-change', { state: 'pause' })
```
如需新增事件，需要保持事件名的唯一性，事件名的规范，sar引擎内部和宿主页面的事件名要对应
## 校验要求

SAR 游戏场景交付前至少覆盖：

1. **SAR 项目类型检查**：`cd sar_game && yarn typecheck` 通过。
2. **SAR taro 构建**：`yarn build:taro --design-width <W> --design-height <H> --ui-fit-strategy <S>` 成功产出。
3. **产物已复制**：`microapp/src/components/sar-game/` 目录存在且包含构建产物。
4. **配置已注入**：`microapp/config/component_sar_game.ts` 存在，`microapp/config/index.ts` 已 wrap `withSarGameBuild()`。
5. **主应用构建**：`cd microapp && pnpm build` 通过（含 SAR 组件）。
6. **主应用 lint**：`cd microapp && pnpm lint` 通过（`src/components/sar-game/` 已排除）。
7. **禁止运行时检查**：SAR 游戏场景**不要**执行 `pnpm check-runtime-errors`，自动化测试中无法获取带有webgl2的ctx


如果环境、依赖安装或网络导致无法完成校验，交付时明确说明阻塞命令和剩余风险。
