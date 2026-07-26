#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import argparse
import json
import sys
from flowspace_api import DEFAULT_API_KEY, get_workflow_config, run_workflow_sync

def generate_pose(image_url, prompt, api_key, subject_type="character"):
    """
    调用姿势生成 API，返回新生成的姿势图 URL
    """
    if subject_type == "map_object":
        workflow = get_workflow_config("map_pose")
    else:
        workflow = get_workflow_config("pose")
        
    params = {
        workflow["inputs"]["prompt"]: prompt,
        workflow["inputs"]["image"]: image_url,
    }

    results = run_workflow_sync(workflow["id"], params, api_key=api_key)
    image_node = results.get(workflow["output"], {})
    pose_url = image_node.get("result") or image_node.get("tosUrl")
    
    if not pose_url:
        raise Exception(f"Pose generation failed: Missing URL in {workflow['output']} result.")
        
    return pose_url

def generate_action(action_type, image_url, prompt, api_key, subject_type="character"):
    """
    调用动作视频生成 API
    """
    if subject_type == "map_object":
        if action_type == "loop":
            workflow = get_workflow_config("map_action_loop")
        elif action_type == "one-shot":
            workflow = get_workflow_config("map_action_oneshot")
        else:
            raise ValueError(f"Invalid action_type: {action_type}")
    else:
        if action_type == "loop":
            workflow = get_workflow_config("action_loop")
        elif action_type == "one-shot":
            workflow = get_workflow_config("action_oneshot")
        else:
            raise ValueError(f"Invalid action_type: {action_type}")
            
    params = {
        workflow["inputs"]["prompt"]: prompt,
        workflow["inputs"]["image"]: image_url,
    }
    target_node = workflow["output"]

    results = run_workflow_sync(workflow["id"], params, api_key=api_key)
    video_node = results.get(target_node, {})
    video_url = video_node.get("result") or video_node.get("tosUrl")
    
    if not video_url:
        raise Exception(f"Action video generation failed: Missing URL in {target_node} result.")
        
    return video_url

def main():
    parser = argparse.ArgumentParser(description="High-level Action Generator for SpriteSheet Skill")
    parser.add_argument("--action_type", "-t", choices=["loop", "one-shot"], required=True, 
                        help="Action type: 'loop' (fixed first and last frame) or 'one-shot' (fixed first frame only)")
    parser.add_argument("--image_url", "-i", required=True, help="Reference image URL")
    parser.add_argument("--prompt", "-p", required=True, help="Simple action prompt (e.g., 'jump action', 'running')")
    parser.add_argument("--pose", action="store_true", help="If set, generate an initiation pose first, then use it for the action video")
    parser.add_argument("--subject_type", "-s", choices=["character", "map_object"], default="character", help="Type of subject: 'character' or 'map_object'")
    parser.add_argument("--api_key", "-k", default=DEFAULT_API_KEY, help="API Key")

    args = parser.parse_args()

    try:
        final_image_url = args.image_url

        # Step 1: If --pose is flagged, perform Pose Transfer first
        if args.pose:
            final_image_url = generate_pose(args.image_url, args.prompt, args.api_key, args.subject_type)

        # Step 2: Generate the final action video
        video_url = generate_action(args.action_type, final_image_url, args.prompt, args.api_key, args.subject_type)

        # Output structured JSON result to stdout
        output_data = {
            "status": "success",
            "action_type": args.action_type,
            "subject_type": args.subject_type,
            "prompt": args.prompt,
            "original_image": args.image_url,
            "used_pose_image": final_image_url if args.pose else None,
            "video_url": video_url
        }
        
        print(json.dumps(output_data, ensure_ascii=False, indent=2))
        
    except Exception as e:
        error_data = {
            "status": "error",
            "message": str(e)
        }
        print(json.dumps(error_data, ensure_ascii=False, indent=2))
        sys.exit(1)

if __name__ == "__main__":
    main()
