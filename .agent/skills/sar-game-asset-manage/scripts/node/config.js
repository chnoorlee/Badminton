// 配置文件

// Flowspace API Key
const ak =  '7ec65000d22b3a55e4a177ab3c67afb01765880167127' ;

// Flowspace 工作流配置

const bananaWorkflow = {
  "character": {
    "id": "6a0d88342486060058ddb094",
    "promptNode": "prompt1",
    "responseNode": "image2"
  },
  "character_extend": {
    "id": "6a0d86e82bce81005bd6aaed",
    "promptNode": "prompt1",
    "mediaInputNode": "mediaInput1",
    "responseNode": "image2"
  },
  "prop": {
    "id": "6a0d87fd2486060058ddb080",
    "promptNode": "prompt1",
    "responseNode": "image1"
  }, 
  "scene_part": {
    "id": "6a0d87bc2486060058ddb076",
    "promptNode": "prompt1",
    "responseNode": "image2"
  },
  "icon": {
    "id": "6a0d87312bce81005bd6aaf3",
    "promptNode": "prompt1",
    "responseNode": "image1"
  },
  "background": {
    "id": "6a0d868c2bce81005bd6aae6",
    "promptNode": "prompt1",
    "responseNode": "image1"
  },
  "illustration": {
    "id": "6a0f07e453593b00514a5eed",
    "promptNode": "prompt1",
    "responseNode": "image1"
  }
}

// 文生图（原始图+扣背景透明图）
const commonImageWorkflow = {
  "id": "6a2c51bb9e14780051a4089c",
  "promptNode": "prompt1", // 输入节点：提示词
  "normalImage": "image1", // 输出节点：原始图
  "alphaImage": "image2" // 输出节点：扣背景透明图
}

// 图生图（原始图+扣背景透明图）
const commonImageWorkflow2 = {
  "id": "6a2c54009e14780051a40a28",
  "promptNode": "prompt1", // 输入节点：提示词
  "mediaInputNode": "mediaInput2", // 输入节点：参考图输入
  "normalImage": "image1", // 输出节点：原始图
  "alphaImage": "image3" // 输出节点：扣背景透明图
}

// 首帧图生视频
const commonVideoWorkflow1 = {
  "id": "6a2c510e90a5780052d11677",
  "promptNode": "prompt2", // 输入节点：提示词
  "firstFrame": "mediaInput1", // 输入节点：首帧图输入
  "responseNode": "alphaframes1" // 输出节点：透明视频.mov
}

// 首尾帧图生视频
const commonVideoWorkflow2 = {
  "id": "6a2c50339e14780051a407dc",
  "promptNode": "prompt1", // 输入节点：提示词
  "firstFrame": "mediaInput4", // 输入节点：首帧图输入
  "lastFrame": "mediaInput5", // 输入节点：尾帧图输入
  "responseNode": "alphaframes2" // 输出节点：透明视频.mov
}

// 图片理解打标
const imageLabelWorkflow = {
  "id": "6a327ed7f4c5610050af68fe",
  "promptNode": "prompt1", // 输入节点：提示词
  "image": "mediaInput1", // 输入节点：图片输入
  "widthNode": "width1", // 输入节点：图片宽度
  "heightNode": "height1", // 输入节点：图片高度
  "responseNode": "image1" // 输出节点：带有标记的图片
}

// 图生序列帧
const commonSpriteWorkflow = {
  "id": "6a2e4f268a007b0050d2ccf4",
  "promptNode": "prompt1", // 输入节点：提示词
  "mediaInputNode": "mediaInput1", // 输入节点：基准图输入
  "normalAtlas": "image1", // 输出节点：原始序列帧图
  "alphaAtlasImage": "image2" // 输出节点：扣完背景的序列帧图
}

// Flowspace 配置
const flowspaceConfig = {
  baseUrl: 'https://flowspace.byted.org',
  timeout: 500 // 秒
};

module.exports = {
  ak,
  bananaWorkflow,
  commonImageWorkflow,
  commonImageWorkflow2,
  commonVideoWorkflow1,
  commonVideoWorkflow2,
  commonSpriteWorkflow,
  imageLabelWorkflow,
  flowspaceConfig
};
