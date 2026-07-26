import argparse
import json
import os
import re
import time
import shutil
import subprocess
import concurrent.futures
import threading
from urllib.parse import urlparse
from flowspace_api import UPLOAD_API, UPLOAD_OWNER

# --- Helper Functions ---

def run_cmd(cmd, cwd=None, max_retries=0):
    """执行 Shell 命令，支持重试"""
    for attempt in range(max_retries + 1):
        try:
            print(f"[CMD] {cmd}")
            process = subprocess.Popen(
                cmd,
                shell=True,
                cwd=cwd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                encoding='utf-8',
                errors='replace',
                bufsize=1
            )

            stdout_chunks = []
            stderr_chunks = []

            def _reader(stream, chunks):
                try:
                    for line in iter(stream.readline, ''):
                        chunks.append(line)
                        print(line, end='')
                finally:
                    stream.close()

            stdout_thread = threading.Thread(target=_reader, args=(process.stdout, stdout_chunks))
            stderr_thread = threading.Thread(target=_reader, args=(process.stderr, stderr_chunks))
            stdout_thread.start()
            stderr_thread.start()

            return_code = process.wait()
            stdout_thread.join()
            stderr_thread.join()

            stdout_text = ''.join(stdout_chunks).strip()
            stderr_text = ''.join(stderr_chunks).strip()

            if return_code != 0:
                raise RuntimeError(
                    f"Command failed with exit code {return_code}: {cmd}\n"
                    f"Output: {stdout_text}\nError: {stderr_text}"
                )

            return stdout_text
        except Exception as e:
            print(f"[ERROR] Command failed: {cmd}\nError: {e}")
            if attempt < max_retries:
                print(f"[INFO] Retrying in 2 seconds... ({attempt + 1}/{max_retries})")
                time.sleep(2)
            else:
                raise RuntimeError(f"Command failed after {max_retries} retries: {cmd}")

def upload_to_cdn(file_path):
    """调用 Flowspace 资产上传 API"""
    print(f"[INFO] Uploading {file_path} to CDN...")
    cmd = f'curl -s -X POST {UPLOAD_API} -F "owner={UPLOAD_OWNER}" -F "file=@{file_path}"'
    output = run_cmd(cmd, max_retries=2)
    try:
        data = json.loads(output)
        if "url" in data:
            print(f"[INFO] Upload success: {data['url']}")
            return data["url"]
        else:
            raise ValueError(f"Upload API response missing 'url': {data}")
    except json.JSONDecodeError:
         raise ValueError(f"Upload API returned invalid JSON: {output}")

def is_url(path):
    try:
        result = urlparse(path)
        return all([result.scheme, result.netloc])
    except ValueError:
        return False

def sanitize_slug(name):
    """将 action 名清洗为安全的文件/目录 slug：仅保留字母数字下划线短横，其它字符替换为下划线。"""
    slug = re.sub(r'[^A-Za-z0-9_\-]+', '_', name).strip('_')
    return slug or "action"

def ensure_dir(path):
    os.makedirs(path, exist_ok=True)
    return path

def write_json(path, data):
    ensure_dir(os.path.dirname(path))
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def build_action_plans(actions, workspace_dir):
    action_root = ensure_dir(os.path.join(workspace_dir, "actions"))
    plans = []
    used_slugs = {}

    for action in actions:
        base_slug = sanitize_slug(action.get("name", "action"))
        slug_index = used_slugs.get(base_slug, 0)
        used_slugs[base_slug] = slug_index + 1
        slug = base_slug if slug_index == 0 else f"{base_slug}_{slug_index + 1}"

        action_dir = ensure_dir(os.path.join(action_root, slug))
        normalized_dir = ensure_dir(os.path.join(action_dir, "normalized"))
        pose_dir = ensure_dir(os.path.join(action_dir, "pose"))
        video_dir = ensure_dir(os.path.join(action_dir, "video"))
        frames_dir = ensure_dir(os.path.join(action_dir, "frames"))
        raw_frames_dir = ensure_dir(os.path.join(frames_dir, "raw"))
        removed_bg_dir = ensure_dir(os.path.join(frames_dir, "removed_bg"))
        sheet_dir = ensure_dir(os.path.join(action_dir, "sheet"))

        plans.append({
            "action": action,
            "slug": slug,
            "action_dir": action_dir,
            "normalized_path": os.path.join(normalized_dir, "normalized_center.png"),
            "pose_path": os.path.join(pose_dir, "pose.png"),
            "video_path": os.path.join(video_dir, "action.mp4"),
            "raw_frames_dir": raw_frames_dir,
            "removed_bg_dir": removed_bg_dir,
            "sheet_dir": sheet_dir,
            "manifest_path": os.path.join(action_dir, "manifest.json"),
        })

    return plans

