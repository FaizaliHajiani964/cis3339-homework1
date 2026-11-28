<script setup>
import { computed, ref } from 'vue';

import BaseButton from './BaseButton.vue';
import SelectField from './SelectField.vue';
import StateMessage from './StateMessage.vue';
import StudentTable from './StudentTable.vue';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useNotificationsStore } from '@/stores/notifications';
import { pluralize } from '@/utils/format';

const courses = useCoursesStore();
const enrollments = useEnrollmentsStore();
const notifications = useNotificationsStore();

const removingStudentId = ref('');

const courseOptions = computed(() =>
  courses.courses.map((course) => ({
    value: course.courseId,
    label: `${course.courseId}: ${course.name}`,
  }))
);

// The drop-down reads and writes the selection held in the enrollments store, so the
// roster stays on the same course when you leave this page and come back.
const selectedCourseId = computed({
  get: () => enrollments.selectedCourseId,
  set: (courseId) => enrollments.selectCourse(courseId),
});

const summary = computed(() => `${pluralize(enrollments.roster.length, 'student')} enrolled`);

async function removeFromCourse(student) {
  removingStudentId.value = student.studentId;
  try {
    await enrollments.unenroll(student.enrollmentId);
    notifications.success(`Removed ${student.name} (${student.studentId}) from ${enrollments.selectedCourseId}.`);
  } catch (error) {
    notifications.error(error.message);
    enrollments.loadRoster();
  } finally {
    removingStudentId.value = '';
  }
}
</script>

<template>
  <div class="roster">
    <SelectField
      id="roster-course"
      v-model="selectedCourseId"
      label="Course"
      placeholder="Select a course"
      :options="courseOptions"
    />

    <StateMessage v-if="!enrollments.selectedCourseId" title="No course selected">
      Select a course to list the students enrolled in it.
    </StateMessage>

    <StateMessage v-else-if="enrollments.rosterLoading && enrollments.roster.length === 0" kind="loading" title="Loading the roster…" />

    <StateMessage v-else-if="enrollments.rosterError" kind="error" title="The roster could not be loaded">
      {{ enrollments.rosterError }}
      <template #action>
        <BaseButton variant="secondary" @click="enrollments.loadRoster()">Try again</BaseButton>
      </template>
    </StateMessage>

    <StateMessage v-else-if="enrollments.roster.length === 0" title="No students enrolled">
      Nobody is enrolled in {{ enrollments.selectedCourseId }} yet. Use the form on this page to enroll a student.
    </StateMessage>

    <template v-else>
      <p class="roster__summary" aria-live="polite">{{ summary }}</p>
      <StudentTable
        :caption="`Students enrolled in ${enrollments.selectedCourseId}`"
        :students="enrollments.roster"
        action-label="Remove"
        action-variant="secondary"
        :busy-student-id="removingStudentId"
        @action="removeFromCourse"
      />
    </template>
  </div>
</template>

<style scoped>
.roster {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

.roster__summary {
  color: var(--muted);
  font-size: 0.9375rem;
}
</style>
