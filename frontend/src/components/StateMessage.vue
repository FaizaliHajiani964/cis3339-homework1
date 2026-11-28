<script setup>
// One consistent block for the three "nothing to show in the list" situations:
// data is loading, there is no data, or loading failed.
defineProps({
  // 'loading' | 'empty' | 'error'
  kind: { type: String, default: 'empty' },
  title: { type: String, default: '' },
});
</script>

<template>
  <div class="state" :class="`state--${kind}`" :role="kind === 'error' ? 'alert' : 'status'">
    <span v-if="kind === 'loading'" class="spinner spinner--large" aria-hidden="true"></span>
    <div class="state__body">
      <p v-if="title" class="state__title">{{ title }}</p>
      <p v-if="$slots.default" class="state__text"><slot /></p>
    </div>
    <div v-if="$slots.action" class="state__action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
.state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  padding: 1.25rem;
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius);
  background: var(--paper);
}

.state__body {
  flex: 1 1 14rem;
}

.state__title {
  font-weight: 700;
}

.state__text {
  color: var(--muted);
}

.state--error {
  border-style: solid;
  border-color: var(--danger-line);
  background: var(--danger-bg);
}

.state--error .state__title {
  color: var(--danger);
}

.state--error .state__text {
  color: var(--text);
}
</style>