def write_action_manifest(plan, payload):
    write_json(plan["manifest_path"], payload)

def build_uploaded_file_list(pack_result, output_dir):
    """根据 pack_spritesheet 的本次输出结果构建待上传文件列表。"""
    output_files = []

    if pack_result.get("mode") == "split":
        for item in pack_result.get("files", []):
            for key in ("image", "plist"):
                file_path = item.get(key)
                if file_path:
                    rel_path = os.path.relpath(file_path, output_dir)
                    output_files.append((rel_path, file_path))
    else:
        for key in ("image_path", "plist_path"):
            file_path = pack_result.get(key)
            if file_path:
                rel_path = os.path.relpath(file_path, output_dir)
                output_files.append((rel_path, file_path))

    output_files.sort(key=lambda item: item[0])
    return output_files

def upload_final_outputs(output_files):
    """上传本次生成的最终产物到 CDN，并打印映射结果。"""
    print("\n=== Phase 5: Upload Final Assets ===")
    if not output_files:
        print("[WARN] No freshly generated output files to upload.")
        return {}

    uploaded = {}
    for rel_path, file_path in output_files:
        uploaded[rel_path] = upload_to_cdn(file_path)

    print("[INFO] Final asset CDN URLs:")
    for rel_path, cdn_url in uploaded.items():
        print(f"[INFO] {rel_path} -> {cdn_url}")
    return uploaded

# --- Pipeline Phases ---

def phase1_preprocess(config, workspace_dir, action_plans):
    """Phase 1: 图像预处理与归一化 (固定为 center)"""
    print("=== Phase 1: Pre-processing ===")
    ref_image = config.get("reference_image")
    need_extract = config.get("need_extract", False)
    extract_prompt = config.get("subject_prompt", "")
    bg_color = config.get("bg_color", "white")

    # 1. 决定是否需要先传 CDN (如果是提取且输入是本地文件)
    input_for_preprocess = ref_image
    if need_extract and not is_url(ref_image):
        input_for_preprocess = upload_to_cdn(ref_image)
    
    scripts_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)))
    
    # 2. 统一使用 center 预处理
    pos = "center"
    print(f"[INFO] Processing image for position: {pos}")
    shared_dir = ensure_dir(os.path.join(workspace_dir, "_shared"))
    output_path = os.path.join(shared_dir, f"normalized_{pos}.png")
    
    cmd = f'python3 "{os.path.join(scripts_dir, "preprocess.py")}" --input "{input_for_preprocess}" --position "{pos}" --output "{output_path}" --bg_color "{bg_color}"'
    if need_extract and extract_prompt:
         cmd += f' --extract_prompt "{extract_prompt}"'
         
    run_cmd(cmd, max_retries=1)
    
    # 3. 结果上传 CDN，供后续动作生成使用
    if os.path.exists(output_path):
         for plan in action_plans:
             shutil.copy2(output_path, plan["normalized_path"])
         cdn_url = upload_to_cdn(output_path)
         return {"cdn_url": cdn_url, "shared_local_path": output_path}
    else:
         raise FileNotFoundError(f"Preprocess failed, output not found: {output_path}")

