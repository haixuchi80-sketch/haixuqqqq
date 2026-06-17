import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';

async function downloadZip(url, dest) {
  console.log(`Downloading ${url}...`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download ${url}: ${response.status} ${response.statusText}`);
  }
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(dest, Buffer.from(buffer));
  console.log(`Saved to ${dest}`);
}

async function main() {
  const zipPath = path.resolve('repo.zip');
  const extractPath = path.resolve('extracted');

  // Try main branch first, then master
  const urls = [
    'https://github.com/chihaixwewe/TINGTINGss/archive/refs/heads/main.zip',
    'https://github.com/chihaixwewe/TINGTINGss/archive/refs/heads/master.zip'
  ];

  let success = false;
  for (const url of urls) {
    try {
      await downloadZip(url, zipPath);
      success = true;
      break;
    } catch (e) {
      console.warn(`Could not download from ${url}:`, e.message);
    }
  }

  if (!success) {
    console.error('Failed to download ZIP archive from either main or master branch.');
    process.exit(1);
  }

  console.log('Extracting ZIP...');
  const zip = new AdmZip(zipPath);
  zip.extractAllTo(extractPath, true);
  console.log('Extraction complete!');

  // List extracted files to see what we got
  function listFiles(dir) {
    const list = [];
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        list.push(...listFiles(fullPath));
      } else {
        list.push(fullPath);
      }
    }
    return list;
  }

  const allFiles = listFiles(extractPath);
  console.log('Extracted files:');
  allFiles.forEach(f => console.log(path.relative(extractPath, f)));
}

main().catch(err => {
  console.error('Error in download script:', err);
  process.exit(1);
});
