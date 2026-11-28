// Form checks that run in the browser before a request is sent. The server applies the
// same rules again (see backend/src/models), so these exist to give faster feedback.

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Enter the student's name.";
  } else if (name.trim().length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!studentId.trim()) {
    errors.studentId = 'Enter a student ID.';
  } else if (!/^[A-Za-z0-9-]{1,20}$/.test(studentId.trim())) {
    errors.studentId = 'Use letters, numbers, and hyphens only (up to 20 characters).';
  }

  const digits = phone.replace(/\D/g, '');
  if (!phone.trim()) {
    errors.phone = 'Enter a phone number.';
  } else if (!/^[0-9+().\- ]+$/.test(phone.trim()) || digits.length < 7 || digits.length > 15) {
    errors.phone = 'Enter a phone number with at least 7 digits, such as 555-1234.';
  }

  if (!zip.trim()) {
    errors.zip = 'Enter a ZIP code.';
  } else if (!/^\d{5}(-\d{4})?$/.test(zip.trim())) {
    errors.zip = 'Enter a 5-digit ZIP code, such as 77001.';
  }

  return errors;
}

export function validateCourse({ courseId, name }) {
  const errors = {};

  if (!courseId.trim()) {
    errors.courseId = 'Enter a course ID.';
  } else if (!/^[A-Za-z0-9][A-Za-z0-9 -]{0,19}$/.test(courseId.trim().replace(/\s+/g, ' '))) {
    errors.courseId = 'Use letters, numbers, spaces, and hyphens only (up to 20 characters), such as CIS 3339.';
  }

  if (!name.trim()) {
    errors.name = 'Enter the course name.';
  } else if (name.trim().length > 120) {
    errors.name = 'Course name must be 120 characters or fewer.';
  }

  return errors;
}

export function validateEnrollment({ studentId, courseId }) {
  const errors = {};

  if (!studentId) {
    errors.studentId = 'Select a student.';
  }
  if (!courseId) {
    errors.courseId = 'Select a course.';
  }

  return errors;
}
