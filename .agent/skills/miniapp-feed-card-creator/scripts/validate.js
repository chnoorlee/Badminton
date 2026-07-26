const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const DynamicContentCardSchema = {
  AtmosphereInfo: {
    type: "object",
    description:
      "高光氛围与评分模块，必填。请务必先读取 StaticDataContent 里的 RecommendReasonSuffixList 第 1 条（索引 0），再根据其内容生成高光氛围与评分模块。",
    properties: {
      Title: {
        type: "string",
        maxLength: 15,
        description: "模块标题，如“今天和天秤座的相处氛围”",
      },
      HighlightText: {
        type: "string",
        maxLength: 15,
        description: "一句话总结高光部分，字数必须在15个字以内",
      },
      CustomText: {
        type: "string",
        maxLength: 60,
        description: "氛围总结文案，字数必须在60个字之间以内",
      },
      ScoreDataList: {
        type: "array",
        minItems: 3,
        maxItems: 5,
        description:
          "各项维度的得分列表，固定枚举：爱情、事业、财富、学习、人际五个字段，必填",
        items: {
          type: "object",
          properties: {
            Title: {
              type: "string",
              maxLength: 4,
              description: "维度名称，固定枚举：爱情、事业、财富、学习、人际",
            },
            Score: {
              type: "integer",
              minimum: 0,
              maximum: 100,
              description: "分数数值（0-100）",
            },
          },
          required: ["Title", "Score"],
        },
      },
    },
    required: ["Title", "CustomText", "ScoreDataList"],
  },
  IconTextListInfo: {
    type: "object",
    description:
      "展示图文组件，必填。请务必先读取 StaticDataContent 里的 RecommendReasonSuffixList 第 1 条（索引 0），再根据其内容生成展示图文组件。",
    properties: {
      Title: {
        type: "string",
        maxLength: 15,
        description: "模块标题，字数必须在15个字以内",
      },
      IconTextDataList: {
        type: "array",
        minItems: 2,
        maxItems: 2,
        items: {
          type: "object",
          properties: {
            IconImageURI: {
              type: "string",
              description:
                "图标 url，必须和StaticDataContent里IconTextListInfo字段里的IconUrl一致",
            },
            CustomText: {
              type: "string",
              maxLength: 40,
              description: "具体的行动建议或指引文案，字数必须在40个字以内",
            },
          },
          required: ["IconImageURI", "CustomText"],
        },
      },
    },
    required: ["Title", "IconTextDataList"],
  },
  IconAttributeListInfo: {
    type: "object",
    description:
      "图标组件，必填。请务必先读取 StaticDataContent 里的 RecommendReasonSuffixList 第 2 条（索引 1），再根据其内容生成图标组件。",
    properties: {
      Title: {
        type: "string",
        description: "模块标题",
      },
      AttributeDataList: {
        type: "array",
        minItems: 4,
        maxItems: 4,
        description: "数量固定为4个，给用户展示相关的属性或物品",
        items: {
          type: "object",
          properties: {
            IconImageURI: {
              type: "string",
              description:
                "图标的图片链接，必须和StaticDataContent里IconAttributeListInfo字段里的IconUrl一致",
            },
            Title: {
              type: "string",
              maxLength: 4,
              description: "类别标题，字数限制在4个字以内",
            },
            SubTitle: {
              type: "string",
              maxLength: 5,
              description: "某类别下的具体描述，字数限制在5个字以内",
            },
          },
          required: ["IconImageURI", "Title", "SubTitle"],
        },
      },
    },
    required: ["Title", "AttributeDataList"],
  },
  VideoListInfo: {
    type: "object",
    description: "视频列表组件（带视频总结能力），必填。",
    properties: {
      Title: {
        type: "string",
        description: "模块标题",
      },
      VideoDataList: {
        type: "array",
        description:
          "展示策略：调用抖音视频搜索工具搜索相关视频，工具必填输入参数为：关键词keyword=用户输入的内容或意图，返回条数count=2，并进行关键词匹配随机选取2个与本视频相关的视频展示，取结果中的video_list字段",
        minItems: 2,
        maxItems: 2,
        items: {
          type: "object",
          properties: {
            VideoTitle: {
              type: "string",
              description:
                "视频标题，取抖音视频搜索结果中的video_list字段的title字段",
            },
            VideoURL: {
              type: "string",
              description:
                "视频URL，取抖音视频搜索结果中的video_list字段的video_url字段，必须完整保留原始 URL，切勿截断或丢弃任何 query 参数",
            },
            VideoCover: {
              type: "string",
              description:
                "视频封面，取抖音视频搜索结果中的video_list字段的cover字段，必须完整保留原始 URL，切勿截断或丢弃任何 query 参数（如 x-expires 等）",
            },
            ItemID: {
              type: "string",
              description:
                "视频ID，取抖音视频搜索结果中的video_list字段的item_id字段",
            },
            AuthorName: {
              type: "string",
              maxLength: 20,
              description:
                "作者名及来源，取抖音视频搜索结果中的video_list字段的author_name字段",
            },
            AuthorIcon: {
              type: "string",
              description:
                "作者头像，取抖音视频搜索结果中的video_list字段的author_icon字段，必须完整保留原始 URL，切勿截断或丢弃任何 query 参数",
            },
            HighQualityText: {
              type: "string",
              description:
                "视频总结文案，取抖音视频搜索结果中的video_list字段的high_quality_text字段",
            },
            ShareLink: {
              type: "string",
              description:
                "视频分享链接，取抖音视频搜索结果中的video_list字段的share_link字段",
            },
          },
          required: [
            "VideoTitle",
            "VideoURL",
            "VideoCover",
            "ItemID",
            "AuthorName",
            "AuthorIcon",
            "HighQualityText",
            "ShareLink",
          ],
        },
      },
    },
    required: ["Title", "VideoDataList"],
  },
  ParagraphListInfo: {
    type: "array",
    description:
      "带标签的解析段落列表，纯文本组件，必填。请务必先读取 StaticDataContent 里的 RecommendReasonSuffixList 第 3 条（索引 2），再根据其内容生成带标签的解析段落列表。",
    minItems: 3,
    maxItems: 3,
    items: {
      type: "object",
      properties: {
        Title: {
          type: "string",
          maxLength: 10,
          description: "一句话总结段落核心结论标题，字数必须在10个字以内",
        },
        TagMap: {
          type: "object",
          description: "生成 1 个右上角标签，每个标签 1-4 个字及趋势Icon",
          properties: {
            TagText: {
              type: "string",
              minLength: 1,
              maxLength: 4,
              description: "标签文案，字数必须在1～4个字以内",
            },
            TagIcon: {
              type: "string",
              description:
                "趋势Icon的Url，结合标签文案，必须和StaticDataContent里的ParagraphListInfo字段里的IconUrl一致",
            },
          },
          required: ["TagText", "TagIcon"],
        },
        CustomText: {
          type: "string",
          maxLength: 60,
          description: "详细解析正文, 字数必须在60个字以内",
        },
      },
      required: ["Title", "TagMap", "CustomText"],
    },
  },
};

