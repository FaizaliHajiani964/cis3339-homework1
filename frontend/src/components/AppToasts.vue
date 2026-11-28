<script setup>
import { useNotificationsStore } from '@/stores/notifications';

// Shows the messages held in the notifications store. The list is a live region, so
// screen readers announce each message when it appears.
const notifications = useNotificationsStore();
</script>

<template>
  <div class="toasts" role="region" aria-label="Notifications">
    <TransitionGroup name="toast" tag="ul" class="toasts__list" aria-live="polite">
      <li v-for="item in notifications.items" :key="item.id" class="toast" :class="`toast--${item.type}`">
        <p class="toast__message">
          <span class="visually-hidden">{{ item.type === 'error' ? 'Error:' : 'Success:' }}</span>
          {{ item.message }}
        </p>
        <button class="toast__dismiss" type="button" @click="notifications.dismiss(item.id)">Dismiss</button>
      </li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 20;
  width: min(24rem, calc(100vw - 2rem));
  pointer-events: none;
}

.toasts__list {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.8rem 0.9rem 0.8rem 1rem;
  border-left: 6px solid var(--success-bright);
  border-radius: var(--radius-small);
  background: var(--ink-900);
  color: #fff;
  pointer-events: auto;
}

.toast--error {
  border-left-color: var(--danger-bright);
}

.toast__message {
  flex: 1;
}

.toast__dismiss {
  padding: 0.1rem 0.4rem;
  border: 0;
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--accent);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

.toast__dismiss:focus-visible {
  outline-color: var(--accent);
}

/* Slide in when a message appears and fade out when it leaves. */
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>
