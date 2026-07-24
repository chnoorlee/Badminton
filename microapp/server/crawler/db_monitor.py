# -*- coding: utf-8 -*-
"""feed.db 实时爬取监视看板（纯 stdlib，只读连库，自动刷新）。
运行:  python db_monitor.py    然后浏览器开 http://127.0.0.1:8099

路径默认指向本包的 data/feed.db 与断点文件（开箱即用）。
如需改数据库地址 / 端口 / 对外访问，直接改下面 4 个常量即可。
"""
import json, os, sqlite3, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

_HERE = os.path.dirname(os.path.abspath(__file__))
DB = "/workspace/project/microapp/server/data/feed.db"                     # ← 数据库路径
CKPT = os.path.join(_HERE, "tournament_crawl_checkpoint.json")  # ← 断点文件
HOST = "0.0.0.0"   # ← 外网可访问
PORT = 8099
TOTAL_EVENTS = 459   # 全站历届赛事总数（进度条分母）

SHOP = {"racket": "羽毛球拍", "shoe": "羽毛球鞋", "string": "羽毛球线", "shuttle": "羽毛球",
        "bag": "球包", "apparel": "球服", "accessory": "配件", "equipment": "设备"}


def _ro_conn():
    # 只读打开，绝不干扰爬虫写入
    return sqlite3.connect(f"file:{DB}?mode=ro", uri=True, timeout=5)


def _one(cur, sql, params=()):
    try:
        cur.execute(sql, params)
        r = cur.fetchone()
        return r[0] if r else 0
    except Exception:
        return 0


def stats():
    out = {"ts": time.time(), "db_mtime": os.path.getmtime(DB) if os.path.exists(DB) else 0}
    con = _ro_conn(); cur = con.cursor()
    # 装备各品类（服务器只爬赛事时这些为 0，前端会自动隐藏装备区）
    shop = []
    shop_total = 0
    for key, cn in SHOP.items():
        c = _one(cur, f"SELECT COUNT(*) FROM shop_{key}")
        shop.append({"key": key, "cn": cn, "count": c})
        shop_total += c
    union = " UNION ALL ".join(f"SELECT brand FROM shop_{k}" for k in SHOP)
    brands = []
    try:
        cur.execute(f"SELECT brand, COUNT(*) FROM ({union}) GROUP BY brand ORDER BY COUNT(*) DESC")
        brands = [{"brand": b or "?", "count": n} for b, n in cur.fetchall()]
    except Exception:
        brands = []
    tour = {
        "series": _one(cur, "SELECT COUNT(*) FROM tour_series"),
        "event": _one(cur, "SELECT COUNT(*) FROM tour_event"),
        "entry": _one(cur, "SELECT COUNT(*) FROM tour_entry"),
        "match": _one(cur, "SELECT COUNT(*) FROM tour_match"),
        "events_with_match": _one(cur, "SELECT COUNT(DISTINCT tid) FROM tour_match"),
    }
    recent_shop = []
    try:
        u = " UNION ALL ".join(
            f"SELECT '{cn}' cat, name, brand, price, updated_ts FROM shop_{k}" for k, cn in SHOP.items())
        cur.execute(f"SELECT cat,name,brand,price,updated_ts FROM ({u}) ORDER BY updated_ts DESC LIMIT 12")
        recent_shop = [{"cat": a, "name": (b or "")[:38], "brand": c, "price": d, "ts": e}
                       for a, b, c, d, e in cur.fetchall()]
    except Exception:
        pass
    recent_match = []
    try:
        cur.execute("""SELECT m.project, m.round, m.player_a, m.player_b, m.sets,
                       e.name, m.updated_ts
                       FROM tour_match m LEFT JOIN tour_event e ON m.tid=e.tid
                       ORDER BY m.id DESC LIMIT 14""")
        recent_match = [{"project": p, "round": r, "a": (a or "")[:14], "b": (b or "")[:14],
                         "sets": s, "event": (ev or "")[:22], "ts": ts}
                        for p, r, a, b, s, ev, ts in cur.fetchall()]
    except Exception:
        pass
    con.close()

    done = 0
    try:
        if os.path.exists(CKPT):
            done = len(json.load(open(CKPT, encoding="utf-8")))
    except Exception:
        pass

    out.update({
        "shop": shop, "shop_total": shop_total, "brands": brands, "tour": tour,
        "recent_shop": recent_shop, "recent_match": recent_match,
        "ckpt_done": done, "ckpt_total": TOTAL_EVENTS,
    })
    return out


