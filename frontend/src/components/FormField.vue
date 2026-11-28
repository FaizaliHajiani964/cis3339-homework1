<script setup>
import { computed, useTemplateRef } from 'vue';

// A labelled text input with an optional hint and error message. The label, hint, and
// error are linked to the input so screen readers announce them together.
defineOptions({ inheritAttrs: false });

const model = defineModel({ type: String, default: '' });

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
});

const input = useTemplateRef('input');

const describedBy = computed(() => {
  const ids = [];
  if (props.hint) ids.push(`${props.id}-hint`);
  if (props.error) ids.push(`${props.id}-error`);
  return ids.length > 0 ? ids.join(' ') : undefined;
});

// Lets a parent form move the cursor into this field.
defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label class="field__label" :for="id">{{ label }}</label>
    <input
      :id="id"
      ref="input"
      v-model="model"
      class="field__control"
      :type="type"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      v-bind="$attrs"
    />
    <p v-if="hint" :id="`${id}-hint`" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</p>
  </div>
</template>