function checkAjvInstalled() {
  try {
    execSync("ajv help", { stdio: "ignore" });
  } catch (e) {
    console.log("ajv-cli not found. Installing globally...");
    execSync("npm install -g ajv-cli", { stdio: "inherit" });
  }
}

function loadTemplateStyleTypeSchemaMap(schemaDir) {
  const files = fs
    .readdirSync(schemaDir)
    .filter((f) => f.endsWith("-schema.json"))
    .sort();

  const byTemplateStyleType = new Map();
  for (const f of files) {
    const fp = path.join(schemaDir, f);
    let schema;
    try {
      schema = JSON.parse(fs.readFileSync(fp, "utf8"));
    } catch (e) {
      throw new Error(`Error parsing schema JSON: ${fp}: ${e.message}`);
    }

    const t =
      schema &&
      schema.properties &&
      schema.properties.TemplateStyleType &&
      schema.properties.TemplateStyleType.const;
    if (typeof t !== "number") continue;

    if (byTemplateStyleType.has(t)) {
      throw new Error(
        `Duplicate TemplateStyleType ${t} in schemas: ${byTemplateStyleType.get(t)} and ${fp}`,
      );
    }
    byTemplateStyleType.set(t, fp);
  }
  return byTemplateStyleType;
}

// 跨字段校验规则注册表：以 schema 文件名为 key，避免不同卡型字段约束冲突。
// 每个规则接收 (data) 并返回错误字符串数组（无错误则返回空数组）。
// 用法示例：
//   "xxx-card-schema.json": [
//     function checkSomeCrossFieldRule(data) {
//       if (/* 违反业务规则 */) {
//         return ["错误描述。\n  Fix: 修复指引"];
//       }
//       return [];
//     },
//   ],
const crossFieldValidators = {};

// 阻塞型错误：缺这些信息后续无法继续校验，必须立即退出。
function failFast(message) {
  console.error(`\n[Validation Failed] ${message}`);
  process.exit(1);
}

// 把所有可批量聚合的错误一次性输出，便于模型一次性修复。
function reportAndExit(errors) {
  console.error(
    `\n[Validation Failed] Found ${errors.length} issue(s). Please fix ALL of them in a single revision before re-running validation.\n`,
  );
  errors.forEach((err, i) => {
    console.error(`(${i + 1}) ${err}\n`);
  });
  process.exit(1);
}

