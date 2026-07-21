"""BWF 世界排名更新脚本 —— 手动/定时跑,控制天梯职业数据更新。

用法(conda base, 在 rebuild/server 目录):
  $env:FEED_BACKEND='mssql'
  python bwf_update.py            # 抓全 5 类(MS/WS/MD/WD/XD)入库
  python bwf_update.py MS WS      # 只抓指定类别

原理:bwfbadminton.com 有 Cloudflare + JS tab 换榜(catId 82-86),用 Playwright 驱动
系统 Edge + 隐藏 automation 过挑战,点 tab 抓全类别(见 app/bwf_crawler.py)。
可挂 Windows 计划任务定期跑。全量刷新(每次清旧数据),防重复/过期。
"""
import sys

from app import bwf_crawler
from app.rank_repo import crawl_all_import, crawl_and_import

if __name__ == "__main__":
    cats = sys.argv[1:]
    if cats:
        for c in cats:
            r = crawl_and_import(c)
            print(f"[{c} {bwf_crawler.CAT_LABEL.get(c, '')}] 入库 {r['imported']} 人")
    else:
        print("抓全 5 类 BWF 世界排名...")
        summary = crawl_all_import()
        for c, n in summary.items():
            print(f"[{c} {bwf_crawler.CAT_LABEL.get(c, '')}] 入库 {n} 人")
