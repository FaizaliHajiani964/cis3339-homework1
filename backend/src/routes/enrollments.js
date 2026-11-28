// REST endpoints for enrollments: /api/enrollments
const express = require('express');
const mongoose = require('mongoose');

const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, isDuplicateKeyError } = require('../utils/httpError');
const { normalizeStudentId, normalizeCourseId } = require('../utils/text');

const router = express.Router();

// GET /api/enrollments -> every enrollment, with its student and course filled in
router.get('/', async (req, res) => {
    const enrollments = await Enrollment.find().populate('student').populate('course').sort({ createdAt: 1 });
    res.json(enrollments.filter((enrollment) => enrollment.student && enrollment.course));
});

// POST /api/enrollments -> enroll a student in a course
// Body: { "studentId": "1001", "courseId": "CIS 3339" }
router.post('/', async (req, res) => {
    const body = req.body || {};
    const studentId = normalizeStudentId(body.studentId);
    const courseId = normalizeCourseId(body.courseId);

    const missing = {};
    if (!studentId) {
        missing.studentId = 'Select a student.';
    }
    if (!courseId) {
        missing.courseId = 'Select a course.';
    }
    if (Object.keys(missing).length > 0) {
        throw new HttpError(400, 'Select a student and a course.', missing);
    }

    // An enrollment may reference only a student and a course that exist.
    const [student, course] = await Promise.all([Student.findOne({ studentId }), Course.findOne({ courseId })]);

    if (!student) {
        const message = `No student has the ID ${studentId}.`;
        throw new HttpError(404, message, { studentId: message });
    }
    if (!course) {
        const message = `No course has the ID ${courseId}.`;
        throw new HttpError(404, message, { courseId: message });
    }

    const duplicate = () =>
        new HttpError(409, `${student.name} (${student.studentId}) is already enrolled in ${course.courseId}.`);

    if (await Enrollment.exists({ student: student._id, course: course._id })) {
        throw duplicate();
    }

    let enrollment;
    try {
        enrollment = await Enrollment.create({ student: student._id, course: course._id });
    } catch (error) {
        // The unique (student, course) index is the final guard against duplicates.
        if (isDuplicateKeyError(error)) {
            throw duplicate();
        }
        throw error;
    }

    // If the student or course was deleted while this request was running, undo the
    // enrollment so it cannot be left pointing at a record that no longer exists.
    const [studentStillExists, courseStillExists] = await Promise.all([
        Student.exists({ _id: student._id }),
        Course.exists({ _id: course._id }),
    ]);
    if (!studentStillExists || !courseStillExists) {
        await Enrollment.deleteOne({ _id: enrollment._id });
        throw new HttpError(404, 'That student or course was just deleted, so the enrollment was not saved.');
    }

    res.status(201).json({
        message: `Enrolled ${student.name} (${student.studentId}) in ${course.courseId}.`,
        enrollment: { id: enrollment.id, student, course, createdAt: enrollment.createdAt },
    });
});

// DELETE /api/enrollments/:id -> remove one enrollment (unenroll a student from a course)
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new HttpError(400, 'That enrollment ID is not valid.');
    }

    const enrollment = await Enrollment.findByIdAndDelete(id).populate('student').populate('course');

    if (!enrollment) {
        throw new HttpError(404, 'That enrollment no longer exists.');
    }

    res.json({ message: 'Enrollment removed.', enrollment });
});

module.exports = router;
