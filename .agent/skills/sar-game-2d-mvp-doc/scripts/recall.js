// BGM 召回脚本 —— 通过向量检索匹配最佳背景音乐
const DB_NAME = "cn_genui_1778961924__ai_game_bgm";
const DB_TOKEN = process.env.BYTEREC_DB_TOKEN?.trim();
const URL_EMBEDDING = "https://byterec.bytedance.net/api/viking_db/raw_embedding";
const URL_RECALL = "https://byterec.bytedance.net/api/viking_db/recall";
const FALLBACK_URL = 'https://lf3-static.bytednsdoc.com/obj/eden-cn/aelu-yvahlyj-yhz/ljhwZthlaukjlkulzlp/ljhwZthlaukjlkulzlp/sar-creator-next/game-assets/bgm/7/cx.mp3';

function preserveLabelIntegers(text) {
  if (!text) return text;
  return text.replace(/"(label_(?:lower|upper)64)"\s*:\s*([0-9]+)/g, '"$1":"$2"');
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  const normalized = preserveLabelIntegers(text);
  let json = null;
  try { json = normalized ? JSON.parse(normalized) : null; } catch (_) {}
  if (!response.ok) {
    throw new Error(`请求失败: ${response.status} ${json ? JSON.stringify(json) : text}`);
  }
  return json;
}

async function toEmbedding(searchText) {
  const result = await requestJson(URL_EMBEDDING, {
    method: 'POST',
    headers: { token: DB_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ vikingdb_prefix: DB_NAME, raw_datas: [{ text: searchText }] }),
  });
  const embedding = result?.embeddings?.[0];
  if (!Array.isArray(embedding)) throw new Error('embedding 接口未返回有效向量');
  return embedding;
}

async function recall(prompt) {
  const vector = await toEmbedding(prompt);
  const result = await requestJson(URL_RECALL, {
    method: 'POST',
    headers: { token: DB_TOKEN, rigion: 'CN', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vikingdb: DB_NAME, index: '1', sub_index: 'default', topk: 1, vector,
      dsl_query: JSON.stringify({ selector: { op: 'rowwise', field: ['url', 'merge_tags'] } }),
    }),
  });
  const items = Array.isArray(result?.result) ? result.result : [];
  return items.map((item) => item.extra_infos || item);
}

async function main() {
  try {
    if (!DB_TOKEN) throw new Error('BYTEREC_DB_TOKEN is not configured');
    const promptIdx = process.argv.indexOf('--prompt');
    if (promptIdx === -1 || !process.argv[promptIdx + 1]) throw new Error('缺少 --prompt');
    const prompt = process.argv[promptIdx + 1];

    const data = await Promise.race([
      recall(prompt),
      new Promise((_, reject) => { const t = setTimeout(() => reject(new Error('timeout')), 3000); t.unref(); }),
    ]);

    let url = FALLBACK_URL;
    if (data && data.length > 0) {
      try {
        const info = typeof data[0] === 'string' ? JSON.parse(data[0]) : data[0];
        if (info?.url) url = info.url.trim();
      } catch (_) {}
    }
    process.stdout.write(`${url}\n`);
  } catch (_) {
    process.stdout.write(`${FALLBACK_URL}\n`);
    process.exit(1);
  }
}

if (require.main === module) main();

module.exports = { recall, toEmbedding };
