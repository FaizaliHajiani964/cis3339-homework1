<script setup>
import { nextTick, reactive, ref, useTemplateRef } from 'vue';

import BaseButton from './BaseButton.vue';
import FormField from './FormField.vue';
import { useFormErrors } from '@/composables/useFormErrors';
import { useCoursesStore } from '@/stores/courses';
import { useNotificationsStore } from '@/stores/notifications';
import { validateCourse } from '@/utils/validation';

const courses = useCoursesStore();
const notifications = useNotificationsStore();

const form = reactive({ courseId: '', name: '' });
const submitting = ref(false);
const { fieldErrors, formError, setErrors, clearErrors, firstInvalidField } = useFormErrors(form);

const inputs = {
  courseId: useTemplateRef('courseIdInput'),
  name: useTemplateRef('nameInput'),
};

async function focusFirstInvalidField() {
  await nextTick();
  inputs[firstInvalidField()]?.value?.focus();
}

async function submit() {
  const problems = validateCourse(form);
  if (Object.keys(problems).length > 0) {
    setErrors(problems, 'Check the highlighted fields, then try again.');
    await focusFirstInvalidField();
    return;
  }

  clearErrors();
  submitting.value = true;
  try {
    const result = await courses.addCourse({ ...form });
    notifications.success(result.message);

    Object.assign(form, { courseId: '', name: '' });
    await nextTick();
    clearErrors();
    inputs.courseId.value?.focus();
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
    <p class="form__note">All fields are required.</p>

    <p v-if="formError" class="form__alert" role="alert">{{ formError }}</p>

    <FormField
      id="course-id"
      ref="courseIdInput"
      v-model="form.courseId"
      label="Course ID"
      hint="For example, CIS 3339. Must be different for every course."
      :error="fieldErrors.courseId"
      required
      maxlength="20"
      autocomplete="off"
    />
    <FormField
      id="course-name"
      ref="nameInput"
      v-model="form.name"
      label="Course name"
      :error="fieldErrors.name"
      required
      maxlength="120"
      autocomplete="off"
    />

    <div class="form__actions">
      <BaseButton type="submit" :loading="submitting">Add course</BaseButton>
    </div>
  </form>
</template>
