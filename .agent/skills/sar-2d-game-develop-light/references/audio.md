# Audio

## 一、BGM / 音效（引擎 AudioSystem + mp3）

统一使用 SAR 引擎 `AudioSystem` 播放 mp3 音频，短音效与 BGM 走同一套接口。每个音频对应一个独立 entity，统一挂在 `mainStageCamera` 下。

### 1.1 初始化音频系统

在 World 中注册 `AudioSystem`，并在相机实体上添加一个 `AudioListener`，全场景只需一个：

```typescript
import { AudioListener, AudioSystem } from '@sar-creator/engine/addon-audio';

this.world.addSystem(AudioSystem);
this.cameraEntity.addComponent(AudioListener);
```

### 1.2 加载：createAudio + AudioClip + AudioSource

通过 `Environment.createAudio()` 创建平台兼容的音频元素，再用它构造 `AudioClip` 并挂到实体的 `AudioSource` 上：

```typescript
import { Environment } from '@sar-creator/engine/core';
import { AudioClip, AudioSource } from '@sar-creator/engine/addon-audio';

const audioElement = Environment.createAudio();
audioElement.src = audioUrl;

const audioSource = entity.addComponent(AudioSource);
audioSource.clip = new AudioClip(audioElement);
audioSource.loop = true;
audioSource.volume = 0.8;
```

设置 `src` / `clip` 后，底层平台会**异步**准备音频；创建 `AudioClip` 并不等于可以立即播放。

### 1.3 加载完成事件与自动播放

`AudioSource` 没有独立的 `onload`，音频准备完成的信号是状态变为 `AudioStatus.Ready`：

- **首选**：直接把 `playOnLoad = true` 交给引擎，`AudioSystem` 会在 `Ready` 后自动调用 `play()`
- **附加**：通过监听 `AudioSourceEvent.StatusChanged` 感知 `Ready`，用于触发额外副作用（例如启动非循环音效的自动销毁定时器、埋点等），播放本身仍由 `playOnLoad` 完成

```typescript
import { AudioSourceEvent, AudioStatus } from '@sar-creator/engine/addon-audio';

audioSource.clip = new AudioClip(audioElement);
audioSource.playOnLoad = true;

const handleStatusChanged = (status: AudioStatus): void => {
  if (status !== AudioStatus.Ready) {
    return;
  }
  audioSource.off(AudioSourceEvent.StatusChanged, handleStatusChanged);
  // 例如：安排非循环音频的自动销毁
};

if (audioSource.status === AudioStatus.Ready) {
  // 已经就绪：直接触发 Ready 分支
} else {
  audioSource.on(AudioSourceEvent.StatusChanged, handleStatusChanged);
}
```

要点：
- 监听前先检查 `audioSource.status`，可能已经进入 `Ready`
- 收到 `Ready` 后要主动 `off`，避免重复触发
- 组件销毁 / 切场景前也要 `off`，防止悬挂回调
- 需要用户手势的场景（例如 Web BGM）不能只靠 `playOnLoad`，需要在手势回调里再调 `play()`

### 1.4 播放控制

```typescript
audioSource.play();
audioSource.pause();
audioSource.stop();

audioSource.loop = true;
audioSource.volume = 0.8;
audioSource.mute = false;
```

浏览器 / 小程序宿主通常禁止未经用户手势的自动播放：BGM 若无法自动响，应在首次点击 / 触摸事件内触发 `play()`。

### 1.5 playOnLoad 与手动兜底

默认统一采用 `playOnLoad = true`（推荐路径）：

```typescript
audioSource.clip = new AudioClip(audioElement);
audioSource.playOnLoad = true;
```

`AudioSystem` 会在音频状态变为 `Ready` 后自动调用 `play()`，仍受目标平台的自动播放策略限制。若首次响不了（例如 Web 未获得用户手势），可在首次点击回调内再显式 `audioSource.play()` 作为兜底。

### 1.6 AudioTrack 封装参考

模板 [sound-manager.ts](file:///Users/bytedance/sar-workspace/sar-creator-next/packages/template-2d/src/game-code/common/sound-manager.ts) 中的 `AudioTrack` 已经实现「`playOnLoad` 自动播放 + `Ready` 事件驱动自动销毁」的完整流程，可直接沿用：

```typescript
class AudioTrack {
  private isReady = false;
  private readonly statusHandler: (status: AudioStatus) => void;

  constructor(/* ... */) {
    // ...
    this.source.playOnLoad = true;

    this.statusHandler = (status): void => {
      if (status === AudioStatus.Ready) this.onReady();
    };
    if (this.source.status === AudioStatus.Ready) {
      this.onReady();
    } else {
      this.source.on(AudioSourceEvent.StatusChanged, this.statusHandler);
    }
  }

  private onReady(): void {
    if (this.isReady) return;
    this.isReady = true;
    this.source.off(AudioSourceEvent.StatusChanged, this.statusHandler);
    this.scheduleAutoDestroy(); // 非循环 mp3 按 duration 自动销毁
  }
}
```

### 1.7 关键规则

- 用 `Environment.createAudio()` 创建 audio 元素；不要 `new Audio()` 或直接操作 `HTMLAudioElement`
- 每个音频创建独立子 entity（`parent.createChild(AudioSource)`），挂在 camera 下
- **默认走 `playOnLoad = true`**，由引擎在 `AudioStatus.Ready` 后自动播放；如需附加副作用（自动销毁等），监听 `AudioSourceEvent.StatusChanged` 观察 `Ready` 即可，不要抢占播放
- 非循环短音效播完要销毁对应 entity；模板 `AudioTrack` 在 `Ready` 之后按 mp3 `duration` 定时销毁
- 循环 BGM 不做自动销毁，重开或切场景时显式 `stop()` + 销毁 entity，并在 `destroy` 前 `off` 掉状态回调
- `AudioListener` 全场景只需一个，挂在相机上（模板已默认处理）
- 不要引入 Tone.js / WebAudio 实时合成方案，所有音效走 mp3

---

## 二、资源契约

- 所有 mp3 素材必须在 `src/game-art/asset-list.json` 中以 `type: "mp3"` 注册，字段包含 `id`、`description`、`type`、`uri`、`duration`（单位 s）
- 运行时通过 `SoundManager.playMp3(parent, id, loop)` 按 id 检索资源，禁止把 mp3 URL 直接硬编码在业务代码里
- `duration` 用于非循环音频的自动清理定时；循环 BGM 也建议填写真实时长，便于统一管理
