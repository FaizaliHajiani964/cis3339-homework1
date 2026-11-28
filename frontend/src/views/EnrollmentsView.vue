<script setup>
import { computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';

import BaseButton from '@/components/BaseButton.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import StateMessage from '@/components/StateMessage.vue';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useStudentsStore } from '@/stores/students';

const students = useStudentsStore();
const courses = useCoursesStore();
const enrollments = useEnrollmentsStore();

// This page needs the student and course lists (for the drop-downs) and, if a course
// was already selected, a fresh copy of its roster.
async function loadPage() {
  await Promise.all([students.fetchStudents(), courses.fetchCourses()]);

  // Forget the selected course if it has been deleted since the last visit.
  const stillExists = courses.courses.some((course) => course.courseId === enrollments.selectedCourseId);
  if (courses.loaded && !courses.error && enrollments.selectedCourseId && !stillExists) {
    enrollments.forgetCourse(enrollments.selectedCourseId);
  }
  await enrollments.loadRoster();
}

onMounted(loadPage);

const loading = computed(() => (students.loading && !students.loaded) || (courses.loading && !courses.loaded));
const loadError = computed(() => students.error || courses.error);
const hasStudents = computed(() => students.students.length > 0);
const hasCourses = computed(() => courses.courses.length > 0);
</script>

<template>
  <div class="page">
    <header class="page__intro">
      <h1 class="page__title">Enrollments</h1>
      <p class="page__lead">Enroll a student in a course, or pick a course to see who is enrolled.</p>
    </header>

    <StateMessage v-if="loading" kind="loading" title="Loading students and courses…" />

    <StateMessage v-else-if="loadError" kind="error" title="Students and courses could not be loaded">
      {{ loadError }}
      <template #action>
        <BaseButton variant="secondary" @click="loadPage">Try again</BaseButton>
      </template>
    </StateMessage>

    <div v-else class="page__columns">
      <section class="panel" aria-labelledby="enroll-title">
        <h2 id="enroll-title" class="panel__title">Enroll a student</h2>

        <StateMessage v-if="!hasStudents || !hasCourses" title="Not ready to enroll yet">
          An enrollment needs a student and a course.
          <template #action>
            <RouterLink v-if="!hasStudents" class="button button--secondary" :to="{ name: 'students' }">
              Add a student
            </RouterLink>
            <RouterLink v-if="!hasCourses" class="button button--secondary" :to="{ name: 'courses' }">
              Add a course
            </RouterLink>
          </template>
        </StateMessage>

        <EnrollmentForm v-else />
      </section>

      <section class="panel" aria-labelledby="roster-title">
        <h2 id="roster-title" class="panel__title">Students in a course</h2>

        <StateMessage v-if="!hasCourses" title="No courses yet">
          Add a course before listing its students.
        </StateMessage>

        <CourseRoster v-else />
      </section>
    </div>
  </div>
</template>
