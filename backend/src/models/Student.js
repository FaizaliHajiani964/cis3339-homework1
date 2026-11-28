const mongoose = require('mongoose');

// A phone number may use digits, spaces, and + ( ) - . and needs at least 7 digits,
// so both 555-1234 and (713) 555-1234 are accepted.
function isValidPhone(value) {
    const digits = value.replace(/\D/g, '');
    return /^[0-9+().\- ]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
}

const studentSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: [true, 'Student ID is required.'],
            trim: true,
            uppercase: true,
            unique: true,
            match: [/^[A-Z0-9-]{1,20}$/, 'Student ID can use letters, numbers, and hyphens (up to 20 characters).'],
        },
        name: {
            type: String,
            required: [true, 'Name is required.'],
            trim: true,
            maxlength: [100, 'Name must be 100 characters or fewer.'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required.'],
            trim: true,
            validate: {
                validator: isValidPhone,
                message: 'Enter a phone number with at least 7 digits, such as 555-1234.',
            },
        },
        zip: {
            type: String,
            required: [true, 'ZIP code is required.'],
            trim: true,
            match: [/^\d{5}(-\d{4})?$/, 'Enter a 5-digit ZIP code, such as 77001.'],
        },
    },
    {
        timestamps: true,
        // Shape the JSON sent to the frontend: expose `id`, hide Mongo's `_id` and `__v`.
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

module.exports = mongoose.model('Student', studentSchema);
