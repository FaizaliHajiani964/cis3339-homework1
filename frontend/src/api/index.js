// One function per API endpoint, grouped by resource.
import { request } from './http';

export const studentsApi = {
  // With a search term, returns students whose name or ID contains it.
  list(search = '') {
    return request(search ? `/students?search=${encodeURIComponent(search)}` : '/students');
  },
  create(student) {
    return request('/students', { method: 'POST', body: student });
  },
  remove(studentId) {
    return request(`/students/${encodeURIComponent(studentId)}`, { method: 'DELETE' });
  },
};

export const coursesApi = {
  list() {
    return request('/courses');
  },
  create(course) {
    return request('/courses', { method: 'POST', body: course });
  },
  remove(courseId) {
    return request(`/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' });
  },
  // The students enrolled in one course.
  roster(courseId) {
    return request(`/courses/${encodeURIComponent(courseId)}/students`);
  },
};

export const enrollmentsApi = {
  create({ studentId, courseId }) {
    return request('/enrollments', { method: 'POST', body: { studentId, courseId } });
  },
  remove(enrollmentId) {
    return request(`/enrollments/${encodeURIComponent(enrollmentId)}`, { method: 'DELETE' });
  },
};
