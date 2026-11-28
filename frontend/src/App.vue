<script setup>
import { nextTick, useTemplateRef, watch } from 'vue';
import { RouterView, useRoute } from 'vue-router';

import AppHeader from '@/components/AppHeader.vue';
import AppToasts from '@/components/AppToasts.vue';

const route = useRoute();
const main = useTemplateRef('main');

// When the page changes, move keyboard focus to the new content so keyboard and
// screen-reader users start at the top of the new page instead of in the header.
watch(
  () => route.name,
  async (newPage, previousPage) => {
    if (previousPage === undefined) return; // first load: leave focus alone
    await nextTick();
    main.value?.focus({ preventScroll: true });
  }
);
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" ref="main" class="main" tabindex="-1">
    <RouterView />
  </main>
  <AppToasts />
</template>
