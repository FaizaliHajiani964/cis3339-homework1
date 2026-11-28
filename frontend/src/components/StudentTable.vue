<script setup>
import BaseButton from './BaseButton.vue';
import DataTable from './DataTable.vue';

// Shows student records. The parent decides what the action button does, so the same
// table serves the directory (Delete) and the course roster (Remove).
defineProps({
  caption: { type: String, required: true },
  students: { type: Array, required: true },
  actionLabel: { type: String, default: 'Delete' },
  actionVariant: { type: String, default: 'danger' },
  // studentId of a row whose action is currently running, if any.
  busyStudentId: { type: String, default: '' },
});

const emit = defineEmits(['action']);

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'studentId', label: 'Student ID' },
  { key: 'phone', label: 'Phone' },
  { key: 'zip', label: 'ZIP code' },
];
</script>

<template>
  <DataTable :caption="caption" :columns="columns" :rows="students" row-key="studentId">
    <template #cell-name="{ value }">
      <span class="student-name">{{ value }}</span>
    </template>
    <template #cell-studentId="{ value }">
      <span class="tag">{{ value }}</span>
    </template>
    <template #actions="{ row }">
      <BaseButton
        small
        :variant="actionVariant"
        :loading="busyStudentId === row.studentId"
        :aria-label="`${actionLabel} ${row.name} (${row.studentId})`"
        @click="emit('action', row)"
      >
        {{ actionLabel }}
      </BaseButton>
    </template>
  </DataTable>
</template>

<style scoped>
.student-name {
  font-weight: 600;
}
</style>
