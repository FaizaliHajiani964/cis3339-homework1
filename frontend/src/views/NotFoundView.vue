<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <div class="page">
    <header class="page__intro">
      <h1 class="page__title">Page not found</h1>
      <p class="page__lead">There is no page at this address. It may have been typed incorrectly.</p>
    </header>

    <RouterLink class="button button--primary" :to="{ name: 'students' }">Go to Students</RouterLink>
  </div>
</template>
