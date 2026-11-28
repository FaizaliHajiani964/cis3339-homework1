import { ref } from 'vue';
import { defineStore } from 'pinia';

import { coursesApi, enrollmentsApi } from '@/api';
import { ApiError } from '@/api/http';

// Enrollment state is shared by the enrollment form and the course roster: enrolling a
// student in the course that is on screen updates the roster straight away.
export const useEnrollmentsStore = defineStore('enrollments', () => {
  const selectedCourseId = ref(''); // the course whose roster is shown; '' means none
  const roster = ref([]); // students enrolled in the selected course
  const rosterLoading = ref(false);
  const rosterError = ref('');

  // Only the newest roster request may update the state (see the students store).
  let latestRequest = 0;

  async function loadRoster() {
    const requestNumber = ++latestRequest;
    const courseId = selectedCourseId.value;
    rosterError.value = '';

    if (!courseId) {
      roster.value = [];
      rosterLoading.value = false;
      return;
    }

    rosterLoading.value = true;
    try {
      const result = await coursesApi.roster(courseId);
      if (requestNumber === latestRequest) {
        roster.value = result.students;
      }
    } catch (caught) {
      if (requestNumber === latestRequest) {
        roster.value = [];
        rosterError.value = caught.message;
      }
    } finally {
      if (requestNumber === latestRequest) {
        rosterLoading.value = false;
      }
    }
  }

  async function selectCourse(courseId) {
    selectedCourseId.value = courseId;
    roster.value = [];
    await loadRoster();
  }

  // Throws an ApiError if the enrollment cannot be made (for example a duplicate).
  async function enroll({ studentId, courseId }) {
    // Look at the course's current roster first, so a repeat enrollment gets a clear
    // answer straight away. The server enforces the rule too.
    const current = await coursesApi.roster(courseId);
    const alreadyEnrolled = current.students.find((student) => student.studentId === studentId);
    if (alreadyEnrolled) {
      throw new ApiError(`${alreadyEnrolled.name} (${studentId}) is already enrolled in ${courseId}.`, { status: 409 });
    }

    const result = await enrollmentsApi.create({ studentId, courseId });

    // Show the result: open this course's roster if none is open, or refresh it if it
    // is the one on screen.
    if (!selectedCourseId.value) {
      await selectCourse(courseId);
    } else if (selectedCourseId.value === courseId) {
      await loadRoster();
    }
    return result;
  }

  async function unenroll(enrollmentId) {
    const result = await enrollmentsApi.remove(enrollmentId);
    roster.value = roster.value.filter((student) => student.enrollmentId !== enrollmentId);
    return result;
  }

  // Called by the students store after a student is deleted.
  function forgetStudent(studentId) {
    roster.value = roster.value.filter((student) => student.studentId !== studentId);
  }

  // Called by the courses store after a course is deleted.
  function forgetCourse(courseId) {
    if (selectedCourseId.value === courseId) {
      selectedCourseId.value = '';
      roster.value = [];
      rosterError.value = '';
    }
  }

  return {
    selectedCourseId,
    roster,
    rosterLoading,
    rosterError,
    loadRoster,
    selectCourse,
    enroll,
    unenroll,
    forgetStudent,
    forgetCourse,
  };
});
