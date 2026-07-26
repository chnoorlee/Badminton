import cv2
import numpy as np
import argparse
import os
import math
import json
import requests
import time
import concurrent.futures
import subprocess
from flowspace_api import DEFAULT_API_KEY, UPLOAD_API, UPLOAD_OWNER, WORKFLOW_CALL_API, WORKFLOW_TASK_API, get_workflow_config

def upload_to_cdn(image_path, owner=UPLOAD_OWNER):
    """上传本地图片到 Flowspace CDN"""
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Cannot upload: {image_path} not found.")

    with open(image_path, 'rb') as f:
        files = {'file': (os.path.basename(image_path), f, 'image/png')}
        data = {'owner': owner}
        response = requests.post(UPLOAD_API, data=data, files=files, timeout=15)
        response.raise_for_status()
        res_data = response.json()
        url = res_data.get("url")
        if not url:
            raise ValueError(f"Upload API response missing 'url': {res_data}")
        return url

def remove_background(image_path, output_path=None, max_retries=3, timeout=180, verbose=False):
    """上传图片 -> 调用去背 API -> 输出透明图片 (支持超时与重试)"""
    workflow = get_workflow_config("bg_remove")
    output_path = output_path or image_path
    for attempt in range(max_retries + 1):
        try:
            cdn_url = upload_to_cdn(image_path, owner=UPLOAD_OWNER)

            payload = {
                "workflowId": workflow["id"],
                "apiKey": DEFAULT_API_KEY,
                "params": {
                    workflow["inputs"]["image"]: cdn_url
                }
            }
            res = requests.post(WORKFLOW_CALL_API, json=payload, timeout=10).json()
            if res.get("code") != 200:
                raise Exception(f"Failed to call workflow: {res}")
            task_id = res.get("data", {}).get("taskId")
            if not task_id:
                raise Exception(f"Failed to get taskId: {res}")
                
            start_time = time.time()
            final_url = None
            poll_count = 0
            
            while True:
                if time.time() - start_time > timeout:
                    raise TimeoutError(f"Background removal polling timed out after {timeout}s")

                task_res = requests.get(WORKFLOW_TASK_API, params={"id": task_id}, timeout=10).json()
                poll_count += 1
                status = task_res.get("data", {}).get("result", {}).get("status", "")
                
                if verbose:
                    print(f"[DEBUG BG_RM] image: {os.path.basename(image_path)}, task_id: {task_id}, status: {status}")

                if status == "done":
                    node_results = task_res.get("data", {}).get("result", {}).get("nodeResults", {})
                    # 获取结果节点 (此处保留动态配置)
                    image_data = node_results.get(workflow["output"], {})
                    if verbose:
                        print(f"[DEBUG BG_RM] image: {os.path.basename(image_path)}, task_id: {task_id} done, image_data: {image_data}")
                    final_url = image_data.get("result") or image_data.get("tosUrl")
                    if not final_url:
                        raise Exception(f"Background removal failed, no result URL found in {workflow['output']}. Node data: {image_data}")
                    break
                elif status in ["failed", "error", "canceled"]:
                    raise Exception(f"Task failed: {task_res}")
                time.sleep(2)

            response = requests.get(final_url, timeout=15)
            response.raise_for_status()

            output_dir = os.path.dirname(output_path)
            if output_dir:
                os.makedirs(output_dir, exist_ok=True)

            with open(output_path, 'wb') as f:
                f.write(response.content)
                
            return # 成功，退出重试循环
            
        except Exception as e:
            print(f"[WARN] Background removal attempt {attempt + 1} failed for {os.path.basename(image_path)}: {e}")
            if attempt < max_retries:
                time.sleep(2)
            else:
                raise Exception(f"Background removal failed after {max_retries + 1} attempts for {os.path.basename(image_path)}. Last error: {e}")

