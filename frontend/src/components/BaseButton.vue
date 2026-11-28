<script setup>
// A button with consistent styling and a built-in "working" state.
defineProps({
  // 'primary' | 'secondary' | 'danger'
  variant: { type: String, default: 'primary' },
  type: { type: String, default: 'button' },
  // Shows a spinner and blocks repeat clicks while a request is in progress.
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  small: { type: Boolean, default: false },
});
</script>

<template>
  <button
    class="button"
    :class="[`button--${variant}`, { 'button--small': small }]"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span v-if="loading" class="spinner" aria-hidden="true"></span>
    <slot />
  </button>
</template>
