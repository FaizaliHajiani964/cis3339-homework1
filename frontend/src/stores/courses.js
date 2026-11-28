import { ref } from 'vue';
import { defineStore } from 'pinia';

import { coursesApi } from '@/api';
import { ApiError } from '@/api/http';
import { useEnrollmentsStore } from './enrollments';

// Courses are shared state: the Courses page lists and edits them, and the Enrollments
// page fills both of its course drop-downs from the same list.
export const useCoursesStore = defineStore('courses', () => {
  const courses = ref([]); // every course, sorted by ID
  const loading = ref(false);
  const loaded = ref(false); // true once the list has been loaded successfully
  const error = ref('');

  async function fetchCourses() {
    loading.value = true;
    error.value = '';

    try {
      courses.value = await coursesApi.list();
      loaded.value = true;
    } catch (caught) {
      error.value = caught.message;
    } finally {
      loading.value = false;
    }
  }

  // Throws an ApiError if the course cannot be added (validation or duplicate ID).
  async function addCourse(course) {
    // Course IDs are stored in upper case with single spaces, so compare them the same
    // way. Checking the list already on screen gives an instant answer; the server
    // enforces the rule too.
    const courseId = course.courseId.trim().replace(/\s+/g, ' ').toUpperCase();
    if (courses.value.some((existing) => existing.courseId === courseId)) {
      throw new ApiError(`A course with the ID ${courseId} already exists.`, {
        status: 409,
        fields: { courseId: 'This course ID is already in use.' },
      });
    }

    const result = await coursesApi.create(course);
    await fetchCourses();
    return result;
  }

  async function deleteCourse(courseId) {
    const result = await coursesApi.remove(courseId);
    courses.value = courses.value.filter((course) => course.courseId !== courseId);

    // The server also removed this course's enrollments, so close its roster if it is open.
    useEnrollmentsStore().forgetCourse(courseId);
    return result;
  }

  return { courses, loading, loaded, error, fetchCourses, addCourse, deleteCourse };
});