def calculate_mse(imageA, imageB):
    """
    计算两张图片之间的均方误差 (Mean Squared Error)。
    数值越大，说明两张图片差异越大。
    为了提高速度，我们可以先将图片转换为灰度图，或者直接在彩色图上计算。
    这里为了极致性能，采用灰度图计算。
    """
    err = np.sum((imageA.astype(np.float64) - imageB.astype(np.float64)) ** 2)
    err /= float(imageA.shape[0] * imageA.shape[1])
    return err

def extract_content_aware_frames(video_path, output_dir, target_frame_count=16, verbose=False, content_aware=False, remove_bg=False, max_workers=8, bg_output_dir=None):
    """
    提取视频关键帧。
    - 如果 content_aware 为 True，则使用基于内容差异感知的自相关算法提取完美循环。
    - 如果 content_aware 为 False，则直接在整个视频长度内进行等距抽帧。
    """
    if not os.path.exists(video_path):
        print(f"Error: Video file '{video_path}' not found.")
        return

    os.makedirs(output_dir, exist_ok=True)
    
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print("Error: Could not open video.")
        return

    # 1. 遍历视频，提取所有帧 (如果 content_aware 为 True，同时计算速度曲线)
    if verbose:
        print(f"Step 1: Reading video frames (Content Aware: {content_aware})...")
    frames = []
    gray_frames = []
    velocities = []
    
    ret, first_frame = cap.read()
    if not ret:
        print("Error: Video is empty.")
        return
        
    frames.append(first_frame)
    if content_aware:
        first_gray = cv2.cvtColor(first_frame, cv2.COLOR_BGR2GRAY)
        gray_frames.append(first_gray)
        velocities.append(0.0)
        prev_gray = first_gray
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
            
        frames.append(frame)
        if content_aware:
            curr_gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            gray_frames.append(curr_gray)
            
            velocity = calculate_mse(prev_gray, curr_gray)
            velocities.append(velocity)
            prev_gray = curr_gray
        
    cap.release()
    total_frames = len(frames)
    
    if total_frames == 0:
        print("Error: Video is empty.")
        return
        
    # 根据动作类型决定周期的起点和终点
    start_idx = 0
    
    if content_aware:
        # === LOOP 动作逻辑：使用自相关寻找完美周期 ===
        # 2. 动态决定自相关模板的长度
        if verbose:
            print("Step 2: Dynamically sizing the autocorrelation template based on motion velocity...")
            
        window_size = 5
        if total_frames > window_size:
            kernel = np.ones(window_size) / window_size
            smoothed_vel = np.convolve(velocities, kernel, mode='same')
        else:
            smoothed_vel = velocities
            
        avg_vel = np.mean(smoothed_vel)
        template_len = total_frames // 3
        
        for i in range(2, total_frames // 2):
            if (smoothed_vel[i] <= smoothed_vel[i-1] and smoothed_vel[i] <= smoothed_vel[i+1] and
                smoothed_vel[i] < avg_vel):
                template_len = min(i + 5, total_frames // 2)
                if verbose:
                    print(f"Debug: First basic motion phase detected at frame {i}. Setting template length to {template_len}.")
                break

        template_start = 0
        template = gray_frames[template_start : template_start + template_len]
        
        # 3. 自相关法计算绝对周期长度
        if verbose:
            print(f"Step 3: Calculating global cycle length using Autocorrelation (Template size: {template_len} frames)...")
            
        min_shift = max(1, template_len // 2)
        max_shift = total_frames - template_len
        shift_errors = [float('inf')] * min_shift
        
        for shift in range(min_shift, max_shift):
            compare_segment = gray_frames[template_start + shift : template_start + template_len + shift]
            err = sum(calculate_mse(template[i], compare_segment[i]) for i in range(template_len))
            shift_errors.append(err / template_len)
            
        min_err = float('inf')
        cycle_length = 0
        
        for i in range(min_shift + 1, len(shift_errors) - 1):
            if shift_errors[i] <= shift_errors[i-1] and shift_errors[i] <= shift_errors[i+1]:
                if shift_errors[i] < min_err:
                    min_err = shift_errors[i]
                    cycle_length = i 
                    
        if cycle_length == 0:
            if verbose:
                print("Warning: Autocorrelation failed to find a clear cycle. Falling back to whole video.")
            cycle_length = total_frames
            
        end_idx = min(start_idx + cycle_length - 1, total_frames - 1)
        print(f"Autocorrelation Cycle Detected! Length: {cycle_length} frames.")
        print(f"Cycle Extracted - Range: [{start_idx} -> {end_idx}] (Total frames: {total_frames})")
        
    else:
        # === ONE-SHOT 动作逻辑：直接等距抽帧 ===
        if verbose:
            print("Step 2 & 3 Skipped: Content Aware is disabled, using standard equidistant extraction.")
        end_idx = total_frames - 1
        print(f"Standard Extraction - Range: [{start_idx} -> {end_idx}] (Total frames: {total_frames})")

    actual_cycle_length = end_idx - start_idx + 1
    
    # 4. 按时间等距采样并落盘原图
    if verbose:
        print(f"Step 4: Extracting {target_frame_count} raw frames...")
    
    if actual_cycle_length < target_frame_count:
         print(f"Warning: The detected cycle ({actual_cycle_length} frames) is shorter than target frames ({target_frame_count}). Will duplicate frames.")
         
    selected_indices = np.linspace(start_idx, end_idx, target_frame_count, dtype=int).tolist()
    
    saved_files = []
    frames_ordered = [None] * target_frame_count 
    raw_frames = [frames[idx] for idx in selected_indices]
    original_h, original_w = raw_frames[0].shape[:2]
    
    for i, frame in enumerate(raw_frames):
        frames_ordered[i] = frame
        out_path = os.path.join(output_dir, f"frame_{i:03d}.png")
        cv2.imwrite(out_path, frame)
        saved_files.append(out_path)
            
    # 按序号对 saved_files 排序，确保 JSON 里的顺序是正确的
    saved_files.sort()
        
    print(f"Successfully extracted {target_frame_count} frames to '{output_dir}'. Original frame size: {original_w}x{original_h}")

    # 4.5 并发去背 (如果开启)
    processed_files = list(saved_files)
    if remove_bg:
        if verbose:
            print(f"Step 4.5: Removing background concurrently (max_workers={max_workers})...")
        processed_files = []
        if bg_output_dir:
            os.makedirs(bg_output_dir, exist_ok=True)
            processed_files = [os.path.join(bg_output_dir, os.path.basename(fpath)) for fpath in saved_files]
        else:
            processed_files = list(saved_files)
        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = {
                executor.submit(
                    remove_background,
                    src_path,
                    output_path=dst_path,
                    max_retries=3,
                    timeout=180,
                    verbose=verbose,
                ): (src_path, dst_path)
                for src_path, dst_path in zip(saved_files, processed_files)
            }
            for future in concurrent.futures.as_completed(futures):
                src_path, dst_path = futures[future]
                try:
                    future.result()
                    if verbose:
                        print(f"Background removed for {src_path} -> {dst_path}")
                except Exception as e:
                    print(f"Error removing background for {src_path}: {e}")
                    
    # 重新读取图像（如果去背，则图片变为了 RGBA 四通道）
    frames_ordered = []
    for fpath in processed_files:
        frames_ordered.append(cv2.imread(fpath, cv2.IMREAD_UNCHANGED))
    
    # 5. 生成 2 的幂次网格拼图 (SpriteSheet)
    if verbose:
        print(f"Step 5: Generating raw SpriteSheet image for preview...")
        
    # 自动计算最接近正方形的行列数
    cols = math.ceil(math.sqrt(target_frame_count))
    rows = math.ceil(target_frame_count / cols)
    
    # 为了拼图速度和内存，先将单图缩小到一个基准尺寸 (比如 256x256)
    cell_size = 256
    grid_w = cols * cell_size
    grid_h = rows * cell_size
    
    channels = frames_ordered[0].shape[2] if len(frames_ordered[0].shape) == 3 else 1
    grid_image = np.zeros((grid_h, grid_w, channels), dtype=np.uint8)
    
    for i, frame in enumerate(frames_ordered):
        if frame is None:
            continue
        r = i // cols
        c = i % cols
        # 单帧缩放至格子大小
        resized_frame = cv2.resize(frame, (cell_size, cell_size), interpolation=cv2.INTER_AREA)
        grid_image[r*cell_size:(r+1)*cell_size, c*cell_size:(c+1)*cell_size] = resized_frame
            
    # 强制将整张拼图缩放至最近的 2 的幂次正方形 (Power of Two)
    max_dim = max(grid_w, grid_h)
    power_of_two = 2 ** math.ceil(math.log2(max_dim))
    # 限制最大为 2048 以防 VLM 拒绝
    target_dim = min(power_of_two, 2048)
    
    final_grid = cv2.resize(grid_image, (target_dim, target_dim), interpolation=cv2.INTER_AREA)
    preview_dir = bg_output_dir if remove_bg and bg_output_dir else output_dir
    os.makedirs(preview_dir, exist_ok=True)
    grid_out_path = os.path.join(preview_dir, "spritesheet.png")
    cv2.imwrite(grid_out_path, final_grid)
    
    print(f"SpriteSheet generated at '{grid_out_path}' (Resolution: {target_dim}x{target_dim})")

    # 6. 生成 JSON 元信息文件
    metadata = {
        "frame_count": len(frames_ordered),
        "frame_width": cell_size,
        "frame_height": cell_size,
        "spritesheet_width": target_dim,
        "spritesheet_height": target_dim,
        "columns": cols,
        "rows": rows,
        "raw_frames": [os.path.basename(f) for f in saved_files],
        "processed_frames": [os.path.basename(f) for f in processed_files],
        "raw_output_dir": os.path.abspath(output_dir),
        "processed_output_dir": os.path.abspath(preview_dir),
        "spritesheet_file": "spritesheet.png"
    }
    
    metadata_path = os.path.join(preview_dir, "metadata.json")
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)
        
    print("\n--- Extraction Metadata ---")
    print(json.dumps(metadata, indent=2))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Content-Aware Frame Extractor")
    mode_group = parser.add_mutually_exclusive_group(required=True)
    mode_group.add_argument("-i", "--input", help="Frame-extraction mode: path to input video")
    mode_group.add_argument("--rebg_image", help="Single-frame bg-removal mode: path to one image to re-run background removal")
    parser.add_argument("-o", "--output", default="output_frames", help="Output directory")
    parser.add_argument("-n", "--num_frames", type=int, default=16, help="Number of frames to extract")
    parser.add_argument("--verbose", action="store_true", help="Print detailed debug logs")
    parser.add_argument("--content_aware", action="store_true", help="Enable content-aware autocorrelation to extract perfect cycles")
    parser.add_argument("--remove_bg", action="store_true", help="Enable concurrent background removal for extracted frames")
    parser.add_argument("--bg_output_dir", help="Optional output directory for background-removed frames; if omitted, raw frames will be overwritten")
    parser.add_argument("--rebg_out", help="Single-frame bg-removal mode: output path; if omitted, the input image is overwritten")
    parser.add_argument("--max_workers", type=int, default=16, help="Number of concurrent workers for background removal")
    
    args = parser.parse_args()
    if args.rebg_image:
        out_path = args.rebg_out or args.rebg_image
        print(f"[INFO] Single-frame background removal: {args.rebg_image} -> {out_path}")
        remove_background(args.rebg_image, out_path, verbose=args.verbose)
        print(f"[INFO] Done. Saved background-removed frame to: {os.path.abspath(out_path)}")
    else:
        extract_content_aware_frames(args.input, args.output, args.num_frames, args.verbose, args.content_aware, args.remove_bg, args.max_workers, args.bg_output_dir)
