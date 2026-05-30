# 球拍白底抠图：从四周洪水填充把外部白色背景变透明，保留拍框内网线。
from PIL import Image
from collections import deque
import os

SRC = r"E:\combat\Hackerson_Combat\pic_source"
OUT = r"E:\combat\Hackerson_Combat\demo\quest2_equip\img"
os.makedirs(OUT, exist_ok=True)

def remove_white_bg(img, tol=38):
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    thr = 255 - tol
    def white(p):
        return p[0] >= thr and p[1] >= thr and p[2] >= thr
    visited = bytearray(w * h)
    dq = deque()
    def seed(x, y):
        i = y * w + x
        if not visited[i] and white(px[x, y]):
            visited[i] = 1; dq.append((x, y))
    for x in range(w):
        seed(x, 0); seed(x, h - 1)
    for y in range(h):
        seed(0, y); seed(w - 1, y)
    while dq:
        x, y = dq.popleft()
        px[x, y] = (0, 0, 0, 0)
        if x + 1 < w: seed(x + 1, y)
        if x - 1 >= 0: seed(x - 1, y)
        if y + 1 < h: seed(x, y + 1)
        if y - 1 >= 0: seed(x, y - 1)
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    return img

# 1) ASTROX 100ZZ —— 合成图，先裁出左侧主拍区域
a = Image.open(os.path.join(SRC, "249a6fcd6b4f91de.jpg"))
W, H = a.size
print("astrox size", W, H)
a = a.crop((int(0.045 * W), int(0.085 * H), int(0.47 * W), int(0.83 * H)))
a = remove_white_bg(a, tol=40)
a.save(os.path.join(OUT, "astrox100zz.png"))
print("astrox out", a.size)

# 2) VICTOR —— 干净白底，整图抠
v = Image.open(os.path.join(SRC, "56b3647b5529f3728.jpg"))
print("victor size", v.size)
v = remove_white_bg(v, tol=40)
v.save(os.path.join(OUT, "victor.png"))
print("victor out", v.size)
print("done")
