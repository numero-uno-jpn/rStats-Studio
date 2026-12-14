import test from 'node:test';
import assert from 'node:assert/strict';
import { API_OPTION_DEFAULT_TOKEN, optionControlValue, isLibraryDefaultOptionToken, defineUniqueOption } from '../src/services/api-option-values.js';

test('library-default sentinel is distinct from a valid empty-string option', () => {
  assert.equal(optionControlValue(undefined), API_OPTION_DEFAULT_TOKEN);
  assert.equal(optionControlValue(''), '');
  assert.notEqual(optionControlValue(undefined), optionControlValue(''));
  assert.equal(isLibraryDefaultOptionToken(API_OPTION_DEFAULT_TOKEN), true);
  assert.equal(isLibraryDefaultOptionToken(''), false);
});

test('typed option rows preserve empty string, null, false, and zero without overwriting duplicate keys', () => {
  const options = {};
  defineUniqueOption(options, 'empty', '');
  defineUniqueOption(options, 'nil', null);
  defineUniqueOption(options, 'enabled', false);
  defineUniqueOption(options, 'offset', 0);
  assert.deepEqual(options, { empty:'', nil:null, enabled:false, offset:0 });
  assert.throws(() => defineUniqueOption(options, 'empty', 'overwritten'), /Duplicate option key: empty/);
});
