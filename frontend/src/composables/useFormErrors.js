import { ref, watch } from 'vue';

// Shared error handling for the add-student, add-course, and enrollment forms.
//
// `form` is the reactive object that holds the field values. The composable keeps one
// message per field plus one message for the form as a whole, and clears a field's
// message as soon as the user edits that field.
export function useFormErrors(form) {
  const fieldErrors = ref({});
  const formError = ref('');

  for (const field of Object.keys(form)) {
    watch(
      () => form[field],
      () => {
        if (fieldErrors.value[field]) {
          const remaining = { ...fieldErrors.value };
          delete remaining[field];
          fieldErrors.value = remaining;
        }
        formError.value = '';
      }
    );
  }

  function setErrors(fields = {}, message = '') {
    fieldErrors.value = { ...fields };
    formError.value = message;
  }

  function clearErrors() {
    setErrors();
  }

  // The first field (in form order) that currently has an error, or undefined.
  function firstInvalidField() {
    return Object.keys(form).find((field) => fieldErrors.value[field]);
  }

  return { fieldErrors, formError, setErrors, clearErrors, firstInvalidField };
}
