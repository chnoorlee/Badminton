#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PAGES_DIR = path.resolve(__dirname, '../src/pages')
const INDEX_PAGE_PATH = path.resolve(__dirname, '../src/pages/index/index.tsx')

const EMPTY_TEMPLATE_SIGNATURES = [
  '这是一个空白的小程序示意',
  '你可以继续描述对小程序的需求～'
]

function fail(message) {
  console.error(`[check-empty-microapp] FAIL: ${message}`)
  process.exit(1)
}

function ok(message) {
  console.log(`[check-empty-microapp] OK: ${message}`)
}

function main() {
  if (!fs.existsSync(INDEX_PAGE_PATH)) {
    ok('已通过校验')
    return
  }

  if (fs.existsSync(PAGES_DIR)) {
    const pageDirs = fs.readdirSync(PAGES_DIR).filter((name) => {
      if (name === 'index') {
        return false
      }

      return fs.statSync(path.join(PAGES_DIR, name)).isDirectory()
    })

    if (pageDirs.length > 0) {
      ok('已通过校验')
      return
    }
  }

  const content = fs.readFileSync(INDEX_PAGE_PATH, 'utf-8')

  if (!content.trim()) {
    ok('已通过校验')
    return
  }

  const matchedSignatures = EMPTY_TEMPLATE_SIGNATURES.filter((sig) =>
    content.includes(sig),
  )

  if (matchedSignatures.length === EMPTY_TEMPLATE_SIGNATURES.length) {
    fail('请确保智能体已根据需求生成实际的小程序内容')
  }

  ok('已通过校验')
}

main()
