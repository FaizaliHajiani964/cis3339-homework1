import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

import { studentsApi } from '@/api';
import { ApiError } from '@/api/http';
import { useEnrollmentsStore } from './enrollments';

// Students are shared state: the Students page lists and edits them, and the
// Enrollments page fills its "student" drop-down from the same list.
export const useStudentsStore = defineStore('students', () => {
  // ----- state -----
  const students = ref([]); // every student, sorted by ID
  const searchTerm = ref(''); // the search being shown; '' means "show everyone"
  const searchResults = ref([]);
  const loading = ref(false);
  const loaded = ref(false); // true once the list has been loaded successfully
  const error = ref('');

  // ----- getters -----
  const isSearching = computed(() => searchTerm.value !== '');
  const visibleStudents = computed(() => (isSearching.value ? searchResults.value : students.value));

  // ----- actions -----
  // If two loads overlap (for example two quick searches), only the newest one may
  // update the state.
  let latestRequest = 0;

  async function fetchStudents() {
    const requestNumber = ++latestRequest;
    const term = searchTerm.value;
    loading.value = true;
    error.value = '';

    try {
      const [everyone, matches] = await Promise.all([studentsApi.list(), term ? studentsApi.list(term) : []]);
      if (requestNumber === latestRequest) {
        students.value = everyone;
        searchResults.value = matches;
        loaded.value = true;
      }
    } catch (caught) {
      if (requestNumber === latestRequest) {
        error.value = caught.message;
      }
    } finally {
      if (requestNumber === latestRequest) {
        loading.value = false;
      }
    }
  }

  async function searchStudents(term) {
    searchTerm.value = term.trim();
    await fetchStudents();
  }

  async function clearSearch() {
    searchTerm.value = '';
    searchResults.value = [];
    await fetchStudents();
  }

  // Throws an ApiError if the student cannot be added (validation or duplicate ID).
  async function addStudent(student) {
    // Student IDs are stored in upper case, so compare them the same way. Checking the
    // list already on screen gives an instant answer; the server enforces the rule too.
    const studentId = student.studentId.trim().toUpperCase();
    if (students.value.some((existing) => existing.studentId === studentId)) {
      throw new ApiError(`A student with the ID ${studentId} already exists.`, {
        status: 409,
        fields: { studentId: 'This student ID is already in use.' },
      });
    }

    const result = await studentsApi.create(student);
    await fetchStudents();
    return result;
  }

  async function deleteStudent(studentId) {
    const result = await studentsApi.remove(studentId);
    students.value = students.value.filter((student) => student.studentId !== studentId);
    searchResults.value = searchResults.value.filter((student) => student.studentId !== studentId);

    // The server also removed this student's enrollments, so drop them from any roster on screen.
    useEnrollmentsStore().forgetStudent(studentId);
    return result;
  }

  return {
    students,
    searchTerm,
    searchResults,
    loading,
    loaded,
    error,
    isSearching,
    visibleStudents,
    fetchStudents,
    searchStudents,
    clearSearch,
    addStudent,
    deleteStudent,
  };
});
