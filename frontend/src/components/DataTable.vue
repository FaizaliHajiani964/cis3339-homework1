<script setup>
// A table used for the student directory, the course list, and the course roster.
//
// `columns` describes the headings: [{ key: 'name', label: 'Name' }, ...]. Each cell
// shows row[column.key] unless the parent supplies a #cell-<key> slot, and an #actions
// slot adds a final column of buttons. On narrow screens each row is laid out as a
// small card (see the styles below), so the table never needs sideways scrolling.
defineProps({
  caption: { type: String, required: true },
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  rowKey: { type: String, default: 'id' },
});
</script>

<template>
  <!-- The explicit ARIA roles keep the table structure available to screen readers
       when the mobile styles change how rows and cells are displayed. -->
  <table class="table" role="table">
    <caption class="visually-hidden">
      {{ caption }}
    </caption>
    <thead role="rowgroup">
      <tr role="row">
        <th v-for="column in columns" :key="column.key" role="columnheader" scope="col">
          {{ column.label }}
        </th>
        <th v-if="$slots.actions" role="columnheader" scope="col" class="table__action-heading">Action</th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr v-for="row in rows" :key="row[rowKey]" role="row">
        <td v-for="column in columns" :key="column.key" role="cell" :data-label="column.label">
          <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
            {{ row[column.key] }}
          </slot>
        </td>
        <td v-if="$slots.actions" role="cell" class="table__action">
          <slot name="actions" :row="row" />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: 0.7rem 0.75rem;
  text-align: left;
  vertical-align: middle;
}

.table th {
  border-bottom: 2px solid var(--ink-900);
  font-size: 0.875rem;
  font-weight: 700;
  white-space: nowrap;
}

.table td {
  border-bottom: 1px solid var(--line);
  overflow-wrap: anywhere;
}

.table tbody tr:last-child td {
  border-bottom: 0;
}

.table th:first-child,
.table td:first-child {
  padding-left: 0;
}

.table__action-heading,
.table__action {
  width: 1%;
  padding-right: 0;
  text-align: right;
  white-space: nowrap;
}

/* Narrow screens: show each row as a card with the column name beside each value. */
@media (max-width: 640px) {
  .table,
  .table tbody,
  .table tr,
  .table td {
    display: block;
  }

  .table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .table tbody tr {
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--line);
  }

  .table tbody tr:first-child {
    padding-top: 0;
  }

  .table tbody tr:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }

  .table td {
    display: grid;
    grid-template-columns: 6.5rem minmax(0, 1fr);
    justify-items: start;
    gap: 0.75rem;
    padding: 0.2rem 0;
    border-bottom: 0;
  }

  .table td::before {
    content: attr(data-label);
    color: var(--muted);
    font-size: 0.875rem;
    font-weight: 600;
  }

  .table td.table__action {
    display: block;
    width: auto;
    padding-top: 0.6rem;
    text-align: left;
  }

  .table td.table__action::before {
    content: none;
  }
}
</style>
