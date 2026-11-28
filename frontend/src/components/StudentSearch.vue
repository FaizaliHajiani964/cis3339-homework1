<script setup>
import { ref, watch } from 'vue';

import BaseButton from './BaseButton.vue';
import FormField from './FormField.vue';
import { useStudentsStore } from '@/stores/students';

const students = useStudentsStore();

// What is typed in the box. It only becomes the active search when the form is submitted.
const term = ref(students.searchTerm);
const searching = ref(false);

// Keep the box in step when the search is changed elsewhere (for example cleared).
watch(
  () => students.searchTerm,
  (active) => {
    term.value = active;
  }
);

async function submit() {
  searching.value = true;
  // Searching for nothing shows every student again.
  await students.searchStudents(term.value);
  searching.value = false;
}

function clear() {
  term.value = '';
  students.clearSearch();
}
</script>

<template>
  <form class="search" role="search" aria-label="Search students" @submit.prevent="submit">
    <FormField
      id="student-search"
      v-model="term"
      label="Search by name or student ID"
      type="search"
      maxlength="100"
      autocomplete="off"
    />
    <div class="search__actions">
      <BaseButton type="submit" :loading="searching">Search</BaseButton>
      <BaseButton v-if="students.isSearching" variant="secondary" @click="clear">Show all</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.search {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
}

.search :deep(.field) {
  flex: 1 1 14rem;
}

.search__actions {
  display: flex;
  gap: 0.5rem;
}
</style>
