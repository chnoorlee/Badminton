import os
import json
import glob
import argparse
import math
import hashlib
import plistlib
from PIL import Image
import sys

def size_to_plist_string(w, h):
    return f"{{{w},{h}}}"

def rect_to_plist_string(x, y, w, h):
    return f"{{{{{x},{y}}},{{{w},{h}}}}}"

def build_frame_entry(x, y, w, h):
    return {
        "aliases": [],
        "spriteOffset": "{0,0}",
        "spriteSize": size_to_plist_string(w, h),
        "spriteSourceSize": size_to_plist_string(w, h),
        "textureRect": rect_to_plist_string(x, y, w, h),
        "textureRotated": False,
    }

def build_smartupdate_token(frame_keys, image_name, canvas_w, canvas_h):
    digest_source = "|".join(frame_keys + [image_name, str(canvas_w), str(canvas_h)])
    digest = hashlib.md5(digest_source.encode("utf-8")).hexdigest()
    return f"$TexturePacker:SmartUpdate:{digest}:{digest}:{digest}$"

def write_plist(output_path, frames_data, image_name, canvas_w, canvas_h):
    plist_data = {
        "frames": frames_data,
        "metadata": {
            "format": 3,
            "pixelFormat": "RGBA8888",
            "premultiplyAlpha": False,
            "realTextureFileName": image_name,
            "size": size_to_plist_string(canvas_w, canvas_h),
            "smartupdate": build_smartupdate_token(list(frames_data.keys()), image_name, canvas_w, canvas_h),
            "textureFileName": image_name,
        },
    }
    xml_bytes = plistlib.dumps(plist_data, fmt=plistlib.FMT_XML, sort_keys=False)
    xml_bytes = xml_bytes.replace(
        b'<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
        b'<!DOCTYPE plist PUBLIC "-//Apple Computer//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">'
    )
    with open(output_path, "wb") as f:
        f.write(xml_bytes)

