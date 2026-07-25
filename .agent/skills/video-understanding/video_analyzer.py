
#!/usr/bin/env python3
"""
视频内容分析工具
支持从MP4、MOV格式视频中提取关键帧，用于大模型理解视频内容
"""

import os
import sys
import argparse
import subprocess
import json
from pathlib import Path
from typing import List, Dict, Optional
from dataclasses import dataclass, asdict


@dataclass
class VideoInfo:
    """视频信息数据类"""
    filename: str
    duration: float  # 视频时长（秒）
    width: int
    height: int
    fps: float
    total_frames: int
    format: str


@dataclass
class ExtractedFrame:
    """提取的帧信息数据类"""
    timestamp: float  # 时间戳（秒）
    frame_number: int
    filepath: str     # 图片路径


class VideoAnalyzer:
    """视频分析器类"""
    
    SUPPORTED_FORMATS = ['.mp4', '.mov', '.MOV', '.MP4']
    
    def __init__(self, video_path: str, output_dir: Optional[str] = None):
        self.video_path = Path(video_path)
        if not self.video_path.exists():
            raise FileNotFoundError(f"视频文件不存在: {video_path}")
        
        if self.video_path.suffix not in self.SUPPORTED_FORMATS:
            raise ValueError(f"不支持的格式: {self.video_path.suffix}, 仅支持: {self.SUPPORTED_FORMATS}")
        
        # 设置输出目录
        if output_dir:
            self.output_dir = Path(output_dir)
        else:
            # 从环境变量获取工作目录，默认保存到 ${AI_CODING_WORKDIR}/user_upload_files/tmp/{文件名}/
            workdir = os.environ.get('AI_CODING_WORKDIR', '/opt/gem/ai_coding_app')
            base_tmp_dir = Path(f"{workdir}/user_upload_files/tmp")
            self.output_dir = base_tmp_dir / self.video_path.stem
        
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.video_info: Optional[VideoInfo] = None
        self.extracted_frames: List[ExtractedFrame] = []
    
    def _run_ffmpeg_command(self, cmd: List[str]) -> subprocess.CompletedProcess:
        """运行ffmpeg命令"""
        try:
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                check=True
            )
            return result
        except subprocess.CalledProcessError as e:
            raise RuntimeError(f"FFmpeg命令执行失败: {e.stderr}")
    
    def get_video_info(self) -> VideoInfo:
        """获取视频基本信息"""
        cmd = [
            'ffprobe',
            '-v', 'error',
            '-select_streams', 'v:0',
            '-show_entries', 'stream=width,height,r_frame_rate',
            '-show_entries', 'format=duration',
            '-of', 'json',
            str(self.video_path)
        ]
        
        result = self._run_ffmpeg_command(cmd)
        data = json.loads(result.stdout)
        
        # 解析帧率（可能是分数形式如 "30/1"）
        fps_str = data['streams'][0]['r_frame_rate']
        if '/' in fps_str:
            num, den = map(float, fps_str.split('/'))
            fps = num / den if den != 0 else 0
        else:
            fps = float(fps_str)
        
        duration = float(data['format']['duration'])
        width = int(data['streams'][0]['width'])
        height = int(data['streams'][0]['height'])
        total_frames = int(duration * fps)
        
        self.video_info = VideoInfo(
            filename=self.video_path.name,
            duration=duration,
            width=width,
            height=height,
            fps=fps,
            total_frames=total_frames,
            format=self.video_path.suffix.lower()
        )
        
        return self.video_info
    
    def extract_frames_by_interval(
        self, 
        interval: float = 1.0,
        max_frames: Optional[int] = None,
        resize: Optional[tuple] = None
    ) -> List[ExtractedFrame]:
        """
        按时间间隔提取视频帧
        
        Args:
            interval: 提取间隔（秒），默认1秒
            max_frames: 最大提取帧数，默认None表示不限制
            resize: 调整图片大小 (width, height)，默认None表示保持原尺寸
        
        Returns:
            提取的帧信息列表
        """
        if not self.video_info:
            self.get_video_info()
        
        self.extracted_frames = []
        
        # 计算要提取的时间点
        timestamps = []
        t = 0.0
        while t < self.video_info.duration:
            timestamps.append(t)
            t += interval
        
        # 限制最大帧数
        if max_frames and len(timestamps) > max_frames:
            # 均匀采样
            step = len(timestamps) / max_frames
            timestamps = [timestamps[int(i * step)] for i in range(max_frames)]
        
        print(f"开始提取 {len(timestamps)} 帧，间隔 {interval}秒...")
        
        for i, ts in enumerate(timestamps):
            frame_number = int(ts * self.video_info.fps)
            output_filename = f"frame_{i:04d}_{ts:.3f}s.jpg"
            output_path = self.output_dir / output_filename
            
            # 构建ffmpeg命令
            cmd = [
                'ffmpeg',
                '-ss', str(ts),
                '-i', str(self.video_path),
                '-vframes', '1',
                '-q:v', '2',  # 高质量
                '-y'  # 覆盖已存在的文件
            ]
            
            # 添加resize参数
            if resize:
                cmd.extend(['-vf', f'scale={resize[0]}:{resize[1]}'])
            
            cmd.append(str(output_path))
            
            try:
                self._run_ffmpeg_command(cmd)
                self.extracted_frames.append(ExtractedFrame(
                    timestamp=ts,
                    frame_number=frame_number,
                    filepath=str(output_path.absolute())
                ))
                print(f"  提取帧 {i+1}/{len(timestamps)}: {ts:.3f}s")
            except Exception as e:
                print(f"  提取帧失败 {ts:.3f}s: {e}")
        
        print(f"完成！共提取 {len(self.extracted_frames)} 帧")
        return self.extracted_frames
    
    def extract_keyframes(
        self,
        max_frames: int = 20,
        resize: Optional[tuple] = None
    ) -> List[ExtractedFrame]:
        """
        智能提取关键帧（均匀分布在视频中）
        
        Args:
            max_frames: 最大提取帧数，默认20
            resize: 调整图片大小 (width, height)，默认None表示保持原尺寸
        
        Returns:
            提取的帧信息列表
        """
        if not self.video_info:
            self.get_video_info()
        
        # 根据视频时长计算合适的间隔
        interval = self.video_info.duration / max_frames
        
        return self.extract_frames_by_interval(
            interval=interval,
            max_frames=max_frames,
            resize=resize
        )
    
    def get_result_json(self) -> str:
        """获取分析结果的JSON字符串"""
        result = {
            "video_info": asdict(self.video_info) if self.video_info else None,
            "output_directory": str(self.output_dir.absolute()),
            "extracted_frames": [
                {
                    "timestamp": f.timestamp,
                    "frame_number": f.frame_number,
                    "filepath": f.filepath
                }
                for f in self.extracted_frames
            ],
            "total_extracted": len(self.extracted_frames)
        }
        return json.dumps(result, ensure_ascii=False, indent=2)
    
    def save_result(self, output_file: Optional[str] = None):
        """保存分析结果到JSON文件"""
        if not output_file:
            output_file = self.output_dir / "analysis_result.json"
        
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(self.get_result_json())
        
        print(f"结果已保存: {output_file}")


