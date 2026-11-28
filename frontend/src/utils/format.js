// "1 student", "2 students"
export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

// Builds the confirmation shown after a delete, including how many enrollments the
// server removed along with the record.
export function describeRemoval(result) {
  if (result.removedEnrollments > 0) {
    return `${result.message} ${pluralize(result.removedEnrollments, 'enrollment')} removed with it.`;
  }
  return result.message;
}
