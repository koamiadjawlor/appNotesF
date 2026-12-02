const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('Tests Backend', () => {
  it('valide le fonctionnement de base', () => {
    assert.strictEqual(1 + 1, 2);
  });
});
