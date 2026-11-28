<script setup>
import { RouterLink } from 'vue-router';

// The site header. The three sections are shown as folder tabs; the tab for the
// current page joins up with the page below it.
const sections = [
  { name: 'students', label: 'Students' },
  { name: 'courses', label: 'Courses' },
  { name: 'enrollments', label: 'Enrollments' },
];
</script>

<template>
  <header class="masthead">
    <div class="masthead__inner">
      <RouterLink class="masthead__brand" :to="{ name: 'students' }">
        <svg class="masthead__mark" viewBox="0 0 20 16" aria-hidden="true" focusable="false">
          <path
            d="M0 2a2 2 0 0 1 2-2h5.2a2 2 0 0 1 1.5.7L9.9 2H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2z"
            fill="currentColor"
          />
        </svg>
        Student Records
      </RouterLink>
      <p class="masthead__course">CIS 3339 Homework 1</p>
    </div>

    <nav class="tabs" aria-label="Main">
      <ul class="tabs__list">
        <li v-for="section in sections" :key="section.name" class="tabs__item">
          <!-- RouterLink adds aria-current="page" to the link for the page being shown. -->
          <RouterLink class="tab" :to="{ name: section.name }">{{ section.label }}</RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.masthead {
  background: var(--ink-900);
  color: #fff;
}

.masthead__inner,
.tabs__list {
  width: min(100% - 2rem, var(--page-width));
  margin-inline: auto;
}

.masthead__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1.5rem;
  padding: 1.25rem 0 1.1rem;
}

.masthead__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  color: #fff;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  line-height: 1.2;
  text-decoration: none;
}

.masthead__mark {
  width: 1.5rem;
  height: 1.2rem;
  flex: none;
  color: var(--accent);
}

.masthead__course {
  color: var(--on-dark-muted);
  font-size: 0.9375rem;
}

.tabs__list {
  display: flex;
  gap: 0.375rem;
  padding: 0;
  list-style: none;
}

.tab {
  display: block;
  padding: 0.7rem 1.25rem 0.65rem;
  border-top: 3px solid transparent;
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--ink-700);
  color: #fff;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
}

.tab:hover {
  background: var(--ink-600);
}

/* The open folder: same colour as the page, with a marker along the top edge. */
.tab[aria-current='page'] {
  border-top-color: var(--accent);
  background: var(--paper);
  color: var(--ink-900);
  font-weight: 700;
}

.masthead__brand:focus-visible,
.tab:focus-visible {
  outline-color: var(--accent);
}

.tab[aria-current='page']:focus-visible {
  outline-offset: -5px;
  outline-color: var(--ink-700);
}

@media (max-width: 480px) {
  .tabs__item {
    flex: 1;
  }

  .tab {
    padding-inline: 0.4rem;
  }
}
</style>
