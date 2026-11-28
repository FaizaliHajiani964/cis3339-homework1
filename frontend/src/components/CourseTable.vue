<script setup>
import BaseButton from './BaseButton.vue';
import DataTable from './DataTable.vue';

defineProps({
  courses: { type: Array, required: true },
});

const emit = defineEmits(['delete']);

const columns = [
  { key: 'courseId', label: 'Course ID' },
  { key: 'name', label: 'Course name' },
];
</script>

<template>
  <DataTable caption="All courses" :columns="columns" :rows="courses" row-key="courseId">
    <template #cell-courseId="{ value }">
      <span class="tag">{{ value }}</span>
    </template>
    <template #actions="{ row }">
      <BaseButton small variant="danger" :aria-label="`Delete ${row.courseId}, ${row.name}`" @click="emit('delete', row)">
        Delete
      </BaseButton>
    </template>
  </DataTable>
</template>
