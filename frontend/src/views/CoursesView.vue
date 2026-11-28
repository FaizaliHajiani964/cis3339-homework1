<script setup>
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue';

import BaseButton from '@/components/BaseButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import StateMessage from '@/components/StateMessage.vue';
import { useCoursesStore } from '@/stores/courses';
import { useNotificationsStore } from '@/stores/notifications';
import { describeRemoval, pluralize } from '@/utils/format';

const courses = useCoursesStore();
const notifications = useNotificationsStore();

const courseToDelete = ref(null); // the course waiting for confirmation, if any
const deleting = ref(false);
const listTitle = useTemplateRef('listTitle');

onMounted(() => courses.fetchCourses());

const summary = computed(() => pluralize(courses.courses.length, 'course'));

const deleteTitle = computed(() => {
  const course = courseToDelete.value;
  return course ? `Delete ${course.courseId}?` : '';
});

async function confirmDelete() {
  const course = courseToDelete.value;
  deleting.value = true;

  try {
    const result = await courses.deleteCourse(course.courseId);
    notifications.success(describeRemoval(result));
  } catch (error) {
    notifications.error(error.message);
    courses.fetchCourses(); // the list on screen may be out of date
  } finally {
    deleting.value = false;
    courseToDelete.value = null;

    await nextTick();
    listTitle.value?.focus();
  }
}
</script>

<template>
  <div class="page">
    <header class="page__intro">
      <h1 class="page__title">Courses</h1>
      <p class="page__lead">Add a course, see every course on offer, or delete one.</p>
    </header>

    <div class="page__columns">
      <section class="panel" aria-labelledby="add-course-title">
        <h2 id="add-course-title" class="panel__title">Add a course</h2>
        <CourseForm />
      </section>

      <section class="panel" aria-labelledby="course-list-title">
        <div class="panel__header">
          <h2 id="course-list-title" ref="listTitle" class="panel__title" tabindex="-1">Course list</h2>
          <p v-if="courses.loaded && !courses.error" class="panel__count" aria-live="polite">{{ summary }}</p>
        </div>

        <StateMessage v-if="courses.loading && !courses.loaded" kind="loading" title="Loading courses…" />

        <StateMessage v-else-if="courses.error" kind="error" title="The course list could not be loaded">
          {{ courses.error }}
          <template #action>
            <BaseButton variant="secondary" @click="courses.fetchCourses()">Try again</BaseButton>
          </template>
        </StateMessage>

        <StateMessage v-else-if="courses.courses.length === 0" title="No courses yet">
          Add the first course with the form on this page.
        </StateMessage>

        <template v-else>
          <CourseTable :courses="courses.courses" @delete="courseToDelete = $event" />
          <div class="panel__footer">
            <BaseButton variant="secondary" small :loading="courses.loading" @click="courses.fetchCourses()">
              Refresh list
            </BaseButton>
          </div>
        </template>
      </section>
    </div>

    <ConfirmDialog
      :open="courseToDelete !== null"
      :title="deleteTitle"
      confirm-label="Delete course"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="courseToDelete = null"
    >
      <template v-if="courseToDelete">
        {{ courseToDelete.name }} will be deleted and every student enrolled in it will be removed from it. This
        cannot be undone.
      </template>
    </ConfirmDialog>
  </div>
</template>
