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
function optionToken(option) {
  const value = option && typeof option === 'object' ? option.value : option;
  return String(value);
}
function optionLabel(option) {
  return option && typeof option === 'object' ? option.label : String(option);
}
function update(field, raw) {
  emit('change', { path:[...props.path, field.key], field, raw });
}
function forwardChange(change) {
  emit('change', change);
}
</script>

<template>
  <div class="api-option-fields">
    <div v-for="field in fields" :key="field.key" class="api-option-field" :class="{ 'api-option-child': path.length > 0 }" :data-option-key="field.key">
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
        <input v-else-if="field.type==='string'" type="text" :value="valueAt(field.key)??''" @change="update(field,$event.target.value)" />
        <input v-else-if="field.type==='number'" type="number" :min="field.min" :max="field.max" :step="field.step||'any'" :value="valueAt(field.key)??''" @change="update(field,$event.target.value)" />
        <textarea v-else rows="2" :value="valueAt(field.key)===undefined?'':JSON.stringify(valueAt(field.key))" @change="update(field,$event.target.value)" placeholder="{}"></textarea>
      </label>
      <p v-if="field.description">{{ field.description }}</p>
    </div>
  </div>
</template>
