import { ref } from 'vue';
import { defineStore } from 'pinia';

// Short confirmation and error messages ("toasts") shown at the edge of the screen.
// Any component can add one; AppToasts.vue displays them.
export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref([]);
  const MAX_VISIBLE = 3;
  let nextId = 1;

  function add(type, message, lifetimeMs) {
    const id = nextId++;
    // Newest last; drop the oldest when the stack would grow too tall.
    items.value = [...items.value, { id, type, message }].slice(-MAX_VISIBLE);
    setTimeout(() => dismiss(id), lifetimeMs);
    return id;
  }

  function success(message) {
    return add('success', message, 5000);
  }

  // Errors stay on screen longer so there is time to read them.
  function error(message) {
    return add('error', message, 9000);
  }

  function dismiss(id) {
    items.value = items.value.filter((item) => item.id !== id);
  }

  return { items, success, error, dismiss };
});
