#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import argparse
import time
import requests
import json
import sys

API_BASE = "https://flowspace.bytedance.net"
DEFAULT_API_KEY = "7ec65000d22b3a55e4a177ab3c67afb01765880167127" 

UPLOAD_OWNER = "spreadsheet-creator"
UPLOAD_API = f"{API_BASE}/flowspace/api/asset/upload"
WORKFLOW_CALL_API = f"{API_BASE}/flowspace/api/workflow/call_workflow"
WORKFLOW_TASK_API = f"{API_BASE}/flowspace/api/workflow/get_task"

WORKFLOWS = {
    "action_loop": {
        "id": "6a315ec060c3c50051f16e55",
        "inputs": {
            "prompt": "prompt5",
            "image": "mediaInput4",
        },
        "output": "video1",
    },
    "action_oneshot": {
        "id": "6a311404a0285100504dd516",
        "inputs": {
            "prompt": "prompt4",
            "image": "mediaInput3",
        },
        "output": "video2",
    },
    "pose": {
        "id": "6a311be9800a0700586439e6",
        "inputs": {
            "prompt": "prompt1",
            "image": "mediaInput1",
        },
        "output": "image8",
    },
    "map_pose": {
        "id": "6a32536ff4c5610050af56e0",
        "inputs": {
            "prompt": "prompt5",
            "image": "mediaInput8",
        },
        "output": "image5",
    },
    "map_action_loop": {
        "id": "6a33634521030300507ee690",
        "inputs": {
            "prompt": "prompt4",
            "image": "mediaInput7",
        },
        "output": "video2",
    },
    "map_action_oneshot": {
        "id": "6a334bb921030300507ede85",
        "inputs": {
            "prompt": "prompt14",
            "image": "mediaInput7",
        },
        "output": "video1",
    },
    "subject_extract": {
        "id": "6a311c72800a070058643b2c",
        "inputs": {
            "prompt": "prompt6",
            "image": "mediaInput5",
        },
        "output": "image9",
    },
    "bg_remove": {
        "id": "6a313db9e69d5b0051f3bdcc",
        "inputs": {
            "image": "mediaInput6",
        },
        "output": "image2",
    },
}

def get_workflow_config(name):
    if name not in WORKFLOWS:
        raise KeyError(f"Unknown workflow config: {name}")
    return WORKFLOWS[name]

def call_workflow(workflow_id, params, api_key=DEFAULT_API_KEY):
    """
    发起 workflow 任务
    """
    url = WORKFLOW_CALL_API
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "workflowId": workflow_id,
        "apiKey": api_key,
        "params": params
    }

    print(f"[WORKFLOW] call workflowId={workflow_id} params={json.dumps(params, ensure_ascii=False)}", file=sys.stderr)

    response = requests.post(url, headers=headers, json=payload, timeout=120)
    response.raise_for_status()
    data = response.json()

    if data.get("code") != 200:
        raise Exception(f"Failed to call workflow: {data.get('message')}")
        
    task_id = data.get("data", {}).get("taskId")
    if not task_id:
        raise Exception("No taskId returned from API.")
        
    return task_id

def get_task_result(task_id):
    """
    查询任务状态
    """
    url = WORKFLOW_TASK_API
    params = {"id": task_id}
    response = requests.get(url, params=params, timeout=120)
    response.raise_for_status()
    data = response.json()

    if data.get("code") != 200:
        raise Exception(f"Failed to get task: {data.get('message')}")
        
    return data.get("data", {}).get("result", {})

def run_workflow_sync(workflow_id, params, api_key=DEFAULT_API_KEY, timeout=600, poll_interval=5):
    """
    同步执行 workflow，直到返回完成或失败
    """
    task_id = call_workflow(workflow_id, params, api_key)

    start_time = time.time()
    while True:
        if time.time() - start_time > timeout:
            raise TimeoutError(f"Task {task_id} timeout after {timeout} seconds.")
            
        result = get_task_result(task_id)
        status = result.get("status")
        
        if status == "done":
            node_results = result.get("nodeResults", {})
            print(f"[WORKFLOW] done workflowId={workflow_id} result={json.dumps(node_results, ensure_ascii=False)}", file=sys.stderr)
            return node_results
        elif status in ["failed", "error", "terminated"]:
            errors = result.get("nodeErrors", [])
            raise Exception(f"Task {task_id} failed with status '{status}'. Errors: {errors}")
        
        # running or waiting
        time.sleep(poll_interval)

def main():
    parser = argparse.ArgumentParser(description="Flowspace API Unified Wrapper")
    parser.add_argument("--workflow_id", "-w", required=True, help="Workflow ID")
    parser.add_argument("--params", "-p", required=True, help="JSON string of params")
    parser.add_argument("--api_key", "-k", default=DEFAULT_API_KEY, help="API Key")
    parser.add_argument("--extract_node", "-e", help="Specific node result key to extract (e.g. image21, video5)")
    parser.add_argument("--timeout", "-t", type=int, default=600, help="Polling timeout in seconds")
    
    args = parser.parse_args()
    
    try:
        params_dict = json.loads(args.params)
    except json.JSONDecodeError as e:
        print(f"[ERROR] Invalid JSON in params: {e}", file=sys.stderr)
        sys.exit(1)
        
    try:
        node_results = run_workflow_sync(
            workflow_id=args.workflow_id,
            params=params_dict,
            api_key=args.api_key,
            timeout=args.timeout
        )
        
        if args.extract_node:
            if args.extract_node in node_results:
                # Output the specific node result as JSON
                print(json.dumps(node_results[args.extract_node], ensure_ascii=False, indent=2))
            else:
                print(f"[ERROR] Node '{args.extract_node}' not found in results.", file=sys.stderr)
                print(json.dumps(node_results, ensure_ascii=False, indent=2), file=sys.stderr)
                sys.exit(1)
        else:
            # Output all node results
            print(json.dumps(node_results, ensure_ascii=False, indent=2))
            
    except Exception as e:
        print(f"[ERROR] Workflow execution failed: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
