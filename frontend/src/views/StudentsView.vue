<script setup>
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue';

import BaseButton from '@/components/BaseButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import StateMessage from '@/components/StateMessage.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentSearch from '@/components/StudentSearch.vue';
import StudentTable from '@/components/StudentTable.vue';
import { useNotificationsStore } from '@/stores/notifications';
import { useStudentsStore } from '@/stores/students';
import { describeRemoval, pluralize } from '@/utils/format';

const students = useStudentsStore();
const notifications = useNotificationsStore();

const studentToDelete = ref(null); // the student waiting for confirmation, if any
const deleting = ref(false);
const directoryTitle = useTemplateRef('directoryTitle');

// Load the list every time the page opens so it is always up to date.
onMounted(() => students.fetchStudents());

const summary = computed(() => {
  const count = students.visibleStudents.length;
  if (students.isSearching) {
    return `${pluralize(count, 'match', 'matches')} for “${students.searchTerm}”`;
  }
  return pluralize(count, 'student');
});

const deleteTitle = computed(() => {
  const student = studentToDelete.value;
  return student ? `Delete ${student.name} (${student.studentId})?` : '';
});

async function confirmDelete() {
  const student = studentToDelete.value;
  deleting.value = true;

  try {
    const result = await students.deleteStudent(student.studentId);
    notifications.success(describeRemoval(result));
  } catch (error) {
    notifications.error(error.message);
    students.fetchStudents(); // the list on screen may be out of date
  } finally {
    deleting.value = false;
    studentToDelete.value = null;

    // The Delete button that had focus is gone, so move focus to the list heading.
    await nextTick();
    directoryTitle.value?.focus();
  }
}
</script>

<template>
  <div class="page">
    <header class="page__intro">
      <h1 class="page__title">Students</h1>
      <p class="page__lead">Add a student, look one up by name or ID, or delete a record.</p>
    </header>

    <div class="page__columns">
      <section class="panel" aria-labelledby="add-student-title">
        <h2 id="add-student-title" class="panel__title">Add a student</h2>
        <StudentForm />
      </section>

      <section class="panel" aria-labelledby="directory-title">
        <div class="panel__header">
          <h2 id="directory-title" ref="directoryTitle" class="panel__title" tabindex="-1">Student directory</h2>
          <p v-if="students.loaded && !students.error" class="panel__count" aria-live="polite">{{ summary }}</p>
        </div>

        <StudentSearch />

        <StateMessage v-if="students.loading && !students.loaded" kind="loading" title="Loading students…" />

        <StateMessage v-else-if="students.error" kind="error" title="The student list could not be loaded">
          {{ students.error }}
          <template #action>
            <BaseButton variant="secondary" @click="students.fetchStudents()">Try again</BaseButton>
          </template>
        </StateMessage>

        <StateMessage v-else-if="students.visibleStudents.length === 0 && students.isSearching" title="No student matches that search">
          Check the spelling, or search by student ID instead.
        </StateMessage>

        <StateMessage v-else-if="students.visibleStudents.length === 0" title="No students yet">
          Add the first student with the form on this page.
        </StateMessage>

        <StudentTable
          v-else
          :caption="students.isSearching ? 'Search results' : 'All students'"
          :students="students.visibleStudents"
          @action="studentToDelete = $event"
        />
      </section>
    </div>

    <ConfirmDialog
      :open="studentToDelete !== null"
      :title="deleteTitle"
      confirm-label="Delete student"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="studentToDelete = null"
    >
      This also removes the student from every course they are enrolled in. It cannot be undone.
    </ConfirmDialog>
  </div>
</template>