function main() {
  const workDir = process.env.WORKSPACE_DIR || path.join(__dirname, "..");
  const appId = process.env.APP_ID || "";
  const cardAppId = process.env.OPEN_CARD_ID || "";

  const jsonPath = path.join(workDir, "microapp/feed/feed-card.json");
  if (!fs.existsSync(jsonPath)) {
    failFast(
      `Target file not found: ${jsonPath}\n  Fix: Create ${jsonPath} with the required feed-card configuration before running validation.`,
    );
  }

  let data;
  try {
    const fileContent = fs.readFileSync(jsonPath, "utf8");
    data = JSON.parse(fileContent);
  } catch (e) {
    failFast(
      `Invalid JSON syntax in ${jsonPath}: ${e.message}\n  Fix: Check trailing commas, unmatched brackets, unescaped quotes, and re-emit syntactically valid JSON.`,
    );
  }

  const templateType = data.TemplateType;
  const templateStyleType = data.TemplateStyleType;

  if (typeof templateType !== "number") {
    failFast(
      `TemplateType must be a number, got ${typeof templateType} (${JSON.stringify(templateType)}).\n  Fix: Set TemplateType to one of the supported numeric template ids defined under references/schemas/.`,
    );
  }

  const schemaDir = path.join(__dirname, "../references", "schemas");
  let schemaMap;
  try {
    schemaMap = loadTemplateStyleTypeSchemaMap(schemaDir);
  } catch (e) {
    failFast(`Failed to load schema map from ${schemaDir}: ${e.message}`);
  }

  // 历史卡用 templateType 兜底
  const schemaKey = templateStyleType || templateType;
  const schemaPath = schemaMap.get(schemaKey);
  if (!schemaPath) {
    const keyName = templateStyleType ? "TemplateStyleType" : "TemplateType";
    failFast(
      `Unknown ${keyName} ${JSON.stringify(schemaKey)}.\n  Fix: Do not guess the value. Follow SKILL.md steps 1-2: confirm the card type with the user, then use the Read tool to load the corresponding schema under references/schemas/.`,
    );
  }

  if (!fs.existsSync(schemaPath)) {
    failFast(`Schema file missing on disk: ${schemaPath}`);
  }

  checkAjvInstalled();

  // 以下错误都聚合到 errors 数组，一次性反馈给模型，避免多轮交互。
  const errors = [];

  if (appId && data.AppID !== appId) {
    errors.push(
      `AppID mismatch: expected "${appId}", got "${data.AppID}".\n  Fix: Update AppID to "${appId}" and regenerate PageURL so its query parameters reflect the new AppID.`,
    );
  }

  // 自定义卡需要指定 CardAppID
  if (templateStyleType === 6 && cardAppId && data.CardAppID !== cardAppId) {
    errors.push(
      `CardAppID mismatch: expected "${cardAppId}", got "${data.CardAppID}".\n  Fix: Update CardAppID to "${cardAppId}" (TemplateStyleType=6 requires this exact value).`,
    );
  }

  let ajvOutput = "";
  let ajvFailed = false;
  try {
    execSync(`ajv validate -s "${schemaPath}" -d "${jsonPath}" --all-errors`, {
      stdio: "pipe",
    });
  } catch (e) {
    ajvFailed = true;
    ajvOutput = [e.stdout, e.stderr]
      .filter(Boolean)
      .map((buf) => buf.toString())
      .join("\n")
      .trim();
  }

  if (ajvFailed) {
    errors.push(
      `JSON Schema validation failed (schema: ${path.basename(schemaPath)}). Raw ajv errors:\n${ajvOutput}\n  Fix: For each error above, locate the offending field via the instancePath, and adjust value/type/length/enum to satisfy the rule. All listed errors must be fixed together.`,
    );
  }

  // 跨字段校验：根据当前 schema 路由到对应规则集，避免不同卡型字段约束冲突。
  const schemaFile = path.basename(schemaPath);
  const validators = crossFieldValidators[schemaFile] || [];
  for (const validate of validators) {
    errors.push(...validate(data));
  }

  if (errors.length > 0) {
    reportAndExit(errors);
  }

  // 更新动态内容卡里的JSON 文件中的 DataSchema 字段
  if (templateType === 5 && (!templateStyleType || templateStyleType === 5)) {
    try {
      data.DataSchema = DynamicContentCardSchema;
      fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
    } catch (error) {
      failFast(`Failed to write DataSchema back to JSON: ${error.message}`);
    }
  }

  // 更新 Timestamp 字段
  data.__timestamp = Date.now();
  try {
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {}

  console.log("All validations passed!");
}

main();
