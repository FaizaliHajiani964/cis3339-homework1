const mongoose = require('mongoose');

// An enrollment links one student to one course. It stores references to the two
// documents rather than copies of their data, so there is a single source of truth.
const enrollmentSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: [true, 'A student is required.'],
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: [true, 'A course is required.'],
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            versionKey: false,
            transform(doc, json) {
                delete json._id;
                return json;
            },
        },
    }
);

// A student can be enrolled in a given course only once. The database enforces this,
// so duplicates are rejected even if two requests arrive at the same moment.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Speeds up "list everyone enrolled in this course".
enrollmentSchema.index({ course: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