def main():
    parser = argparse.ArgumentParser(description='视频内容分析工具')
    parser.add_argument('video_path', help='视频文件路径')
    parser.add_argument('-o', '--output', help='输出目录')
    parser.add_argument('-m', '--max-frames', type=int, default=20, 
                        help='最大提取帧数（默认20）')
    parser.add_argument('-i', '--interval', type=float, 
                        help='提取间隔（秒），优先于max-frames')
    parser.add_argument('--width', type=int, help='输出图片宽度')
    parser.add_argument('--height', type=int, help='输出图片高度')
    parser.add_argument('--save-json', action='store_true', 
                        help='保存结果为JSON文件')
    
    args = parser.parse_args()
    
    try:
        analyzer = VideoAnalyzer(args.video_path, args.output)
        
        # 获取视频信息
        info = analyzer.get_video_info()
        print(f"\n视频信息:")
        print(f"  文件名: {info.filename}")
        print(f"  时长: {info.duration:.2f}秒")
        print(f"  分辨率: {info.width}x{info.height}")
        print(f"  帧率: {info.fps:.2f}")
        print(f"  总帧数: {info.total_frames}")
        print(f"  格式: {info.format}")
        
        # 设置resize参数
        resize = None
        if args.width or args.height:
            # 如果只有一个维度，按原比例计算另一个
            if args.width and args.height:
                resize = (args.width, args.height)
            elif args.width:
                ratio = args.width / info.width
                resize = (args.width, int(info.height * ratio))
            else:
                ratio = args.height / info.height
                resize = (int(info.width * ratio), args.height)
        
        # 提取帧
        if args.interval:
            frames = analyzer.extract_frames_by_interval(
                interval=args.interval,
                resize=resize
            )
        else:
            frames = analyzer.extract_keyframes(
                max_frames=args.max_frames,
                resize=resize
            )
        
        # 输出结果JSON
        print("\n" + analyzer.get_result_json())
        
        # 保存结果
        if args.save_json:
            analyzer.save_result()
        
    except Exception as e:
        print(f"错误: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()

