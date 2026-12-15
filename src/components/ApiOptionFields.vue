<script setup>
defineOptions({ name:'ApiOptionFields' });
const props = defineProps({
  fields: { type:Array, default:() => [] },
  options: { type:Object, default:() => ({}) },
  path: { type:Array, default:() => [] },
  text: { type:Object, required:true },
});
const emit = defineEmits(['change']);

function valueAt(key) {
  return props.options && Object.prototype.hasOwnProperty.call(props.options, key)
    ? props.options[key]
    : undefined;
}
function hasValue(key) {
  return Boolean(props.options && Object.prototype.hasOwnProperty.call(props.options, key));
}
function toggleOptional(field, enabled) {
  emit('change', { path:[...props.path, field.key], field, enabled });
}
function optionToken(option) {
  const value = option && typeof option === 'object' ? option.value : option;
  return String(value);
}
function optionLabel(option) {
  return option && typeof option === 'object' ? option.label : String(option);
}
function suggestionListId(field) {
  return 'api-option-suggestions-' + [...props.path, field.key].join('-').replace(/[^A-Za-z0-9_-]/g, '-');
}
function update(field, raw, valueField = field) {
  emit('change', { path:[...props.path, field.key], field:valueField, raw });
}
function unionValue(field) {
  const value = valueAt(field.key);
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value[field.discriminator] ?? ''
    : '';
}
function simpleUnionBranch(field) {
  const value = valueAt(field.key);
  if (field.type === 'nullableNumber' || field.type === 'nullableNumberOrString') return value === null ? 'null' : typeof value === 'number' ? 'number' : typeof value === 'string' ? 'string' : '';
  if (field.type === 'nullableString') return value === null ? 'null' : typeof value === 'string' ? 'string' : '';
  if (field.type === 'nullableStringOrFalse') return value === null ? 'null' : value === false ? 'false' : typeof value === 'string' ? 'string' : '';
  if (field.type === 'nullableBoolean') return value === null ? 'null' : typeof value === 'boolean' ? 'boolean' : '';
  if (field.type === 'numberOrArray') return Array.isArray(value) ? 'array' : typeof value === 'number' ? 'number' : '';
  if (field.type === 'numberStringOrArray') return Array.isArray(value) ? 'array' : typeof value === 'number' ? 'number' : typeof value === 'string' ? 'string' : '';
  if (field.type === 'stringOrArray' || field.type === 'numberArrayOrString' || field.type === 'nullableStringOrArray') {
    return Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value === 'string' ? 'string' : '';
  }
  if (field.type === 'booleanOrNumber') return typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : '';
  if (field.type === 'booleanOrArray' || field.type === 'booleanOrStringArray' || field.type === 'booleanOrBooleanArray') return Array.isArray(value) ? 'array' : typeof value === 'boolean' ? 'boolean' : '';
  if (field.type === 'numberOrString') return typeof value === 'number' ? 'number' : typeof value === 'string' ? 'string' : '';
  if (field.type === 'numberOrBoolean') return typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : '';
  return '';
}
function selectSimpleUnion(field, branch) {
  const value = branch === 'null' ? 'null'
    : branch === 'false' ? 'false'
      : branch === 'number' ? '0'
        : branch === 'boolean' ? 'false'
        : branch === 'string' ? ''
          : branch === 'array' ? '[]' : '';
  const type = branch === 'number' ? 'number'
    : branch === 'boolean' || branch === 'false' ? 'boolean'
      : branch === 'string' ? 'string' : 'json';
  update(field, value, { ...field, type });
}
function selectedUnionVariant(field) {
  const value = unionValue(field);
  return field.variants?.find((variant) => String(variant.value) === String(value));
}
function selectUnionVariant(field, raw) {
  const variant = field.variants?.find((item) => String(item.value) === String(raw));
  update(field, variant ? JSON.stringify({ [field.discriminator]:variant.value }) : '', { ...field, type:'json' });
}
function arrayValue(key) {
  const value = valueAt(key);
  return Array.isArray(value) ? value : [];
}
function updateArrayItem(field, index, raw) {
  let value = raw;
  if (field.itemKind === 'number') {
    if (raw === '') return;
    value = Number(raw);
    if (!Number.isFinite(value)) return;
  } else if (field.itemKind === 'boolean') {
    value = raw === 'true';
  }
  const next = [...arrayValue(field.key)];
  next[index] = value;
  update(field, next);
}
function restoreArrayItem(field, index, event) {
  if (field.itemKind !== 'number' || event.target.value !== '') return;
  const current = arrayValue(field.key)[index];
  if (current !== undefined) event.target.value = String(current);
}
function addArrayItem(field) {
  const initial = field.itemKind === 'number' ? 0 : field.itemKind === 'boolean' ? false : '';
  update(field, [...arrayValue(field.key), initial]);
}
function removeArrayItem(field, index) {
  const next = [...arrayValue(field.key)];
  next.splice(index, 1);
  update(field, next);
}
function recordValue(key) {
  const value = valueAt(key);
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
function recordEntries(key) {
  return Object.entries(recordValue(key));
}
function parseRecordValue(field, raw) {
  if (field.valueKind === 'number') {
    if (raw === '') return undefined;
    const value = Number(raw);
    return Number.isFinite(value) ? value : undefined;
  }
  if (field.valueKind === 'boolean') return raw === 'true';
  return raw;
}
function updateRecordEntry(field, oldKey, nextKey, raw) {
  const key = String(nextKey).trim();
  if (!key) return;
  const current = recordValue(field.key);
  if (key !== oldKey && Object.prototype.hasOwnProperty.call(current, key)) return;
  const value = parseRecordValue(field, raw);
  if (value === undefined) return;
  const next = { ...current };
  if (key !== oldKey) delete next[oldKey];
  Object.defineProperty(next, key, { value, enumerable:true, writable:true, configurable:true });
  update(field, next);
}
function addRecordEntry(field) {
  const next = { ...recordValue(field.key) };
  let index = Object.keys(next).length + 1;
  let key = 'factor' + index;
  while (Object.prototype.hasOwnProperty.call(next, key)) key = 'factor' + (++index);
  const value = field.valueKind === 'number' ? 0
    : field.valueKind === 'boolean' ? false
      : field.valueKind === 'select' ? (field.valueOptions?.[0] ?? '')
        : '';
  next[key] = value;
  update(field, next);
}
function removeRecordEntry(field, key) {
  const next = { ...recordValue(field.key) };
  delete next[key];
  update(field, next);
}
function forwardChange(change) {
  emit('change', change);
}
</script>

<template>
  <div class="api-option-fields">
    <div v-for="field in fields" :key="field.key" class="api-option-field" :class="{ 'api-option-child': path.length > 0 }" :data-option-key="field.key">
      <label v-if="field.optional" class="api-option-optional">
        <input type="checkbox" :checked="hasValue(field.key)" :data-option-enabled="field.key" @change="toggleOptional(field,$event.target.checked)" />
        <span>{{ text.useOption }}</span>
      </label>
      <div v-if="!field.optional || hasValue(field.key)" class="api-option-editor">
      <div v-if="field.type==='object' && field.children?.length" class="api-option-nested">
        <details>
          <summary :title="field.sourceType || field.description">{{ field.key }} · {{ text.nestedOptions }} ({{ field.children.length }})</summary>
          <ApiOptionFields
            :fields="field.children"
            :options="valueAt(field.key) && typeof valueAt(field.key)==='object' && !Array.isArray(valueAt(field.key)) ? valueAt(field.key) : {}"
            :path="[...path, field.key]"
            :text="text"
            @change="forwardChange"
          />
        </details>
      </div>
      <div v-else-if="['nullableNumber','nullableNumberOrString','nullableString','nullableBoolean','nullableStringOrFalse','numberOrArray','numberStringOrArray','stringOrArray','numberArrayOrString','booleanOrNumber','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','numberOrString','numberOrBoolean','nullableStringOrArray'].includes(field.type)" class="api-option-union">
        <select :value="simpleUnionBranch(field)" @change="selectSimpleUnion(field,$event.target.value)">
          <option value="">Use library default</option>
          <option v-if="['nullableNumber','nullableNumberOrString','nullableString','nullableBoolean','nullableStringOrFalse','nullableStringOrArray'].includes(field.type)" value="null">null</option>
          <option v-if="['nullableNumber','nullableNumberOrString','numberOrArray','numberStringOrArray','numberOrString','numberOrBoolean'].includes(field.type)" value="number">Number</option>
          <option v-if="['nullableString','nullableNumberOrString','nullableStringOrFalse','stringOrArray','numberArrayOrString','numberOrString','numberStringOrArray','nullableStringOrArray'].includes(field.type)" value="string">String</option>
          <option v-if="['nullableBoolean','booleanOrNumber','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','numberOrBoolean'].includes(field.type)" value="boolean">Boolean</option>
          <option v-if="field.type==='nullableStringOrFalse'" value="false">false</option>
          <option v-if="['numberOrArray','numberStringOrArray','stringOrArray','numberArrayOrString','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','nullableStringOrArray'].includes(field.type)" value="array">Array</option>
        </select>
        <input v-if="['nullableNumber','nullableNumberOrString','numberOrArray','numberStringOrArray','numberOrString','numberOrBoolean'].includes(field.type) && simpleUnionBranch(field)==='number'" type="number" step="any" :value="valueAt(field.key)" @input="update(field,$event.target.value,{ ...field, type:'number' })" />
        <template v-else-if="['nullableString','nullableNumberOrString','nullableStringOrFalse','stringOrArray','numberArrayOrString','numberOrString','numberStringOrArray','nullableStringOrArray'].includes(field.type) && simpleUnionBranch(field)==='string'">
          <input type="text" :list="field.suggestions?.length ? suggestionListId(field) : undefined" :value="valueAt(field.key)" @input="update(field,$event.target.value,{ ...field, type:'string' })" />
          <datalist v-if="field.suggestions?.length" :id="suggestionListId(field)">
            <option v-for="suggestion in field.suggestions" :key="suggestion" :value="suggestion"></option>
          </datalist>
        </template>
        <select v-else-if="['nullableBoolean','booleanOrNumber','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','numberOrBoolean'].includes(field.type) && simpleUnionBranch(field)==='boolean'" :value="String(valueAt(field.key))" @change="update(field,$event.target.value,{ ...field, type:'boolean' })">
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
        <div v-else-if="['numberOrArray','numberStringOrArray','stringOrArray','numberArrayOrString','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','nullableStringOrArray'].includes(field.type) && simpleUnionBranch(field)==='array'" class="api-array-editor">
          <div v-for="(item,index) in arrayValue(field.key)" :key="index" class="api-array-item">
            <input v-if="field.itemKind==='number'" type="number" step="any" :value="item" :aria-label="field.key + ' ' + (index + 1)" @input="updateArrayItem(field,index,$event.target.value)" @blur="restoreArrayItem(field,index,$event)" />
            <select v-else-if="field.itemKind==='boolean'" :value="String(item)" :aria-label="field.key + ' ' + (index + 1)" @change="updateArrayItem(field,index,$event.target.value)">
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
            <input v-else type="text" :value="item" :aria-label="field.key + ' ' + (index + 1)" @input="updateArrayItem(field,index,$event.target.value)" />
            <button type="button" class="api-array-remove" :aria-label="text.remove" @click="removeArrayItem(field,index)">×</button>
          </div>
          <button type="button" class="api-array-add" @click="addArrayItem(field)">＋ {{ text.addOption }}</button>
        </div>
      </div>
      <div v-else-if="field.type==='discriminatedUnion'" class="api-option-union">
        <label>
          <span>{{ field.discriminator }}</span>
          <select :value="unionValue(field)" @change="selectUnionVariant(field,$event.target.value)">
            <option value="">—</option>
            <option v-for="variant in field.variants" :key="String(variant.value)" :value="String(variant.value)">{{ variant.name }}</option>
          </select>
        </label>
        <ApiOptionFields
          v-if="selectedUnionVariant(field)"
          :fields="selectedUnionVariant(field).fields.filter((child) => child.key !== field.discriminator)"
          :options="recordValue(field.key)"
          :path="[...path, field.key]"
          :text="text"
          @change="forwardChange"
        />
      </div>
      <label v-else>
        <span :title="field.sourceType || field.description">
          {{ field.key }}
          <small v-if="field.default!==undefined">· default: {{ field.default===null?'automatic':field.default }}</small>
          <small v-if="field.sourceType">· {{ field.sourceType }}</small>
        </span>
        <select v-if="field.type==='select'" :value="valueAt(field.key)===undefined?'':String(valueAt(field.key))" @change="update(field,$event.target.value)">
          <option value="">Use library default</option>
          <option v-for="option in field.options" :key="optionToken(option)" :value="optionToken(option)">{{ optionLabel(option) }}</option>
        </select>
        <select v-else-if="field.type==='boolean'" :value="valueAt(field.key)===undefined?'':String(valueAt(field.key))" @change="update(field,$event.target.value)">
          <option value="">Use library default</option>
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
        <template v-else-if="field.type==='string'">
          <input type="text" :list="field.suggestions?.length ? suggestionListId(field) : undefined" :value="valueAt(field.key)??''" @input="update(field,$event.target.value)" />
          <datalist v-if="field.suggestions?.length" :id="suggestionListId(field)">
            <option v-for="suggestion in field.suggestions" :key="suggestion" :value="suggestion"></option>
          </datalist>
        </template>
        <input v-else-if="field.type==='number'" type="number" :min="field.min" :max="field.max" :step="field.step||'any'" :value="valueAt(field.key)??''" @input="update(field,$event.target.value)" />
        <textarea v-else-if="field.type==='json'" rows="2" :value="valueAt(field.key)===undefined?'':JSON.stringify(valueAt(field.key))" @change="update(field,$event.target.value)" placeholder="{}"></textarea>
        <div v-else-if="field.type==='array'" class="api-array-editor">
          <div v-for="(item,index) in arrayValue(field.key)" :key="index" class="api-array-item">
            <input v-if="field.itemKind==='number'" type="number" step="any" :value="item" :aria-label="field.key + ' ' + (index + 1)" @input="updateArrayItem(field,index,$event.target.value)" @blur="restoreArrayItem(field,index,$event)" />
            <select v-else-if="field.itemKind==='boolean'" :value="String(item)" :aria-label="field.key + ' ' + (index + 1)" @change="updateArrayItem(field,index,$event.target.value)">
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
            <input v-else type="text" :value="item" :aria-label="field.key + ' ' + (index + 1)" @input="updateArrayItem(field,index,$event.target.value)" />
            <button type="button" class="api-array-remove" :aria-label="text.remove" @click="removeArrayItem(field,index)">×</button>
          </div>
          <button type="button" class="api-array-add" @click="addArrayItem(field)">＋ {{ text.addOption }}</button>
        </div>
        <div v-else-if="field.type==='record'" class="api-record-editor">
          <div v-for="([entryKey,entryValue],index) in recordEntries(field.key)" :key="entryKey" class="api-record-item">
            <input type="text" :value="entryKey" :aria-label="field.key + ' key ' + (index + 1)" @change="updateRecordEntry(field,entryKey,$event.target.value,entryValue)" />
            <select v-if="field.valueKind==='select'" :value="String(entryValue)" :aria-label="field.key + ' value ' + (index + 1)" @change="updateRecordEntry(field,entryKey,entryKey,$event.target.value)">
              <option v-for="option in field.valueOptions" :key="option" :value="option">{{ option }}</option>
            </select>
            <select v-else-if="field.valueKind==='boolean'" :value="String(entryValue)" :aria-label="field.key + ' value ' + (index + 1)" @change="updateRecordEntry(field,entryKey,entryKey,$event.target.value)">
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
            <input v-else :type="field.valueKind==='number'?'number':'text'" :step="field.valueKind==='number'?'any':undefined" :value="entryValue" :aria-label="field.key + ' value ' + (index + 1)" @change="updateRecordEntry(field,entryKey,entryKey,$event.target.value)" />
            <button type="button" class="api-array-remove" :aria-label="text.remove" @click="removeRecordEntry(field,entryKey)">×</button>
          </div>
          <button type="button" class="api-array-add" @click="addRecordEntry(field)">＋ {{ text.addOption }}</button>
        </div>
      </label>
      <p v-if="field.description">{{ field.description }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.api-array-editor{display:flex;flex-direction:column;gap:6px;min-width:0}
.api-array-item{display:grid;grid-template-columns:minmax(0,1fr) 30px;gap:6px;align-items:center}
.api-array-item input,.api-array-item select{width:100%;min-width:0;min-height:33px;padding:6px 8px;border:1px solid var(--theme-input-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-text-primary);font:11px ui-monospace,SFMono-Regular,Consolas,monospace}
.api-array-remove{width:30px;height:30px;border:1px solid var(--theme-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-brand-primary)}
.api-array-add{align-self:flex-start;padding:5px 8px;border:1px solid var(--theme-border);border-radius:5px;background:var(--theme-bg-primary);color:var(--theme-brand-primary);font-size:14px}
</style>

<style scoped>
.api-record-editor{display:flex;flex-direction:column;gap:6px;min-width:0}
.api-record-item{display:grid;grid-template-columns:minmax(80px,.8fr) minmax(0,1fr) 30px;gap:6px;align-items:center}
.api-record-item input,.api-record-item select{width:100%;min-width:0;min-height:33px;padding:6px 8px;border:1px solid #b6c1cd;border-radius:5px;background:#fff;color:#25364a;font:11px ui-monospace,SFMono-Regular,Consolas,monospace}
</style>
