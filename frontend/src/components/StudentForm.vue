<script setup>
import { nextTick, reactive, ref, useTemplateRef } from 'vue';

import BaseButton from './BaseButton.vue';
import FormField from './FormField.vue';
import { useFormErrors } from '@/composables/useFormErrors';
import { useNotificationsStore } from '@/stores/notifications';
import { useStudentsStore } from '@/stores/students';
import { validateStudent } from '@/utils/validation';

const students = useStudentsStore();
const notifications = useNotificationsStore();

const form = reactive({ name: '', studentId: '', phone: '', zip: '' });
const submitting = ref(false);
const { fieldErrors, formError, setErrors, clearErrors, firstInvalidField } = useFormErrors(form);

// References to the four inputs, used to move the cursor to the right place.
const inputs = {
  name: useTemplateRef('nameInput'),
  studentId: useTemplateRef('studentIdInput'),
  phone: useTemplateRef('phoneInput'),
  zip: useTemplateRef('zipInput'),
};

async function focusFirstInvalidField() {
  await nextTick();
  inputs[firstInvalidField()]?.value?.focus();
}

async function submit() {
  // 1. Check the form in the browser first.
  const problems = validateStudent(form);
  if (Object.keys(problems).length > 0) {
    setErrors(problems, 'Check the highlighted fields, then try again.');
    await focusFirstInvalidField();
    return;
  }

  // 2. Send it to the server, which checks again and rejects duplicate IDs.
  clearErrors();
  submitting.value = true;
  try {
    const result = await students.addStudent({ ...form });
    notifications.success(result.message);

    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' });
    await nextTick();
    clearErrors();
    inputs.name.value?.focus();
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
      id="student-name"
      ref="nameInput"
      v-model="form.name"
      label="Name"
      :error="fieldErrors.name"
      required
      maxlength="100"
      autocomplete="off"
    />
    <FormField
      id="student-id"
      ref="studentIdInput"
      v-model="form.studentId"
      label="Student ID"
      hint="Must be different for every student."
      :error="fieldErrors.studentId"
      required
      maxlength="20"
      autocomplete="off"
    />
    <FormField
      id="student-phone"
      ref="phoneInput"
      v-model="form.phone"
      label="Phone number"
      type="tel"
      :error="fieldErrors.phone"
      required
      maxlength="25"
      autocomplete="off"
    />
    <FormField
      id="student-zip"
      ref="zipInput"
      v-model="form.zip"
      label="ZIP code"
      :error="fieldErrors.zip"
      required
      maxlength="10"
      inputmode="numeric"
      autocomplete="off"
    />

    <div class="form__actions">
      <BaseButton type="submit" :loading="submitting">Add student</BaseButton>
    </div>
  </form>
</template>
