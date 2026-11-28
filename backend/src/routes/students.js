// REST endpoints for students: /api/students
const express = require('express');

const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError, isDuplicateKeyError } = require('../utils/httpError');
const { cleanText, normalizeStudentId, escapeRegExp } = require('../utils/text');

const router = express.Router();

// Sort IDs the way people read them: 999 before 1001.
const NATURAL_ORDER = { locale: 'en', numericOrdering: true };

// GET /api/students            -> every student
// GET /api/students?search=jo  -> students whose name or ID contains "jo" (any letter case)
router.get('/', async (req, res) => {
    const search = cleanText(req.query.search);
    const filter = {};

    if (search) {
        const pattern = new RegExp(escapeRegExp(search), 'i');
        filter.$or = [{ name: pattern }, { studentId: pattern }];
    }

    const students = await Student.find(filter).sort({ studentId: 1 }).collation(NATURAL_ORDER);
    res.json(students);
});

// GET /api/students/:studentId -> one student
router.get('/:studentId', async (req, res) => {
    const studentId = normalizeStudentId(req.params.studentId);
    const student = await Student.findOne({ studentId });

    if (!student) {
        throw new HttpError(404, `No student has the ID ${studentId}.`);
    }

    res.json(student);
});

// POST /api/students -> add a student
router.post('/', async (req, res) => {
    const body = req.body || {};
    const studentId = normalizeStudentId(body.studentId);

    const duplicate = () =>
        new HttpError(409, `A student with the ID ${studentId} already exists.`, {
            studentId: 'This student ID is already in use.',
        });

    if (studentId && (await Student.exists({ studentId }))) {
        throw duplicate();
    }

    try {
        // Mongoose validates the fields against the schema before saving.
        const student = await Student.create({
            studentId,
            name: cleanText(body.name),
            phone: cleanText(body.phone),
            zip: cleanText(body.zip),
        });

        res.status(201).json({ message: `Added ${student.name} (${student.studentId}).`, student });
    } catch (error) {
        // The unique index on studentId is the final guard: it also catches two
        // requests that try to add the same ID at the same moment.
        if (isDuplicateKeyError(error)) {
            throw duplicate();
        }
        throw error;
    }
});

// DELETE /api/students/:studentId -> delete a student and that student's enrollments
router.delete('/:studentId', async (req, res) => {
    const studentId = normalizeStudentId(req.params.studentId);
    const student = await Student.findOneAndDelete({ studentId });

    if (!student) {
        throw new HttpError(404, `No student has the ID ${studentId}. They may already have been deleted.`);
    }

    // Cascade: an enrollment must never point at a student who no longer exists.
    const { deletedCount } = await Enrollment.deleteMany({ student: student._id });

    res.json({
        message: `Deleted ${student.name} (${student.studentId}).`,
        student,
        removedEnrollments: deletedCount,
    });
});

module.exports = router;
