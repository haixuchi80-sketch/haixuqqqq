import fs from 'fs';
import path from 'path';

const srcDir = path.resolve('extracted/TINGTINGss-main');
const destDir = path.resolve('.');

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(
        path.join(src, childItemName),
        path.join(dest, childItemName)
      );
    });
  } else {
    // If destination already exists, delete it first to avoid conflicts
    if (fs.existsSync(dest)) {
      fs.unlinkSync(dest);
    }
    fs.copyFileSync(src, dest);
  }
}

async function main() {
  if (!fs.existsSync(srcDir)) {
    console.error(`Source directory ${srcDir} does not exist`);
    process.exit(1);
  }

  console.log('Cleaning old src directory...');
  if (fs.existsSync('src')) {
    fs.rmSync('src', { recursive: true, force: true });
  }

  console.log('Copying files from extracted repo...');
  fs.readdirSync(srcDir).forEach((item) => {
    const srcPath = path.join(srcDir, item);
    const destPath = path.join(destDir, item);
    console.log(`Copying ${item}...`);
    copyRecursiveSync(srcPath, destPath);
  });

  console.log('Removing temporary download files...');
  if (fs.existsSync('extracted')) {
    fs.rmSync('extracted', { recursive: true, force: true });
  }
  if (fs.existsSync('repo.zip')) {
    fs.unlinkSync('repo.zip');
  }

  console.log('Copy complete!');
}

main().catch(err => {
  console.error('Error in copy script:', err);
  process.exit(1);
});