def pack_spritesheet(input_dirs, output_dir, max_texture_size=4096, verbose=False, split_actions=False, action_name_override=None, output_basename="spritesheet"):
    """
    将多个动作的序列帧打包成一张大 SpriteSheet，并生成 TexturePacker 风格的 plist。
    如果 split_actions 为 True，则每个动作单独生成一张图和一个 plist。
    """
    actions = {}
    
    # 1. 扫描输入目录
    for d in input_dirs:
        if not os.path.isdir(d):
            if verbose:
                print(f"Warning: Directory not found - {d}")
            continue
            
        # 以目录名作为动作名
        action_name = action_name_override if action_name_override and len(input_dirs) == 1 else os.path.basename(os.path.normpath(d))
        # 匹配 frame_*.png 并排序
        frames = sorted(glob.glob(os.path.join(d, "frame_*.png")))
        if frames:
            actions[action_name] = frames
            
    if not actions:
        print("Error: 未在指定目录中找到任何序列帧 (frame_*.png)。")
        return

    # 确保输出目录存在
    os.makedirs(output_dir, exist_ok=True)
    
    if split_actions:
        if verbose:
            print("--- 独立打包模式 (Split Actions) ---")
            
        generated_files = []
        for action_name, frames in actions.items():
            total_frames = len(frames)
            max_cols = math.ceil(math.sqrt(total_frames))
            num_rows = math.ceil(total_frames / max_cols)
            
            with Image.open(frames[0]) as first_img:
                orig_w, orig_h = first_img.size
                
            scale_w = max_texture_size / (max_cols * orig_w)
            scale_h = max_texture_size / (num_rows * orig_h)
            scale = min(1.0, scale_w, scale_h)
            
            target_w = int(orig_w * scale)
            target_h = int(orig_h * scale)
            canvas_w = max_cols * target_w
            canvas_h = num_rows * target_h
            
            canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
            output_image_path = os.path.join(output_dir, f"{action_name}.png")
            output_plist_path = os.path.join(output_dir, f"{action_name}.plist")
            frames_data = {}
            
            for i, frame_path in enumerate(frames):
                r = i // max_cols
                c = i % max_cols
                with Image.open(frame_path) as img:
                    img = img.convert("RGBA")
                    if scale < 1.0:
                        img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
                    
                    x = c * target_w
                    y = r * target_h
                    canvas.paste(img, (x, y), mask=img)
                    
                    frame_key = f"{action_name}_{i:03d}.png"
                    frames_data[frame_key] = build_frame_entry(x, y, target_w, target_h)
            
            canvas.save(output_image_path)
            write_plist(output_plist_path, frames_data, os.path.basename(output_image_path), canvas_w, canvas_h)
                
            generated_files.append({"action": action_name, "image": output_image_path, "plist": output_plist_path})
            
            if verbose:
                print(f"打包动作 [{action_name}] -> {output_image_path}")
                
        if not verbose:
            print(json.dumps({
                "status": "success",
                "mode": "split",
                "files": generated_files
            }))
        return

    # 默认模式：打包成一张大图
    output_image_path = os.path.join(output_dir, f"{output_basename}.png")
    output_plist_path = os.path.join(output_dir, f"{output_basename}.plist")

    # 2. 统计网格结构
    num_rows = len(actions)
    max_cols = max(len(frames) for frames in actions.values())
    
    # 读取第一张图获取原图尺寸
    first_frame_path = actions[list(actions.keys())[0]][0]
    with Image.open(first_frame_path) as first_img:
        orig_w, orig_h = first_img.size
        
    if verbose:
        print(f"原图单帧尺寸: {orig_w}x{orig_h}")
        print(f"网格布局: {max_cols} 列 x {num_rows} 行")
    
    # 3. 计算自适应缩放比例
    scale_w = max_texture_size / (max_cols * orig_w)
    scale_h = max_texture_size / (num_rows * orig_h)
    
    # 取两者较小值，如果原图不超限则不放大 (scale最大为1.0)
    scale = min(1.0, scale_w, scale_h)
    
    target_w = int(orig_w * scale)
    target_h = int(orig_h * scale)
    
    canvas_w = max_cols * target_w
    canvas_h = num_rows * target_h
    
    if verbose:
        print(f"缩放比例: {scale:.4f}")
        print(f"目标单帧尺寸: {target_w}x{target_h}")
        print(f"最终大图尺寸: {canvas_w}x{canvas_h}")
    
    # 4. 创建画布与 plist 骨架
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    frames_data = {}
    
    # 5. 循环缩放并粘贴每一帧
    row = 0
    for action_name, frames in actions.items():
        for col, frame_path in enumerate(frames):
            with Image.open(frame_path) as img:
                # 确保图像转换为 RGBA 模式以保留和处理 Alpha 通道
                img = img.convert("RGBA")
                if scale < 1.0:
                    img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
                
                x = col * target_w
                y = row * target_h
                # 使用 img 作为 mask 粘贴，确保半透明区域正确叠加
                canvas.paste(img, (x, y), mask=img)
                
                frame_key = f"{action_name}_{col:03d}.png"
                frames_data[frame_key] = build_frame_entry(x, y, target_w, target_h)
        row += 1
        
    # 6. 保存输出文件
    canvas.save(output_image_path)
    write_plist(output_plist_path, frames_data, os.path.basename(output_image_path), canvas_w, canvas_h)
        
    if verbose:
        print(f"打包完成！\n图片已保存至: {output_image_path}\nPLIST已保存至: {output_plist_path}")
    else:
        print(json.dumps({
            "status": "success",
            "image_path": os.path.abspath(output_image_path),
            "plist_path": os.path.abspath(output_plist_path),
            "size": {"w": canvas_w, "h": canvas_h},
            "scale": scale
        }))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="SpriteSheet Packager Script")
    parser.add_argument("-i", "--input_dirs", nargs='+', required=True, help="List of input directories containing frames (e.g., -i dir1 dir2)")
    parser.add_argument("-o", "--output_dir", required=True, help="Output directory to save spritesheet.png and spritesheet.plist")
    parser.add_argument("--max_size", type=int, default=4096, help="Maximum allowed width or height for the output texture (default: 4096)")
    parser.add_argument("--verbose", action="store_true", help="Print detailed debug logs instead of JSON output")
    parser.add_argument("--split_actions", action="store_true", help="Pack each action into its own independent SpriteSheet")
    parser.add_argument("--action_name", help="Override action name when packing a single action directory")
    parser.add_argument("--output_basename", default="spritesheet", help="Base filename for non-split output, without extension")
    
    args = parser.parse_args()
    
    pack_spritesheet(args.input_dirs, args.output_dir, args.max_size, args.verbose, args.split_actions, args.action_name, args.output_basename)
