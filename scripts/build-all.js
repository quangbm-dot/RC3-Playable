// scripts/build-all.js
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// === Đọc danh sách export từ src/data/data.ts ===
const dataFile = path.resolve('src/data/data.ts');
const content = fs.readFileSync(dataFile, 'utf8');
const regex = /export\s+const\s+(\w+)\s*:\s*StoryPath/g;
const matches = [...content.matchAll(regex)].map(m => m[1]);

if (!matches.length) {
  console.log('❌ No data exports found in src/data/data.ts');
  process.exit(1);
}

// === Chọn network muốn inline (có thể set bằng ENV: NETWORK=tiktok npm run buildAll)
const targetNetwork = process.env.NETWORK || 'unity';

console.log(`📦 Building stories for: ${matches.join(', ')}`);
console.log(`🎯 Target ad network: ${targetNetwork}\n`);

// === Build từng story và inline ngay sau đó ===
for (const storyName of matches) {
  const outDir = path.resolve('dist', storyName);
  console.log(`🚀 Building story: ${storyName}`);

  // 1️⃣ Build từng story riêng biệt
  execSync(`cross-env VITE_STORY_NAME=${storyName} vite build --outDir "${outDir}"`, {
    stdio: 'inherit',
  });

  // 2️⃣ Gọi build-inline ngay sau mỗi story build xong
  console.log(`🧩 Running inline script for ${storyName} (${targetNetwork})...`);
  const safeOutDir = `"${outDir.replace(/\\/g, "/")}"`; // escape path cho Windows
  execSync(`node build-inline.cjs ${targetNetwork} ${safeOutDir}`, {
    stdio: 'inherit',
  });
}

console.log('\n✅ All stories built & inlined successfully!');
