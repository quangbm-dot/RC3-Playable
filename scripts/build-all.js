import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

const dataFile = path.resolve('src/data/data.ts')
const content = fs.readFileSync(dataFile, 'utf8')

// Regex tìm export const name: StoryPath
const regex = /export\s+const\s+(\w+)\s*:\s*StoryPath/g
const matches = [...content.matchAll(regex)].map(m => m[1])

if (!matches.length) {
  console.log('❌ No data exports found in src/data/data.ts')
  process.exit(1)
}

// Network bạn muốn build inline (VD unity hoặc tiktok)
const targetNetwork = process.env.NETWORK || 'unity'

console.log(`📦 Building stories for: ${matches.join(', ')}`)
console.log(`🎯 Target ad network: ${targetNetwork}\n`)

for (const storyName of matches) {
  const outDir = path.resolve('dist', storyName)
  console.log(`🚀 Building story: ${storyName}`)

  // Step 1 — Build từng story riêng
  execSync(`cross-env STORY_NAME=${storyName} vite build --outDir ${outDir}`, { stdio: 'inherit' })

  // Step 2 — Chạy inline cho story vừa build
  console.log(`🧩 Running inline script for ${storyName}`)
  execSync(`node build-inline.cjs ${targetNetwork}`, { stdio: 'inherit' })
}

console.log('\n✅ All stories built & inlined successfully!')
