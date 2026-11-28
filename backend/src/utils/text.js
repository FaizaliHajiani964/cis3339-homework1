// Helpers for cleaning up values that arrive in requests.

// Return a trimmed string. Anything that is not plain text or a number (objects, arrays,
// null) becomes '' so a request can never smuggle a MongoDB query operator into a filter.
function cleanText(value) {
    if (typeof value === 'string') {
        return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
        return String(value);
    }
    return '';
}

// Student IDs are stored in upper case so "ab12" and "AB12" count as the same ID.
function normalizeStudentId(value) {
    return cleanText(value).toUpperCase();
}

// Course IDs are stored in upper case with single spaces: " cis  3339 " -> "CIS 3339".
function normalizeCourseId(value) {
    return cleanText(value).replace(/\s+/g, ' ').toUpperCase();
}

// Escape characters that have a special meaning in a regular expression, so a search
// for "a.b" matches those three characters literally.
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
    cleanText,
    normalizeStudentId,
    normalizeCourseId,
    escapeRegExp,
};
