#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { execSync, spawnSync } from 'child_process'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')

const FEED_CARD_PATH = path.join(ROOT, 'feed/feed-card.json')
const CUSTOM_CARD_SCHEMA_CANDIDATES = [
  '/workspace/project/.agent/skills/miniapp-feed-card-creator-v2/references/schemas/custom-card-schema.json',
  '/workspace/project/.agent/skills/miniapp-feed-card-creator/references/schemas/custom-card-schema.json',
]
const CUSTOM_FEED_TEMPLATE_STYLE_TYPE = 6
const OPENCARD_DIR = path.join(ROOT, 'opencard')

function tryResolveCustomCardSchemaPath() {
  const override = process.env.FEED_CARD_SCHEMA_PATH
  if (override) {
    if (fs.existsSync(override)) {
      return override
    }
    fail(`FEED_CARD_SCHEMA_PATH not found: ${override}`)
  }

  for (const candidate of CUSTOM_CARD_SCHEMA_CANDIDATES) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return null
}

function getTemplateStyleType(feedCard) {
  return Number(feedCard.TemplateStyleType)
}

function assertCustomFeedTemplateStyleType(feedCard) {
  const templateStyleType = getTemplateStyleType(feedCard)

  if (templateStyleType !== CUSTOM_FEED_TEMPLATE_STYLE_TYPE) {
    const details = []
    if (feedCard.TemplateStyleType === undefined || Number.isNaN(templateStyleType)) {
      details.push('缺少 TemplateStyleType 字段')
    } else {
      details.push(`当前 TemplateStyleType=${feedCard.TemplateStyleType}`)
    }

    failCustomFeedRequirements([
      `必须生成 TemplateStyleType 为 ${CUSTOM_FEED_TEMPLATE_STYLE_TYPE} 的 feed/feed-card.json（自定义 Feed 卡）`,
      ...details,
    ])
  }
}

function validateCustomFeedCardWhenSchemaMissing(feedCard) {
  assertCustomFeedTemplateStyleType(feedCard)
  console.warn(
    '[validate-feed-card-rules] WARN: custom-card-schema.json 未找到，已降级仅校验 TemplateStyleType=6',
  )
  console.log('[validate-feed-card-rules] OK: feed/feed-card.json TemplateStyleType=6')
}

function fail(message) {
  console.error(`[validate-feed-card-rules] ERROR: ${message}`)
  process.exit(1)
}

function failCustomFeedRequirements(requirements) {
  console.error('[validate-feed-card-rules] ERROR: ========================================')
  console.error('[validate-feed-card-rules] ERROR: LINT BLOCKER: 检测到自定义 Feed 卡')
  console.error('[validate-feed-card-rules] ERROR: 自定义 Feed 卡必须满足以下要求:')
  for (const requirement of requirements) {
    console.error(`[validate-feed-card-rules] ERROR: - ${requirement}`)
  }
  console.error('[validate-feed-card-rules] ERROR: ========================================')
  process.exit(1)
}

function readFeedCard(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    fail(`failed to parse ${filePath}: ${detail}`)
  }
}

function hasCommand(command) {
  try {
    execSync(`command -v ${command}`, { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function runAjvValidate(schemaPath) {
  const args = ['validate', '-s', schemaPath, '-d', FEED_CARD_PATH]

  if (hasCommand('ajv')) {
    return spawnSync('ajv', args, { encoding: 'utf8' })
  }

  console.warn('[validate-feed-card-rules] ajv CLI not found, installing ajv-cli globally...')
  try {
    execSync('npm install -g ajv-cli', { stdio: 'inherit' })
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    console.warn(`[validate-feed-card-rules] global install failed: ${detail}`)
  }

  if (hasCommand('ajv')) {
    return spawnSync('ajv', args, { encoding: 'utf8' })
  }

  console.warn('[validate-feed-card-rules] falling back to npx ajv-cli...')
  return spawnSync('npx', ['--yes', 'ajv-cli', ...args], {
    encoding: 'utf8',
    cwd: ROOT,
  })
}

function formatAjvErrors(output) {
  const messages = [...output.matchAll(/message:\s*"([^"]+)"/g)].map((match) => match[1])
  if (messages.length > 0) {
    return messages
  }

  const missing = [...output.matchAll(/missingProperty:\s*'([^']+)'/g)].map(
    (match) => `missing required property: ${match[1]}`,
  )
  if (missing.length > 0) {
    return missing
  }

  return output
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.endsWith(' invalid') && !line.endsWith(' valid'))
}

function validateFeedCardSchema(feedCard) {
  const schemaPath = tryResolveCustomCardSchemaPath()

  if (!schemaPath) {
    validateCustomFeedCardWhenSchemaMissing(feedCard)
    return
  }

  const result = runAjvValidate(schemaPath)
  const output = [result.stdout, result.stderr].filter(Boolean).join('\n').trim()

  if (result.error) {
    fail(`ajv validate failed to run: ${result.error.message}`)
  }

  if (result.status === 0) {
    console.log(`[validate-feed-card-rules] OK: feed/feed-card.json matches ${schemaPath}`)
    return
  }

  const ajvErrors = formatAjvErrors(output)
  failCustomFeedRequirements([
    `feed/feed-card.json 必须符合 Feed 卡 Skill 的 custom-card-schema.json（${schemaPath}）`,
    ...ajvErrors.slice(0, 8),
  ])
}

function main() {
  const hasOpencard = fs.existsSync(OPENCARD_DIR)

  if (hasOpencard && !fs.existsSync(FEED_CARD_PATH)) {
    failCustomFeedRequirements([
      '需要根据 feed card skill 的指引生成 feed/feed-card.json（自定义 Feed 卡）',
    ])
  }

  if (!fs.existsSync(FEED_CARD_PATH)) {
    return
  }

  if (hasOpencard) {
    const feedCard = readFeedCard(FEED_CARD_PATH)
    validateFeedCardSchema(feedCard)
    return
  }

  const feedCard = readFeedCard(FEED_CARD_PATH)
  const templateStyleType = getTemplateStyleType(feedCard)

  if (templateStyleType === CUSTOM_FEED_TEMPLATE_STYLE_TYPE) {
    failCustomFeedRequirements(['存在 opencard 子应用'])
  }
}

main()
