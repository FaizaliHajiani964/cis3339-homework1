<script setup>
import { computed, useTemplateRef } from 'vue';

// A labelled drop-down. Options come from the parent as [{ value, label }], which is
// how the enrollment screens fill their lists from data returned by the backend.
defineOptions({ inheritAttrs: false });

const model = defineModel({ type: String, default: '' });

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  placeholder: { type: String, default: 'Select an option' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
});

const select = useTemplateRef('select');

const describedBy = computed(() => {
  const ids = [];
  if (props.hint) ids.push(`${props.id}-hint`);
  if (props.error) ids.push(`${props.id}-error`);
  return ids.length > 0 ? ids.join(' ') : undefined;
});

defineExpose({ focus: () => select.value?.focus() });
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label class="field__label" :for="id">{{ label }}</label>
    <select
      :id="id"
      ref="select"
      v-model="model"
      class="field__control field__control--select"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      v-bind="$attrs"
    >
      <option value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <p v-if="hint" :id="`${id}-hint`" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</p>
  </div>
</template>
