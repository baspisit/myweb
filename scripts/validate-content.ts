import fs from 'node:fs';
import path from 'node:path';
import { labClusterSummarySchema } from '../src/schemas/lab-status.schema';
import { collectLocalAssetPaths, validateContent } from '../src/lib/validation';

validateContent();

const publicDir = path.resolve(process.cwd(), 'public');
const missingAssets = collectLocalAssetPaths().filter((assetPath) => {
  const fullPath = path.join(publicDir, assetPath.replace(/^\/+/, ''));
  return !fs.existsSync(fullPath);
});

if (missingAssets.length > 0) {
  throw new Error(`Missing public assets referenced in content data:\n- ${missingAssets.join('\n- ')}`);
}

const requiredPublicFiles = [
  '_headers',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'images/branding/og-default.png',
];

for (const relPath of requiredPublicFiles) {
  const fullPath = path.join(publicDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required public file: public/${relPath}`);
  }
}

const publicLabStatusPath = path.join(publicDir, 'data/lab-status.json');
if (fs.existsSync(publicLabStatusPath)) {
  const parsed = JSON.parse(fs.readFileSync(publicLabStatusPath, 'utf-8')) as unknown;
  labClusterSummarySchema.parse(parsed);
}

console.log('Content validation passed.');
