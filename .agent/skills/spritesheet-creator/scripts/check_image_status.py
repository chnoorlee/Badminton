import cv2
import numpy as np
import argparse
import json
import sys

def check_image(image_path):
    # 读取图像（保留 Alpha 通道）
    img = cv2.imread(image_path, cv2.IMREAD_UNCHANGED)
    if img is None:
        return {"status": "error", "message": f"Failed to read image at {image_path}"}

    h, w = img.shape[:2]
    
    # 1. 检查背景是否为纯白或透明
    # 提取图像边缘（上下左右各 5 个像素）作为背景采样区
    border_mask = np.ones((h, w), dtype=np.uint8)
    border_mask[5:-5, 5:-5] = 0
    
    is_white_or_transparent = False
    
    if len(img.shape) == 3: # BGR 图像
        border_pixels = img[border_mask == 1]
        # 判断是否绝大部分（>90%）边缘像素为白色 (RGB > 240)
        white_pixels = np.all(border_pixels > 240, axis=1)
        white_ratio = np.sum(white_pixels) / len(border_pixels)
        if white_ratio > 0.9:
            is_white_or_transparent = True
            
    elif len(img.shape) == 4: # BGRA 图像
        border_pixels = img[border_mask == 1]
        # 透明像素 (Alpha < 10) 或 白色像素 (RGB > 240)
        transparent_pixels = border_pixels[:, 3] < 10
        white_pixels = np.all(border_pixels[:, :3] > 240, axis=1)
        valid_bg = transparent_pixels | white_pixels
        bg_ratio = np.sum(valid_bg) / len(border_pixels)
        if bg_ratio > 0.9:
            is_white_or_transparent = True

    if not is_white_or_transparent:
        return {"status": "success", "is_ready": False, "reason": "Background is not sufficiently white or transparent."}

    # 2. 检查是否为单主体
    # 提取前景 Mask
    if len(img.shape) == 3:
        # 前景：非白色的区域
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, thresh = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
    else:
        # 前景：非透明且非白色的区域
        alpha = img[:, :, 3]
        gray = cv2.cvtColor(img[:, :, :3], cv2.COLOR_BGR2GRAY)
        _, thresh_color = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
        thresh = cv2.bitwise_and(thresh_color, alpha)
        _, thresh = cv2.threshold(thresh, 10, 255, cv2.THRESH_BINARY)

    # 寻找轮廓
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours:
        return {"status": "success", "is_ready": False, "reason": "No visible subject found in the image."}

    # 计算所有轮廓的面积
    areas = [cv2.contourArea(c) for c in contours]
    total_area = sum(areas)
    
    if total_area < 100: # 面积过小忽略不计
        return {"status": "success", "is_ready": False, "reason": "Subject area is too small."}

    max_area = max(areas)
    
    # 单主体判断逻辑：最大的轮廓面积占据了所有轮廓总面积的绝对大头 (如 > 85%)
    # 这允许存在极少数游离的噪点像素，但如果有两个差不多大的主体则会拦截
    if max_area / total_area > 0.85:
        return {"status": "success", "is_ready": True, "reason": "Image has a valid white/transparent background and a single main subject."}
    else:
        return {"status": "success", "is_ready": False, "reason": "Multiple scattered subjects or significant disconnected parts detected."}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Check if image has white/transparent background and a single subject.")
    parser.add_argument("-i", "--input", required=True, help="Path to the input image")
    args = parser.parse_args()

    result = check_image(args.input)
    print(json.dumps(result, ensure_ascii=False, indent=2))
