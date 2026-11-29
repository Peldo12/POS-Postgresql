const { md5 } = require('./crypto');

function create(key, options) {
  if (options.id) {
    return `${key}:${options.id}`;
  }

  return md5(`${key}s`, options);
}

module.exports = { create };
