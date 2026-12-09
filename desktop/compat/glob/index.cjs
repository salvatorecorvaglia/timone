const engine = require('glob');

// ASAR and rimraf still use the callback and callable exports from glob 7.
function glob(pattern, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = undefined;
  }
  engine.glob(pattern, options).then(
    (matches) => callback(null, matches),
    (error) => callback(error),
  );
}

module.exports = Object.assign(glob, engine, { glob, sync: engine.globSync });
