#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const OUT_FILE = path.resolve(__dirname, '..', 'src', 'data', 'devStories.ts');

const STUB = `// AUTO-GENERATED stub. Run \`npm run dev:preview\` to populate with CSV rows.
import type { Story } from '../types';

export interface DevStoryMeta { type: 'A' | 'B' | 'C' | 'D'; slug: string; rowName: string; }

export const devStories: Story[] = [];
export const devStoriesMeta: DevStoryMeta[] = [];
`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, STUB, 'utf8');
console.log('Reset', OUT_FILE);
