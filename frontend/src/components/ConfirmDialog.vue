<script setup>
import { onMounted, useTemplateRef, watch } from 'vue';

// A modal confirmation for actions that cannot be undone. It is built on the native
// <dialog> element, which keeps keyboard focus inside the dialog, closes on Escape,
// and returns focus to the page afterwards.
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  confirmLabel: { type: String, default: 'Delete' },
  // True while the confirmed action is running.
  busy: { type: Boolean, default: false },
});

const emit = defineEmits(['confirm', 'cancel']);

const dialog = useTemplateRef('dialog');

function syncDialog() {
  const element = dialog.value;
  if (!element) return;

  if (props.open && !element.open) {
    element.showModal();
  } else if (!props.open && element.open) {
    element.close();
  }
}

onMounted(syncDialog);
watch(() => props.open, syncDialog, { flush: 'post' });

function cancel() {
  if (!props.busy) {
    emit('cancel');
  }
}
</script>

<template>
  <!-- @cancel fires when Escape is pressed; @click.self catches clicks on the backdrop. -->
  <dialog
    ref="dialog"
    class="dialog"
    aria-labelledby="confirm-dialog-title"
    aria-describedby="confirm-dialog-text"
    @cancel.prevent="cancel"
    @click.self="cancel"
  >
    <div class="dialog__content">
      <h2 id="confirm-dialog-title" class="dialog__title">{{ title }}</h2>
      <p id="confirm-dialog-text" class="dialog__text"><slot /></p>
      <div class="dialog__actions">
        <button class="button button--secondary" type="button" autofocus :disabled="busy" @click="cancel">
          Cancel
        </button>
        <button
          class="button button--danger-solid"
          type="button"
          :disabled="busy"
          :aria-busy="busy ? 'true' : undefined"
          @click="emit('confirm')"
        >
          <span v-if="busy" class="spinner" aria-hidden="true"></span>
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(28rem, calc(100vw - 2rem));
  padding: 0;
  border: 0;
  border-top: 6px solid var(--danger);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
}

.dialog::backdrop {
  background: rgb(18 38 31 / 0.55);
}

.dialog__content {
  padding: 1.5rem;
}

.dialog__title {
  font-size: 1.25rem;
  line-height: 1.25;
}

.dialog__text {
  margin-top: 0.5rem;
  color: var(--muted);
}

.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
</style>
