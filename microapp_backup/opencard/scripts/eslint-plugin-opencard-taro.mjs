const FORBIDDEN_APP_ENTRY_FILES = new Set([
  'app.ts',
  'app.tsx',
  'app.js',
  'app.jsx',
]);

const FORBIDDEN_HTML_TAGS = new Set([
  'div',
  'span',
  'section',
  'main',
  'img',
  'svg',
  'button',
  'input',
  'textarea',
  'ul',
  'li',
  'p',
]);

const noAppEntryRule = {
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在自定义 Feed 卡中创建 Taro App 入口文件（app.ts / app.tsx）。',
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename || context.getFilename?.() || '';
    const base = filename.split(/[/\\]/).pop() || '';
    if (!FORBIDDEN_APP_ENTRY_FILES.has(base)) {
      return {};
    }

    return {
      Program(node) {
        context.report({
          node,
          message:
            '自定义 Feed 卡不支持 app.ts / app.tsx 等 Taro App 入口。请删除该文件，' +
            '应用级使用 app.config.ts + app.css，页面逻辑写在 src/pages/index/index.tsx。',
        });
      },
    };
  },
};

const noHtmlTagsRule = {
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在 opencard TSX 中使用浏览器 HTML 标签，须使用 Taro 组件。',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const name = node.name;
        if (name.type !== 'JSXIdentifier') return;
        const tagName = name.name;
        // HTML 标签在 JSX 中为小写；PascalCase（Input、Button、View 等）为 Taro 组件，不应拦截。
        if (tagName !== tagName.toLowerCase()) return;
        if (!FORBIDDEN_HTML_TAGS.has(tagName)) return;
        context.report({
          node,
          message: `禁止使用 HTML 标签 <${tagName}>；请改用 Taro 组件（见 taro-dsl.md / components.md）。`,
        });
      },
    };
  },
};

export default {
  rules: {
    'no-app-entry': noAppEntryRule,
    'no-html-tags': noHtmlTagsRule,
  },
};
