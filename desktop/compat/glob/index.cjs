const engine = require('glob');

// Glob 7 treated backslashes as path separators in patterns on Windows.
function legacyOptions(options) {
  return process.platform === 'win32' ? { windowsPathsNoEscape: true, ...options } : options;
}

// ASAR and rimraf still use the callback and callable exports from glob 7.
function glob(pattern, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = undefined;
  }
  engine.glob(pattern, legacyOptions(options)).then(
    (matches) => callback(null, matches),
    (error) => callback(error),
  );
}

const sync = (pattern, options) => engine.globSync(pattern, legacyOptions(options));

module.exports = Object.assign(glob, engine, { glob, globSync: sync, sync });
