/*
 * Setup script to integrate the Kiwi SDK (v1.0.22) into the Spectre Wallet repository.
 *
 * The Kiwi source is provided as a zip archive (`sdk-kiwi-main.zip`) at the root of the
 * monorepo.  Running this script will unzip the archive into a temporary directory
 * and copy its `src` and `wasm` directories into `spectre-wallet/core/kiwi`.  Any
 * existing contents of `core/kiwi` are removed beforehand.  This allows the
 * application to reference the Kiwi code locally without pulling it from npm.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Resolve important paths.  The script resides in spectre-wallet/scripts, so the
// project root is one level up.  The zip file lives in the monorepo root (two
// levels up from this file).
const projectRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(projectRoot, '..');
const zipPath = path.join(repoRoot, 'sdk-kiwi-main.zip');

// Destination for the Kiwi code inside the spectre-wallet project.
const kiwiDest = path.join(projectRoot, 'core', 'kiwi');

// Temporary directory used to extract the zip file.  It will be removed at the
// end of the script.
const tmpDir = path.join(projectRoot, '.kiwi_tmp');

/**
 * Utility to remove a directory recursively.  Ignores missing directories.
 * @param {string} target - path to remove
 */
function removeDir(target) {
  try {
    fs.rmSync(target, { recursive: true, force: true });
  } catch (err) {
    // ignore
  }
}

/**
 * Copy a directory recursively.  Creates the destination if it does not exist.
 * @param {string} src - source directory
 * @param {string} dest - destination directory
 */
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true, force: true });
}

/**
 * Ensure the required external commands are available.  The script relies on
 * the `unzip` utility to extract the archive.  If `unzip` is not present on
 * the system the script will abort with an error.
 */
function assertDeps() {
  try {
    execSync('unzip -v', { stdio: 'ignore' });
  } catch (err) {
    console.error('Error: unzip command not found.  Please install unzip and try again.');
    process.exit(1);
  }
}

/**
 * Main entry point.  Orchestrates extraction and copying of the Kiwi SDK.
 */
function main() {
  assertDeps();

  if (!fs.existsSync(zipPath)) {
    console.error(`Kiwi archive not found at ${zipPath}.  Make sure sdk-kiwi-main.zip is present at the repository root.`);
    process.exit(1);
  }

  console.log('Preparing to extract Kiwi SDK…');

  // If there is an existing README inside core/kiwi, preserve its contents so
  // that documentation is not lost when the folder is wiped.
  let preservedReadme = undefined;
  const readmePath = path.join(kiwiDest, 'README.md');
  if (fs.existsSync(readmePath)) {
    preservedReadme = fs.readFileSync(readmePath, 'utf8');
  }

  // Clean up any previous temporary directory and destination.
  removeDir(tmpDir);
  removeDir(kiwiDest);

  // Create a fresh temporary directory.
  fs.mkdirSync(tmpDir, { recursive: true });

  // Extract the zip into the temporary directory.  The archive contains a
  // top‑level folder called sdk‑kiwi‑main.
  execSync(`unzip -qq ${zipPath} -d ${tmpDir}`);

  const extractedRoot = path.join(tmpDir, 'sdk-kiwi-main');
  const srcDir = path.join(extractedRoot, 'src');
  const wasmDir = path.join(extractedRoot, 'wasm');

  if (!fs.existsSync(srcDir) || !fs.existsSync(wasmDir)) {
    console.error('Unexpected archive structure: missing src/ or wasm/ directories.');
    process.exit(1);
  }

  // Copy the SDK sources into core/kiwi.  We mirror the layout of the
  // original repository so that imports work as expected.
  console.log('Copying Kiwi sources into core/kiwi…');
  copyDir(srcDir, path.join(kiwiDest, 'src'));
  copyDir(wasmDir, path.join(kiwiDest, 'wasm'));

  // Restore the README if it was present before.
  if (preservedReadme !== undefined) {
    fs.writeFileSync(path.join(kiwiDest, 'README.md'), preservedReadme, 'utf8');
  }

  console.log('Kiwi SDK has been successfully extracted into core/kiwi.');

  // Clean up temporary directory.
  removeDir(tmpDir);
}

main();