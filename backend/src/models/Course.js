const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
    {
        courseId: {
            type: String,
            required: [true, 'Course ID is required.'],
            trim: true,
            uppercase: true,
            unique: true,
            match: [
                /^[A-Z0-9][A-Z0-9 -]{0,19}$/,
                'Course ID can use letters, numbers, spaces, and hyphens (up to 20 characters), such as CIS 3339.',
            ],
        },
        name: {
            type: String,
            required: [true, 'Course name is required.'],
            trim: true,
            maxlength: [120, 'Course name must be 120 characters or fewer.'],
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

module.exports = mongoose.model('Course', courseSchema);
