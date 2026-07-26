# 角色多动作序列帧

多动作角色使用同一实体上的 `SpriteRenderer + Animation`；单图集自动播放使用 `SpriteAnimation`。

## 完整 Case

```ts
import { loadAtlas } from '@sar-creator/engine/addon-resource-legacy';
import {
  Animation,
  AnimationEventType,
  AnimationSystem,
  AnimationWrapMode,
  SizeMode,
  SpriteAtlas,
  SpriteRenderer,
  Texture2D,
  UITransform,
} from '@sar-creator/engine/core';
import type {
  AnimationClip,
  AnimationState,
  Entity,
  World,
} from '@sar-creator/engine/core';

interface ActionSpec {
  name: string;
  textureUrl: string;
  plistUrl: string;
  frameRate: number;
  wrapMode: AnimationWrapMode;
  isDefault?: boolean;
}

interface LoadedAction {
  name: string;
  clip: AnimationClip;
  atlas: SpriteAtlas;
  isDefault: boolean;
}

const ACTIONS: readonly ActionSpec[] = [
  {
    name: 'idle',
    textureUrl: 'https://mock.cdn.example/hero/idle.png',
    plistUrl: 'https://mock.cdn.example/hero/idle.plist',
    frameRate: 8,
    wrapMode: AnimationWrapMode.Loop,
    isDefault: true,
  },
  {
    name: 'walk',
    textureUrl: 'https://mock.cdn.example/hero/walk.png',
    plistUrl: 'https://mock.cdn.example/hero/walk.plist',
    frameRate: 12,
    wrapMode: AnimationWrapMode.Loop,
  },
  {
    name: 'attack',
    textureUrl: 'https://mock.cdn.example/hero/attack.png',
    plistUrl: 'https://mock.cdn.example/hero/attack.plist',
    frameRate: 15,
    wrapMode: AnimationWrapMode.Once,
  },
];

async function loadAction(
  world: World,
  spec: ActionSpec,
): Promise<LoadedAction> {
  const image = (
    await world.engine.assetManager.loadImage(spec.textureUrl)
  ) as unknown as HTMLImageElement;
  const texture = new Texture2D(image);
  const sheet = await loadAtlas(spec.plistUrl);
  const atlas = new SpriteAtlas(texture, sheet.keyframeValues);

  if (atlas.frames.length === 0 || spec.frameRate <= 0) {
    throw new Error(`无效的序列帧资源: ${spec.name}`);
  }

  const clip = atlas.createAnimationClip(
    '',
    atlas.frames.length / spec.frameRate,
  );
  clip.name = spec.name;
  clip.wrapMode = spec.wrapMode;

  return {
    name: spec.name,
    clip,
    atlas,
    isDefault: spec.isDefault === true,
  };
}

class CharacterAnimation {
  private current: string | undefined;
  private onceFallback: string | undefined;

  constructor(private readonly animation: Animation) {
    animation.on(AnimationEventType.Finished, this.onFinished);
  }

  playLoop(name: string): void {
    if (!this.onceFallback) {
      this.switchTo(name);
    }
  }

  playOnce(name: string, fallback: string): void {
    if (this.onceFallback) {
      return;
    }
    this.requireState(name);
    this.requireState(fallback);
    this.onceFallback = fallback;
    this.switchTo(name);
  }

  dispose(): void {
    this.animation.off(AnimationEventType.Finished, this.onFinished);
  }

  private switchTo(name: string): void {
    const state = this.requireState(name);
    if (this.current === name && state.isPlaying) {
      return;
    }

    // Animation.play(name) 不会自动停止其他具名 State。
    this.animation.stop();
    this.animation.play(name);
    this.current = name;
  }

  private requireState(name: string): AnimationState {
    const state = this.animation.getState(name);
    if (!state) {
      throw new Error(`动画不存在: ${name}`);
    }
    return state;
  }

  private readonly onFinished = (
    _event: AnimationEventType,
    state: AnimationState,
  ): void => {
    if (state.name !== this.current || !this.onceFallback) {
      return;
    }

    const fallback = this.onceFallback;
    this.onceFallback = undefined;
    this.switchTo(fallback);
  };
}

async function createCharacter(
  world: World,
  parent: Entity,
): Promise<CharacterAnimation> {
  world.addSystem(AnimationSystem);

  const entity = world.createEntity(
    'Hero',
    UITransform,
    SpriteRenderer,
    Animation,
  );
  parent.addChild(entity);

  const renderer = entity.getComponent(SpriteRenderer)!;
  const uiTransform = entity.getComponent(UITransform)!;
  const animation = entity.getComponent(Animation)!;

  renderer.sizeMode = SizeMode.Custom;
  uiTransform.width = 96;
  uiTransform.height = 96;

  const actions = await Promise.all(
    ACTIONS.map((spec) => loadAction(world, spec)),
  );
  actions.forEach(({ clip }) => animation.addClip(clip));

  const defaultAction = actions.find(({ isDefault }) => isDefault);
  if (!defaultAction) {
    throw new Error('缺少默认动作');
  }

  animation.defaultClip = defaultAction.clip;
  renderer.spriteAtlas = defaultAction.atlas;
  renderer.spriteFrame = defaultAction.atlas.frames[0];

  const controller = new CharacterAnimation(animation);
  controller.playLoop(defaultAction.name);
  return controller;
}

const character = await createCharacter(world, stageRoot);

character.playLoop('walk');              // 可每帧调用，不会重启
character.playOnce('attack', 'idle');    // Once 完成后回到 idle
character.dispose();                     // 角色销毁时解除事件
```

## 规则

Clip 名由项目决定，只需在同一 `Animation` 内稳定且唯一。不要给多动作角色添加 `SpriteAnimation`：设置它的 `spriteAtlas` 会清空已有 Clip。SpriteFrame 是离散资源值，切换动作使用 `stop + play`，不使用 `crossFade`。
