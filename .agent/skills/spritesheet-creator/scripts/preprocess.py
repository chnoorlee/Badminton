import argparse
import json
import os
import sys
import io
import requests
from PIL import Image, ImageChops

# 导入 flowspace_api 模块，假设它在同级目录下
try:
    from flowspace_api import DEFAULT_API_KEY, get_workflow_config, run_workflow_sync
except ImportError:
    print("[ERROR] flowspace_api.py not found in the same directory.", file=sys.stderr)
    sys.exit(1)

def extract_subject_via_api(image_url, extract_prompt, api_key):
    """
    调用 Flowspace API 进行主体提取，返回下载好的图片对象
    """
    workflow = get_workflow_config("subject_extract")
    params = {
        workflow["inputs"]["prompt"]: extract_prompt,
        workflow["inputs"]["image"]: image_url,
    }
    
    print(f"[INFO] Subject extraction: {extract_prompt}", file=sys.stderr)
    # 同步调用 API
    node_results = run_workflow_sync(workflow["id"], params, api_key=api_key)
    
    image_data = node_results.get(workflow["output"], {})
    final_url = image_data.get("result") or image_data.get("tosUrl")
    
    if not final_url:
        raise Exception(f"Failed to get output image URL from API result: {image_data}")
        
    # 下载生成的纯白底图
    response = requests.get(final_url)
    response.raise_for_status()
    
    # 返回 PIL Image 对象
    return Image.open(io.BytesIO(response.content))

def process_image(input_path_or_url, output_path=None, position="center", scale=0.65, extract_prompt=None, api_key=DEFAULT_API_KEY, bg_color="white"):
    try:
        # 1. 加载图像 (通过 API 或 本地/URL)
        if extract_prompt:
            # 如果提供了 extract_prompt，则必定通过 API 进行提取，输入必须是 URL
            if not input_path_or_url.startswith(("http://", "https://", "tos://")):
                raise ValueError("When using --extract_prompt, the --input MUST be a valid URL, not a local file path.")
            
            input_image = extract_subject_via_api(input_path_or_url, extract_prompt, api_key)
        else:
            # 直接读取本地文件或假设已经是处理好的图
            if input_path_or_url.startswith(("http://", "https://")):
                 response = requests.get(input_path_or_url)
                 response.raise_for_status()
                 input_image = Image.open(io.BytesIO(response.content))
            else:
                if not os.path.exists(input_path_or_url):
                    raise FileNotFoundError(f"Input file not found: {input_path_or_url}")
                input_image = Image.open(input_path_or_url)
        
        # 统一转为 RGBA，以保留可能存在的透明通道
        input_image = input_image.convert("RGBA")
        
        # 解析背景色
        bg_rgb = (0, 0, 0) if bg_color == "black" else (255, 255, 255)

        # 2. 主体识别 (寻找包围盒 + 生成主体 mask)
        alpha = input_image.split()[-1]
        extrema = alpha.getextrema()
        subject_rgb = input_image.convert("RGB")

        if extrema[0] < 255:
            # 存在透明像素，说明是透明底图，直接根据 Alpha 通道获取包围盒和 mask
            subject_mask = alpha
            bbox = subject_mask.getbbox()
        else:
            # 没有透明像素时，extract workflow 返回的是白底图；否则退回到目标背景色
            source_bg_rgb = (255, 255, 255) if extract_prompt else bg_rgb
            source_bg = Image.new("RGB", subject_rgb.size, source_bg_rgb)
            diff = ImageChops.difference(subject_rgb, source_bg)
            subject_mask = diff.convert("L").point(lambda p: 255 if p > 15 else 0)
            bbox = subject_mask.getbbox()

        if not bbox:
            raise ValueError("Image is completely empty or uniform background.")

        # 3. 裁剪出主体，并贴到目标背景色上
        cropped_subject = subject_rgb.crop(bbox)
        cropped_mask = subject_mask.crop(bbox)
        cropped_image = Image.new("RGB", cropped_subject.size, bg_rgb)
        cropped_image.paste(cropped_subject, (0, 0), cropped_mask)
        
        # 4. 归一化缩放
        canvas_size = 1024
        target_max_size = int(canvas_size * scale)
        
        orig_w, orig_h = cropped_image.size
        # 计算缩放比例，以最大边为基准
        if orig_w > orig_h:
            new_w = target_max_size
            new_h = int((orig_h / orig_w) * target_max_size)
        else:
            new_h = target_max_size
            new_w = int((orig_w / orig_h) * target_max_size)
            
        resized_image = cropped_image.resize((new_w, new_h), Image.Resampling.LANCZOS)
        
        # 5. 动态锚点拼合
        canvas = Image.new("RGB", (canvas_size, canvas_size), bg_rgb)
        
        if position == "bottom":
            # 底部中轴，预留 10% (102px) 的底部安全距离，防穿界
            safe_margin = int(canvas_size * 0.1)
            paste_x = (canvas_size - new_w) // 2
            
            # 当主体高度 + safe_margin 超过了画布高度时，不能强行 paste 到下方，否则顶部会被裁剪
            # 此时我们让它尽可能靠下，但保证顶部不被裁剪 (即 paste_y = 0)
            if new_h + safe_margin > canvas_size:
                paste_y = max(0, canvas_size - new_h)
            else:
                paste_y = canvas_size - new_h - safe_margin
        else:
            # 绝对居中
            paste_x = (canvas_size - new_w) // 2
            paste_y = (canvas_size - new_h) // 2
            
        # 将缩放后的主体粘贴至纯白画布
        canvas.paste(resized_image, (paste_x, paste_y))
        
        # 6. 保存输出
        if output_path is None:
            # 尝试从输入生成输出路径，如果是URL则用默认名
            if input_path_or_url.startswith(("http://", "https://", "tos://")):
                output_path = "subject_normalized.png"
            else:
                base_name, _ = os.path.splitext(input_path_or_url)
                output_path = f"{base_name}_normalized.png"
        else:
            # 确保输出目录存在
            output_dir = os.path.dirname(output_path)
            if output_dir and not os.path.exists(output_dir):
                os.makedirs(output_dir)
                
        canvas.save(output_path, "PNG")
        
        # 7. 返回标准 JSON 结果
        result = {
            "status": "success",
            "output_path": os.path.abspath(output_path),
            "canvas_size": canvas_size,
            "position": position,
            "scale": scale
        }
        print(json.dumps(result))
        
    except Exception as e:
        # 捕获所有异常并返回 JSON，供大模型友好解析
        error_result = {
            "status": "error",
            "msg": str(e)
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Skill Agent Preprocessing Script (Matting & Normalization)")
    parser.add_argument("--input", required=True, help="Absolute/relative path to the input image, OR a URL if using --extract_prompt")
    parser.add_argument("--output", help="Optional absolute or relative path for the output image. If not provided, it will be saved next to the input file.")
    parser.add_argument("--position", choices=["center", "bottom"], default="center", help="Dynamic pivot position: 'center' (default) or 'bottom'")
    parser.add_argument("--scale", type=float, default=0.65, help="Scale ratio of the character relative to the canvas (default 0.65)")
    parser.add_argument("--extract_prompt", help="If provided, will call Flowspace API to extract the subject described by this prompt first.")
    parser.add_argument("--bg_color", choices=["white", "black"], default="white", help="Background color for the canvas: 'white' (default) or 'black'")
    
    args = parser.parse_args()
    
    process_image(args.input, args.output, args.position, args.scale, args.extract_prompt, bg_color=args.bg_color)
