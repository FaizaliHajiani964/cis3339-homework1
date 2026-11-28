<script setup>
import { computed, nextTick, reactive, ref, useTemplateRef } from 'vue';

import BaseButton from './BaseButton.vue';
import SelectField from './SelectField.vue';
import { useFormErrors } from '@/composables/useFormErrors';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useNotificationsStore } from '@/stores/notifications';
import { useStudentsStore } from '@/stores/students';
import { validateEnrollment } from '@/utils/validation';

const students = useStudentsStore();
const courses = useCoursesStore();
const enrollments = useEnrollmentsStore();
const notifications = useNotificationsStore();

const form = reactive({ studentId: '', courseId: '' });
const submitting = ref(false);
const { fieldErrors, formError, setErrors, clearErrors, firstInvalidField } = useFormErrors(form);

const inputs = {
  studentId: useTemplateRef('studentSelect'),
  courseId: useTemplateRef('courseSelect'),
};

// The drop-down choices come from the students and courses loaded from the backend.
const studentOptions = computed(() =>
  students.students.map((student) => ({
    value: student.studentId,
    label: `${student.name} (${student.studentId})`,
  }))
);

const courseOptions = computed(() =>
  courses.courses.map((course) => ({
    value: course.courseId,
    label: `${course.courseId}: ${course.name}`,
  }))
);

async function focusFirstInvalidField() {
  await nextTick();
  inputs[firstInvalidField()]?.value?.focus();
}

async function submit() {
  const problems = validateEnrollment(form);
  if (Object.keys(problems).length > 0) {
    setErrors(problems, 'Select a student and a course, then try again.');
    await focusFirstInvalidField();
    return;
  }

  clearErrors();
  submitting.value = true;
  try {
    const result = await enrollments.enroll({ ...form });
    notifications.success(result.message);

    // Keep the course selected so several students can be enrolled in a row.
    form.studentId = '';
    await nextTick();
    clearErrors();
    inputs.studentId.value?.focus();
  } catch (error) {
    setErrors(error.fields, error.message);
    await focusFirstInvalidField();
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <p v-if="formError" class="form__alert" role="alert">{{ formError }}</p>

    <SelectField
      id="enroll-student"
      ref="studentSelect"
      v-model="form.studentId"
      label="Student"
      placeholder="Select a student"
      :options="studentOptions"
      :error="fieldErrors.studentId"
      required
    />
    <SelectField
      id="enroll-course"
      ref="courseSelect"
      v-model="form.courseId"
      label="Course"
      placeholder="Select a course"
      :options="courseOptions"
      :error="fieldErrors.courseId"
      required
    />

    <div class="form__actions">
      <BaseButton type="submit" :loading="submitting">Enroll student</BaseButton>
    </div>
  </form>
</template>