def process_single_action(plan, normalized_ref, scripts_dir, subject_type="character", remove_bg=False):
    """处理单个动作的生成和抽帧 (运行在独立线程)"""
    action = plan["action"]
    action_name = action.get("name")
    action_slug = plan["slug"]
    print(f"\n--- Starting Action: {action_name} (slug={action_slug}) ---")
    
    try:
        # 1. 准备参数
        ref_url = normalized_ref["cdn_url"]
        if not ref_url:
            raise ValueError(f"Missing normalized image URL")
            
        action_type = action.get("type", "one-shot")
        need_pose = action.get("need_pose", False)
        content_aware = action.get("content_aware", False)
        if subject_type == "map_object":
            content_aware = False
        
        # 2. Phase 2: Action Generation (prompt 仍使用完整 action_name)
        if need_pose:
            print(f"[INFO] [{action_slug}] Generating pose + video...")
        else:
            print(f"[INFO] [{action_slug}] Generating video...")
        cmd_gen = f'python3 "{os.path.join(scripts_dir, "action_generator.py")}" -t "{action_type}" -i "{ref_url}" -p "{action_name}" -s "{subject_type}"'
        if need_pose:
            cmd_gen += " --pose"
            
        # action_generator 会输出 JSON
        gen_output = run_cmd(cmd_gen, max_retries=2)
        gen_data = json.loads(gen_output)
        
        if gen_data.get("status") != "success":
             raise RuntimeError(f"Action generation failed: {gen_data}")
             
        pose_url = gen_data.get("used_pose_image")
        if need_pose and pose_url:
            print(f"[INFO] [{action_slug}] Downloading pose image to {plan['pose_path']}")
            run_cmd(f'curl -s -o "{plan["pose_path"]}" "{pose_url}"', max_retries=2)

        video_url = gen_data.get("video_url")
        if not video_url:
             raise ValueError(f"No video_url in response: {gen_data}")
             
        print(f"[INFO] [{action_slug}] Downloading video to {plan['video_path']}")
        run_cmd(f'curl -s -o "{plan["video_path"]}" "{video_url}"', max_retries=2)
        
        # 3. Phase 3: Frame Extraction
        print(f"[INFO] [{action_slug}] Extracting frames (Content Aware: {content_aware})...")
        cmd_extract = f'python3 "{os.path.join(scripts_dir, "content_aware_extractor.py")}" -i "{plan["video_path"]}" -o "{plan["raw_frames_dir"]}" -n 16'
        if content_aware:
            cmd_extract += ' --content_aware'
        if remove_bg:
            cmd_extract += f' --remove_bg --bg_output_dir "{plan["removed_bg_dir"]}"'
            
        run_cmd(cmd_extract, max_retries=1)

        pack_input_dir = plan["removed_bg_dir"] if remove_bg else plan["raw_frames_dir"]
        frames_manifest = {
            "raw_dir": plan["raw_frames_dir"],
            "raw_preview": os.path.join(plan["raw_frames_dir"], "spritesheet.png"),
            "raw_metadata": os.path.join(plan["raw_frames_dir"], "metadata.json"),
            "processed_dir": pack_input_dir,
            "processed_preview": os.path.join(pack_input_dir, "spritesheet.png"),
            "processed_metadata": os.path.join(pack_input_dir, "metadata.json"),
        }

        manifest = {
            "action": action_name,
            "slug": action_slug,
            "subject_type": subject_type,
            "type": action_type,
            "need_pose": need_pose,
            "content_aware": content_aware,
            "remove_bg": remove_bg,
            "local": {
                "normalized": plan["normalized_path"],
                "pose": plan["pose_path"] if need_pose and os.path.exists(plan["pose_path"]) else None,
                "video": plan["video_path"],
                "frames": frames_manifest,
                "sheet_dir": plan["sheet_dir"],
            },
            "remote": {
                "normalized_url": normalized_ref["cdn_url"],
                "pose_url": pose_url if need_pose else None,
                "video_url": video_url,
            },
        }
        write_action_manifest(plan, manifest)
        
        print(f"[INFO] [{action_slug}] Completed successfully.")
        return {
            "name": action_slug,
            "status": "success",
            "plan": plan,
            "pack_input_dir": pack_input_dir,
        }
        
    except Exception as e:
        print(f"[ERROR] [{action_slug}] Failed: {str(e)}")
        manifest = {
            "action": action_name,
            "slug": action_slug,
            "status": "error",
            "error": str(e),
            "local": {
                "normalized": plan["normalized_path"],
                "pose": plan["pose_path"] if os.path.exists(plan["pose_path"]) else None,
                "video": plan["video_path"] if os.path.exists(plan["video_path"]) else None,
                "frames_raw_dir": plan["raw_frames_dir"],
                "frames_removed_bg_dir": plan["removed_bg_dir"],
                "sheet_dir": plan["sheet_dir"],
            },
        }
        write_action_manifest(plan, manifest)
        return {"name": action_slug, "status": "error", "error": str(e), "plan": plan}

def phase2_and_3_concurrent(config, normalized_ref, action_plans, remove_bg=False):
    """Phase 2 & 3: 并发处理所有动作"""
    print("\n=== Phase 2 & 3: Action Generation & Frame Extraction ===")
    subject_type = config.get("subject_type", "character")
    scripts_dir = os.path.dirname(os.path.abspath(__file__))
    
    results = []
    # 使用线程池并发执行动作
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(action_plans)) as executor:
        future_to_action = {
            executor.submit(process_single_action, plan, normalized_ref, scripts_dir, subject_type=subject_type, remove_bg=remove_bg): plan
            for plan in action_plans
        }
        for future in concurrent.futures.as_completed(future_to_action):
            results.append(future.result())
            
    return results

