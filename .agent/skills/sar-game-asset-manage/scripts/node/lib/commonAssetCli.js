const fs = require('fs');

function printUsage(usage) {
  console.log(usage.trim());
}

function requireValue(argv, index, optionName) {
  const value = argv[index];
  if (!value || value.startsWith('--')) {
    throw new Error(`${optionName} requires a value`);
  }
  return value;
}

function readPromptFromFile(filePath) {
  return fs.readFileSync(filePath, 'utf-8').trim();
}

function parseCommonArgs(argv, config) {
  const {
    usage,
    required = [],
    valueOptions = [],
    booleanOptions = [],
    defaults = {},
  } = config;

  if (argv.includes('--help') || argv.includes('-h')) {
    printUsage(usage);
    process.exit(0);
  }

  const allowedValueOptions = new Set([
    'prompt',
    'prompt-file',
    'name',
    'cdn-dir',
    'work-dir',
    ...valueOptions,
  ]);
  const allowedBooleanOptions = new Set(['keep-workdir', ...booleanOptions]);
  const result = { ...defaults, keepWorkdir: false };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }

    const key = arg.slice(2);
    if (allowedBooleanOptions.has(key)) {
      result[toCamelCase(key)] = true;
      continue;
    }

    if (!allowedValueOptions.has(key)) {
      throw new Error(`Unknown option: ${arg}`);
    }

    result[toCamelCase(key)] = requireValue(argv, ++i, arg);
  }

  if (result.promptFile) {
    result.prompt = readPromptFromFile(result.promptFile);
  }

  for (const key of required) {
    if (!String(result[key] || '').trim()) {
      throw new Error(`Missing required option: --${toKebabCase(key)}`);
    }
  }

  return result;
}

function toCamelCase(value) {
  return value.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

function toKebabCase(value) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

module.exports = {
  parseCommonArgs,
  printUsage,
};
