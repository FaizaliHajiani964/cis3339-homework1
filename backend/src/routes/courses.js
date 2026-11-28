// REST endpoints for courses: /api/courses
const express = require('express');

const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, isDuplicateKeyError } = require('../utils/httpError');
const { cleanText, normalizeCourseId } = require('../utils/text');

const router = express.Router();

const NATURAL_ORDER = { locale: 'en', numericOrdering: true };

// GET /api/courses -> every course
router.get('/', async (req, res) => {
    const courses = await Course.find().sort({ courseId: 1 }).collation(NATURAL_ORDER);
    res.json(courses);
});

// POST /api/courses -> add a course
router.post('/', async (req, res) => {
    const body = req.body || {};
    const courseId = normalizeCourseId(body.courseId);

    const duplicate = () =>
        new HttpError(409, `A course with the ID ${courseId} already exists.`, {
            courseId: 'This course ID is already in use.',
        });

    if (courseId && (await Course.exists({ courseId }))) {
        throw duplicate();
    }

    try {
        const course = await Course.create({ courseId, name: cleanText(body.name) });
        res.status(201).json({ message: `Added ${course.courseId}.`, course });
    } catch (error) {
        // The unique index on courseId is the final guard against duplicates.
        if (isDuplicateKeyError(error)) {
            throw duplicate();
        }
        throw error;
    }
});

// GET /api/courses/:courseId/students -> the roster: every student enrolled in the course
router.get('/:courseId/students', async (req, res) => {
    const courseId = normalizeCourseId(req.params.courseId);
    const course = await Course.findOne({ courseId });

    if (!course) {
        throw new HttpError(404, `No course has the ID ${courseId}.`);
    }

    const enrollments = await Enrollment.find({ course: course._id }).populate('student');

    const students = enrollments
        .filter((enrollment) => enrollment.student)
        .map((enrollment) => ({
            ...enrollment.student.toJSON(),
            enrollmentId: enrollment.id,
            enrolledAt: enrollment.createdAt,
        }))
        .sort((a, b) => a.studentId.localeCompare(b.studentId, 'en', { numeric: true }));

    res.json({ course, students });
});

// DELETE /api/courses/:courseId -> delete a course and its enrollments
router.delete('/:courseId', async (req, res) => {
    const courseId = normalizeCourseId(req.params.courseId);
    const course = await Course.findOneAndDelete({ courseId });

    if (!course) {
        throw new HttpError(404, `No course has the ID ${courseId}. It may already have been deleted.`);
    }

    // Cascade: an enrollment must never point at a course that no longer exists.
    const { deletedCount } = await Enrollment.deleteMany({ course: course._id });

    res.json({
        message: `Deleted ${course.courseId}.`,
        course,
        removedEnrollments: deletedCount,
    });
});

module.exports = router;