def phase4_pack(results):
    """Phase 4: 按动作目录分别打包 SpriteSheet"""
    print("\n=== Phase 4: Packing SpriteSheet ===")
    scripts_dir = os.path.dirname(os.path.abspath(__file__))
    valid_results = [res for res in results if res["status"] == "success"]
    if not valid_results:
        raise RuntimeError("No successful actions to pack.")
        
    packed_results = {}
    for res in valid_results:
        plan = res["plan"]
        sheet_dir = plan["sheet_dir"]
        ensure_dir(sheet_dir)
        cmd_pack = (
            f'python3 "{os.path.join(scripts_dir, "pack_spritesheet.py")}" '
            f'-i "{res["pack_input_dir"]}" '
            f'-o "{sheet_dir}" '
            f'--max_size 1024 '
            f'--action_name "{res["name"]}" '
            f'--output_basename "atlas"'
        )
        pack_output = run_cmd(cmd_pack)
        pack_result = json.loads(pack_output)
        output_files = build_uploaded_file_list(pack_result, sheet_dir)
        uploaded = upload_final_outputs(output_files)

        manifest = load_json(plan["manifest_path"])
        manifest["local"]["sheet"] = {
            "image": os.path.join(sheet_dir, "atlas.png"),
            "plist": os.path.join(sheet_dir, "atlas.plist"),
        }
        manifest["remote"]["final_assets"] = uploaded
        write_action_manifest(plan, manifest)

        packed_results[res["name"]] = {
            "sheet_dir": sheet_dir,
            "uploaded": uploaded,
        }

    return packed_results

# --- Main Execution ---

def main():
    parser = argparse.ArgumentParser(description="Master Pipeline for SpriteSheet Creator")
    parser.add_argument("--config", required=True, help="Path to the JSON configuration file")
    parser.add_argument("--output", required=True, help="Path to the local workspace/output root directory")
    args = parser.parse_args()

    # 1. 读取配置
    with open(args.config, 'r', encoding='utf-8') as f:
        config = json.load(f)
        
    # 如果 reference_image 是相对路径，将其转换为相对于配置文件的绝对路径
    ref_image = config.get("reference_image")
    if ref_image and not is_url(ref_image) and not os.path.isabs(ref_image):
        config_dir = os.path.dirname(os.path.abspath(args.config))
        config["reference_image"] = os.path.abspath(os.path.join(config_dir, ref_image))
        
    # 2. Check action limit
    actions = config.get("actions", [])
    if not actions:
        raise ValueError("No actions configured in task_config.json.")
    if len(actions) > 16:
        raise ValueError(f"Too many actions: {len(actions)} configured. A maximum of 16 actions is allowed to fit within the 4096x4096 SpriteSheet limit.")
        
    workspace_dir = os.path.abspath(args.output)
    ensure_dir(workspace_dir)
    print(f"[INFO] Initialized local workspace: {workspace_dir}")

    config_copy_path = os.path.join(workspace_dir, "task_config.json")
    if os.path.abspath(args.config) != os.path.abspath(config_copy_path):
        shutil.copy2(args.config, config_copy_path)
    action_plans = build_action_plans(actions, workspace_dir)
    
    try:
        # Phase 1
        normalized_ref = phase1_preprocess(config, workspace_dir, action_plans)
        
        # 提取去背参数
        remove_bg = config.get("remove_bg", False)
        
        # Phase 2 & 3
        action_results = phase2_and_3_concurrent(config, normalized_ref, action_plans, remove_bg)
        
        # 检查是否有失败的动作
        failed_actions = [res["name"] for res in action_results if res["status"] == "error"]
        if failed_actions:
             print(f"[WARN] The following actions failed and will be skipped: {', '.join(failed_actions)}")
             
        # Phase 4
        phase4_pack(action_results)
        
    except Exception as e:
        print(f"\n[FATAL ERROR] Pipeline aborted: {str(e)}")
    finally:
        print(f"\n[INFO] Local workspace retained at: {workspace_dir}")
        print("[INFO] Pipeline finished.")

if __name__ == "__main__":
    main()
