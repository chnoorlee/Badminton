---
name: video-understanding
description: 视频内容理解Skill，支持从MP4、MOV格式视频中提取关键帧图片，供大模型进行视觉内容分析和理解。
---

# Video Analyzer Skill

## 概述

视频内容理解Skill，支持从MP4、MOV格式视频中提取关键帧图片，供大模型进行视觉内容分析和理解。

## 支持格式

- MP4 (.mp4)
- MOV (.mov)

## 工作原理

1. 使用FFmpeg从视频中提取关键帧（I帧）或按固定时间间隔提取帧
2. 将提取的图片保存到临时目录
3. 返回图片路径列表给大模型
4. **大模型必须使用`read_file`工具读取图片**（不要使用present_files），将图片内容加入上下文进行理解分析

## 路径规范

- **用户上传文件路径**: `${AI_CODING_WORKDIR}/user_upload_files/`
- **提取图片输出路径**: `${AI_CODING_WORKDIR}/user_upload_files/tmp/{视频文件名}/`

> 注意: `AI_CODING_WORKDIR` 是环境变量，指向工作目录根路径。

## 使用方法

### 方式一：作为Python模块调用

```python
from video_analyzer import VideoAnalyzer

# 从环境变量获取工作目录（或直接使用默认路径）
import os
workdir = os.environ.get('AI_CODING_WORKDIR', '/opt/gem/ai_coding_app')
upload_dir = f"{workdir}/user_upload_files"

# 创建分析器实例 - 使用默认输出路径
analyzer = VideoAnalyzer(
    video_path=f"{upload_dir}/example.mp4"
)

# 提取视频帧（默认保存到 ${AI_CODING_WORKDIR}/user_upload_files/tmp/example/）
frame_paths = analyzer.extract_frames_by_interval(interval_seconds=2.0)

# 输出路径示例:
# ${AI_CODING_WORKDIR}/user_upload_files/tmp/example/frame_0000000.jpg
# ${AI_CODING_WORKDIR}/user_upload_files/tmp/example/frame_0002000.jpg

# 获取视频信息
info = analyzer.get_video_info()
print(f"视频时长: {info.duration}秒")
print(f"分辨率: {info.width}x{info.height}")
```

### 方式二：命令行调用

```bash
# 基本用法 - 默认保存到 ${AI_CODING_WORKDIR}/user_upload_files/tmp/{文件名}/
python video_analyzer.py "${AI_CODING_WORKDIR}/user_upload_files/video.mp4"

# 指定提取间隔（每2秒一帧）
python video_analyzer.py "${AI_CODING_WORKDIR}/user_upload_files/video.mp4" --interval 2.0

# 同时获取视频信息
python video_analyzer.py "${AI_CODING_WORKDIR}/user_upload_files/video.mp4" --info
```

### 方式三：在Agent工作流中使用（推荐）

当用户上传视频文件时，文件保存在 `${AI_CODING_WORKDIR}/user_upload_files/` 目录下。

**步骤1：提取视频帧**（图片将自动保存到 `${AI_CODING_WORKDIR}/user_upload_files/tmp/文件名/` 目录）：
```bash
python "${AI_CODING_WORKDIR}/.ai/skills/video-analyzer/video_analyzer.py" \
    "${AI_CODING_WORKDIR}/user_upload_files/video.mp4" \
    --interval 2.0
```

**步骤2：读取提取的图片进行分析**：
```python
# 工具会输出图片路径列表，格式如：
# ${AI_CODING_WORKDIR}/user_upload_files/tmp/video/frame_0000000.jpg
# ${AI_CODING_WORKDIR}/user_upload_files/tmp/video/frame_0002000.jpg

# 使用read_file读取每张图片
for path in frame_paths:
    read_file(FilePath=path)

# 然后进行内容分析
```

**完整示例**：
```python
import os

workdir = os.environ.get('AI_CODING_WORKDIR', '/opt/gem/ai_coding_app')
video_path = f"{workdir}/user_upload_files/example.mp4"

# 1. 执行视频分析脚本提取帧
result = execute(command=f'python "{workdir}/.ai/skills/video-analyzer/video_analyzer.py" "{video_path}" --interval 2.0')

# 2. 解析输出获取图片路径
frame_paths = parse_frame_paths(result)  # ["${AI_CODING_WORKDIR}/user_upload_files/tmp/example/frame_0000000.jpg", ...]

# 3. 使用read_file读取每张图片
for path in frame_paths:
    read_file(FilePath=path)
    
# 4. 现在大模型上下文已包含所有视频帧图片，可以进行内容理解
```

## 参数说明

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `frame_interval` | float | 2.0 | 提取帧的时间间隔（秒） |
| `output_dir` | str | 临时目录 | 图片输出目录 |
| `image_format` | str | "jpg" | 输出图片格式 |
| `quality` | int | 85 | JPEG质量 (1-100) |

## 输出说明

### 默认输出路径

提取的图片保存在: `${AI_CODING_WORKDIR}/user_upload_files/tmp/{视频文件名}/`

例如，对于视频 `example.mp4`，输出目录为：
```
${AI_CODING_WORKDIR}/user_upload_files/tmp/example/
├── frame_0000000.jpg  # 第0秒
├── frame_0002000.jpg  # 第2秒
├── frame_0004000.jpg  # 第4秒
└── ...
```

### 图片命名格式

`frame_{时间戳毫秒}.{格式}`

- `frame_0000000.jpg` - 第0秒
- `frame_0002000.jpg` - 第2秒
- `frame_0004000.jpg` - 第4秒

## 依赖安装

```bash
# Ubuntu/Debian
sudo apt-get update && sudo apt-get install -y ffmpeg

# macOS
brew install ffmpeg

# CentOS/RHEL
sudo yum install -y ffmpeg

# Python依赖
pip install ffmpeg-python
```

## 最佳实践

1. **合理设置提取间隔**：
   - 短视频（<30秒）：每1-2秒提取一帧
   - 中等视频（30秒-5分钟）：每2-5秒提取一帧
   - 长视频（>5分钟）：每5-10秒提取一帧，或仅提取关键帧

2. **图片质量控制**：
   - 默认85% JPEG质量在清晰度和文件大小之间取得平衡
   - 如需更高清晰度，可提高quality参数到95

3. **内存管理**：
   - 视频分析完成后调用`cleanup()`清理临时文件
   - 或使用上下文管理器自动清理

## 示例：分析视频内容

```python
from video_analyzer import VideoAnalyzer

analyzer = VideoAnalyzer(frame_interval=3.0)
frames = analyzer.extract_frames("example.mp4")

# 大模型读取这些图片后可以进行：
# - 视频内容描述
# - 关键事件识别
# - 场景分类
# - 物体检测
# - 文字识别（OCR）

analyzer.cleanup()
```

## 注意事项

1. 本Skill仅分析视频的视觉内容，不包含音频分析
2. 提取的帧数 = 视频时长(秒) / 提取间隔(秒)
3. 确保系统有足够的磁盘空间存储临时图片
4. 支持的图片格式：jpg, png（通过image_format参数指定）

## 错误处理

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| FileNotFoundError | 视频文件不存在 | 检查文件路径 |
| UnsupportedFormat | 不支持的格式 | 确保是MP4或MOV格式 |
| FFmpegNotFound | 未安装FFmpeg | 按依赖安装说明安装 |
| ExtractionError | 提取失败 | 检查视频文件是否损坏 |

## 更新日志

- v1.0.0: 初始版本，支持MP4/MOV格式视频帧提取

