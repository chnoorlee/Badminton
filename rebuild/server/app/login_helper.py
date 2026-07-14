"""登录助手：弹出有头 Edge（持久化 profile），让用户手动登录 JD + 淘宝。

登录态存进 data/edge_profile，之后爬虫复用，无需重复登录。
用完由 data/LOGIN_DONE 哨兵文件或超时结束（不阻塞作者流程）。

用法：python -m app.login_helper
"""
from __future__ import annotations

import os
import time

_DATA = os.path.join(os.path.dirname(__file__), "..", "data")
USER_DATA_DIR = os.path.join(_DATA, "edge_profile")
SENTINEL = os.path.join(_DATA, "LOGIN_DONE")


def main() -> None:
    from playwright.sync_api import sync_playwright

    os.makedirs(USER_DATA_DIR, exist_ok=True)
    if os.path.exists(SENTINEL):
        os.remove(SENTINEL)

    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            USER_DATA_DIR, channel="msedge", headless=False,
            args=["--disable-blink-features=AutomationControlled", "--start-maximized"],
            no_viewport=True,
        )
        ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>undefined})")
        jd = ctx.new_page()
        jd.goto("https://passport.jd.com/new/login.aspx", wait_until="domcontentloaded")
        tb = ctx.new_page()
        tb.goto("https://login.taobao.com/", wait_until="domcontentloaded")
        print("[login_helper] 浏览器已打开，请在窗口里登录 JD 和淘宝……")
        # 等哨兵文件（作者在用户说“好了”后创建）或 20 分钟超时
        for _ in range(1200):
            if os.path.exists(SENTINEL):
                break
            time.sleep(1)
        ctx.close()
        print("[login_helper] 结束，登录态已保存。")


if __name__ == "__main__":
    main()