HTML = r"""<!doctype html><html lang=zh><head><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<title>中羽爬取监视</title>
<style>
:root{--bg:#0d0d0f;--card:#17171b;--line:#26262c;--txt:#e8e8ea;--sub:#8a8a92;--red:#e5352b;--grn:#37c871}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--txt);font:14px/1.5 -apple-system,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif;padding:18px 22px}
h1{font-size:18px;font-weight:800;letter-spacing:.5px}
h1 .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--grn);margin-right:8px;animation:pulse 1.4s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
.sub{color:var(--sub);font-size:12px;margin-top:2px}
.grid{display:grid;gap:14px;margin-top:16px}
.g4{grid-template-columns:repeat(4,1fr)}
.g2{grid-template-columns:2fr 1fr}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
.kpi .n{font-size:34px;font-weight:800;line-height:1}
.kpi .l{color:var(--sub);font-size:12px;margin-top:6px}
.kpi .d{font-size:12px;font-weight:700;margin-top:8px;color:var(--grn)}
.kpi .d.zero{color:var(--sub)}
.tt{font-size:12px;color:var(--sub);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;font-weight:700}
.bar{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:13px}
.bar .lab{width:66px;color:var(--sub);flex:none}
.bar .track{flex:1;background:#000;border-radius:5px;height:16px;overflow:hidden}
.bar .fill{height:100%;background:linear-gradient(90deg,var(--red),#ff6a5c);border-radius:5px;transition:width .5s}
.bar .v{width:44px;text-align:right;font-weight:700;flex:none}
.prog{height:26px;background:#000;border-radius:8px;overflow:hidden;position:relative;margin-top:6px}
.prog .f{height:100%;background:linear-gradient(90deg,var(--red),#ff6a5c);transition:width .6s}
.prog .t{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;text-shadow:0 1px 3px #000}
table{width:100%;border-collapse:collapse;font-size:12.5px}
td,th{padding:5px 8px;border-bottom:1px solid var(--line);text-align:left}
th{color:var(--sub);font-size:11px;text-transform:uppercase;letter-spacing:.5px}
tr:last-child td{border:0}
.tag{display:inline-block;background:#000;border:1px solid var(--line);border-radius:4px;padding:0 6px;font-size:11px;color:var(--sub)}
.price{color:var(--red);font-weight:700}
.flash{animation:fl 1.2s}@keyframes fl{from{background:rgba(229,53,43,.22)}to{background:transparent}}
.spark{display:flex;align-items:flex-end;gap:2px;height:40px;margin-top:8px}
.spark i{flex:1;background:var(--red);border-radius:2px 2px 0 0;min-height:2px;opacity:.8}
.hide{display:none!important}
.err{color:var(--red)}
</style></head><body>
<h1><span class=dot id=dot></span>中羽赛事爬取实时监视</h1>
<div class=sub id=meta>连接中…</div>

<div class="grid g4">
  <div class="card kpi"><div class=n id=k_match>–</div><div class=l>对阵记录 tour_match</div><div class=d id=k_match_d>&nbsp;</div></div>
  <div class="card kpi"><div class=n id=k_entry>–</div><div class=l>参赛名单 tour_entry</div><div class=d id=k_entry_d>&nbsp;</div></div>
  <div class="card kpi"><div class=n id=k_evwm>–</div><div class=l>有对阵的届 / 总届</div><div class=d id=k_event>&nbsp;</div></div>
  <div class="card kpi"><div class=n id=k_rate>–</div><div class=l>录入速率 (条/分)</div><div class=d id=k_shop>&nbsp;</div></div>
</div>

<div class="grid g2" style="margin-top:14px">
  <div class=card>
    <div class=tt>赛事全量进度（对阵表逐届爬取）</div>
    <div class=prog><div class=f id=p_fill></div><div class=t id=p_txt></div></div>
    <div class=spark id=spark></div>
    <div class=sub id=spark_l style="margin-top:6px">对阵累计增长（每次刷新一格）</div>
  </div>
  <div class=card>
    <div class=tt>赛事目录</div>
    <div id=tourbars></div>
  </div>
</div>

<div class=card style="margin-top:14px">
  <div class=tt>最近入库 · 对阵</div>
  <table><thead><tr><th>项目</th><th>轮次</th><th>对阵</th><th>比分</th><th>赛事</th></tr></thead>
  <tbody id=rmatch></tbody></table>
</div>

<div class="grid g2" id=shopwrap style="margin-top:14px">
  <div class=card>
    <div class=tt>各品类商品数（如有装备数据）</div>
    <div id=shopbars></div>
  </div>
  <div class=card>
    <div class=tt>最近入库 · 商品</div>
    <table><thead><tr><th>品类</th><th>品牌</th><th>名称</th><th>价格</th></tr></thead>
    <tbody id=rshop></tbody></table>
  </div>
</div>

<script>
let prev=null, openBase=null, hist=[], lastMatch=null;
const $=id=>document.getElementById(id);
function bar(lab,v,max){const w=max>0?Math.max(2,v/max*100):0;
 return `<div class=bar><span class=lab>${lab}</span><div class=track><div class=fill style="width:${w}%"></div></div><span class=v>${v}</span></div>`}
function delta(el,cur,base){if(base==null){el.textContent=' ';return}
 const d=cur-base; el.textContent=(d>0?'▲ +'+d:'– 0')+' 自打开'; el.className='d'+(d>0?'':' zero')}
async function tick(){
 let s; try{s=await (await fetch('/api/stats',{cache:'no-store'})).json()}catch(e){$('meta').innerHTML='<span class=err>服务未响应</span>';return}
 if(openBase==null) openBase={match:s.tour.match,entry:s.tour.entry};
 $('dot').style.background = (prev && (s.tour.match!==prev.tour.match))?'#37c871':'#8a8a92';
 $('k_match').textContent=s.tour.match; delta($('k_match_d'),s.tour.match,openBase.match);
 $('k_entry').textContent=s.tour.entry; delta($('k_entry_d'),s.tour.entry,openBase.entry);
 $('k_evwm').textContent=s.tour.events_with_match+' / '+s.ckpt_total;
 $('k_event').textContent='赛事目录 '+s.tour.event+' 届'; $('k_event').className='d';
 let rate='–';
 if(prev){const dc=(s.tour.match+s.tour.entry)-(prev.tour.match+prev.tour.entry);
   const dt=(s.ts-prev.ts)/60; if(dt>0) rate=Math.round(dc/dt)}
 $('k_rate').textContent=rate;
 $('k_shop').textContent = s.shop_total>0 ? ('装备 '+s.shop_total+' 条') : ' '; $('k_shop').className='d zero';
 const pc=s.ckpt_total?Math.min(100,s.ckpt_done/s.ckpt_total*100):0;
 $('p_fill').style.width=pc+'%';
 $('p_txt').textContent=`${s.ckpt_done} / ${s.ckpt_total} 届完成 · ${pc.toFixed(1)}%`;
 hist.push(s.tour.match); if(hist.length>60)hist.shift();
 const mn=Math.min(...hist),mx=Math.max(...hist),rg=mx-mn||1;
 $('spark').innerHTML=hist.map(v=>`<i style="height:${8+(v-mn)/rg*32}px"></i>`).join('');
 const t=s.tour, tmax=Math.max(t.series,t.event,t.entry,t.match,1);
 $('tourbars').innerHTML=bar('系列',t.series,tmax)+bar('赛事',t.event,tmax)+bar('名单',t.entry,tmax)+bar('对阵',t.match,tmax);
 $('rmatch').innerHTML=s.recent_match.map(m=>`<tr><td><span class=tag>${m.project||'—'}</span></td><td>${m.round||''}</td><td>${m.a} vs ${m.b}</td><td>${m.sets||''}</td><td class=sub>${m.event||''}</td></tr>`).join('')||'<tr><td colspan=5 class=sub>暂无</td></tr>';
 if(s.recent_match[0] && lastMatch!==s.recent_match[0].a+s.recent_match[0].b){lastMatch=s.recent_match[0].a+s.recent_match[0].b; const r=$('rmatch').firstChild; if(r)r.classList.add('flash')}
 // 装备区：无数据则隐藏（服务器只爬赛事时）
 if(s.shop_total>0){
   $('shopwrap').classList.remove('hide');
   const smax=Math.max(...s.shop.map(x=>x.count),1);
   $('shopbars').innerHTML=s.shop.map(x=>bar(x.cn,x.count,smax)).join('');
   $('rshop').innerHTML=s.recent_shop.map(x=>`<tr><td><span class=tag>${x.cat}</span></td><td>${x.brand||''}</td><td>${x.name}</td><td class=price>${x.price>0?'¥'+x.price:'—'}</td></tr>`).join('');
 } else { $('shopwrap').classList.add('hide'); }
 const age=((Date.now()/1000)-s.db_mtime);
 $('meta').innerHTML=`feed.db 最后写入 ${age<60?Math.round(age)+'秒前':(age/60).toFixed(1)+'分前'} · 刷新 ${new Date().toLocaleTimeString()} · 对阵 ${s.tour.match} 条`;
 prev=s;
}
tick(); setInterval(tick,2000);
</script></body></html>"""


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        if self.path.startswith("/api/stats"):
            body = json.dumps(stats()).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
        else:
            body = HTML.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print(f"[monitor] http://{HOST}:{PORT}   DB={DB}", flush=True)
    ThreadingHTTPServer((HOST, PORT), H).serve_forever()
