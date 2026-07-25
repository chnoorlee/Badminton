const bananaPromptTemplates = {
  character: `
[prompt]
[game_art_style]
宽高比[width:height]
单个角色居中展示，角色轮廓完整清晰，角色尽可能铺满画面。
这是用于后续抠图的单体素材，不是场景图，不是海报，不是带环境的插画。
背景必须为纯黑色纯色平面，不能有渐变、光晕、体积光、烟雾、阴影、地面、墙面、天空、景深、反射、材质背景或任何环境元素。
不要添加背景特效，不要添加陪体，不要添加装饰性前景或后景，不要出现可读文字、logo、水印。
  `,

  character_extend: `
[prompt]
[game_art_style]
宽高比[width:height]
单个角色居中展示，角色轮廓完整清晰，角色尽可能铺满画面。
这是用于后续抠图的单体素材，不是场景图，不是海报，不是带环境的插画。
背景必须为纯黑色纯色平面，不能有渐变、光晕、体积光、烟雾、阴影、地面、墙面、天空、景深、反射、材质背景或任何环境元素。
不要添加背景特效，不要添加陪体，不要添加装饰性前景或后景，不要出现可读文字、logo、水印。
  `,

  prop: `
[prompt]
[game_art_style]
宽高比[width:height]
单个主体居中展示，主体轮廓完整清晰，尽可能铺满画面。
这是用于后续抠图的单体素材，不是场景图，不是海报，不是带环境的插画。
背景必须为纯黑色纯色平面，不能有渐变、光晕、体积光、烟雾、阴影、地面、墙面、天空、景深、反射、材质背景或任何环境元素。
不要添加背景特效，不要添加陪体，不要添加装饰性前景或后景，不要出现可读文字、logo、水印。
  `,

  scene_part: `
[prompt]
[game_art_style]
宽高比[width:height]
单个主体居中展示，主体轮廓完整清晰，尽可能铺满画面。
这是用于后续抠图的单体素材，不是场景图，不是海报，不是带环境的插画。
背景必须为纯黑色纯色平面，不能有渐变、光晕、体积光、烟雾、阴影、地面、墙面、天空、景深、反射、材质背景或任何环境元素。
不要添加背景特效，不要添加陪体，不要添加装饰性前景或后景，不要出现可读文字、logo、水印。
  `,

  icon: `
[prompt]
[game_art_style]
宽高比[width:height]
单个图标居中展示，图标轮廓完整清晰，图标尽可能铺满画面。
这是用于后续抠图的单体素材，不是场景图，不是海报，不是带环境的插画。
背景必须为纯黑色纯色平面，不能有渐变、光晕、体积光、烟雾、阴影、地面、墙面、天空、景深、反射、材质背景或任何环境元素。
不要添加背景特效，不要添加陪体，不要添加装饰性前景或后景，不要出现可读文字、logo、水印。
  `,

  illustration: `
[prompt]
[game_art_style]
宽高比[width:height]
构图要求：
- 内容填满画面，凸显需要强调的内容
- 正面视角，无倾斜，无极端透视
质量要求：
- 高分辨率，纹理清晰
- 背景层次微妙，不喧宾夺主，远近层次柔和过渡
限制条件（必须遵守）：
- 无杂乱或繁忙图案，避免高频噪点
  `,

  background: `
[prompt]
[game_art_style]
宽高比[width:height]
构图要求：
- 内容填满画面，以远景背景的形式呈现，弱化单个元素存在感，整体氛围优先
- 正面视角，无倾斜，无极端透视
- 画面元素远景化、低视觉权重、分布克制，不要前景主体贴近镜头
- 中央预留大面积空白区域用于承载玩法或叙事信息，避免中心区域被复杂元素占满
质量要求：
- 高分辨率，纹理清晰，轻微颗粒感，中等对比度，无刺眼高光
- 背景层次微妙，不喧宾夺主，远近层次柔和过渡
限制条件（必须遵守）：
- 无角色、无面部、无手部、无动物
- 无可读文字、无字母、无标志、无水印、无签名、无二维码
- 中央无杂乱或繁忙图案，避免高频噪点
- 不要强化单一物体轮廓，不要出现近景大物件抢占视线
  `,
};

function buildBananaPrompt({ usage, prompt, gameArtStyle, size }) {
  const template = bananaPromptTemplates[usage];

  if (!template) {
    throw new Error(`No banana template found for usage: ${usage}`);
  }

  const [width, height] = size || [];
  const sizeStr = width && height ? `${width}:${height}` : '';

  // 模板只接收当前标准字段 asset.prompt，不再兼容 prompt_params.prompt。
  return template
    .replace(/\[prompt\]/g, prompt || '')
    .replace(/\[game_art_style\]/g, gameArtStyle || '')
    .replace(/\[width:height\]/g, sizeStr);
}

module.exports = {
  buildBananaPrompt,
  generateBananaPrompt: (usage, prompt, gameArtStyle, width, height) =>
    buildBananaPrompt({ usage, prompt, gameArtStyle, size: [width, height] }),
};
