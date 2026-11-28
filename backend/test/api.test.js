// API checks that follow the assignment's test plan (README Part 3).
//
// Run with `npm test` while MongoDB is running locally. The tests use their own
// database (the configured name plus "_test") and drop it afterwards, so the data you
// entered through the application is never touched.
const path = require('node:path');
const assert = require('node:assert/strict');
const { describe, it, before, after } = require('node:test');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const { createApp } = require('../src/app');
const { openConnection, disconnectFromDatabase } = require('../src/config/db');

const testUri = new URL(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1');
testUri.pathname += '_test';

let server;
let baseUrl;

// Send a request to the test server and return its status code and parsed JSON body.
async function api(method, url, body) {
    const response = await fetch(baseUrl + url, {
        method,
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
}

before(async () => {
    await openConnection(testUri.href);
    await mongoose.connection.dropDatabase();
    // Dropping the database also drops its indexes, so open it again from scratch,
    // exactly like the first start against an empty database.
    await mongoose.disconnect();
    await openConnection(testUri.href);

    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectFromDatabase();
    await new Promise((resolve) => server.close(resolve));
});

describe('students', () => {
    it('starts with an empty database', async () => {
        const { status, body } = await api('GET', '/api/students');
        assert.equal(status, 200);
        assert.deepEqual(body, []);
    });

    it('adds students', async () => {
        const john = await api('POST', '/api/students', { name: 'John', studentId: '1001', phone: '555-1234', zip: '77001' });
        assert.equal(john.status, 201);
        assert.equal(john.body.student.studentId, '1001');

        const jane = await api('POST', '/api/students', { name: 'Jane', studentId: '1002', phone: '555-5678', zip: '77002' });
        assert.equal(jane.status, 201);
    });

    it('finds a student by name or ID, ignoring letter case', async () => {
        const byName = await api('GET', '/api/students?search=john');
        assert.equal(byName.body.length, 1);
        assert.deepEqual(
            { name: byName.body[0].name, studentId: byName.body[0].studentId, phone: byName.body[0].phone, zip: byName.body[0].zip },
            { name: 'John', studentId: '1001', phone: '555-1234', zip: '77001' }
        );

        const byId = await api('GET', '/api/students?search=1002');
        assert.equal(byId.body.length, 1);
        assert.equal(byId.body[0].name, 'Jane');

        const noMatch = await api('GET', '/api/students?search=nobody');
        assert.deepEqual(noMatch.body, []);
    });

    it('rejects a duplicate student ID', async () => {
        const { status, body } = await api('POST', '/api/students', { name: 'Other John', studentId: '1001', phone: '555-0000', zip: '77003' });
        assert.equal(status, 409);
        assert.match(body.error, /already exists/);
        assert.ok(body.fields.studentId);
    });

    it('rejects missing and badly formatted fields', async () => {
        const missing = await api('POST', '/api/students', { studentId: '1003' });
        assert.equal(missing.status, 400);
        assert.deepEqual(Object.keys(missing.body.fields).sort(), ['name', 'phone', 'zip']);

        const badZip = await api('POST', '/api/students', { name: 'Zed', studentId: '1004', phone: '555-1111', zip: 'ABCDE' });
        assert.equal(badZip.status, 400);
        assert.ok(badZip.body.fields.zip);
    });

    it('does not accept query operators in place of text', async () => {
        const { status } = await api('POST', '/api/students', { name: 'Eve', studentId: { $ne: null }, phone: '555-2222', zip: '77005' });
        assert.equal(status, 400);
    });
});

describe('courses', () => {
    it('adds and lists courses', async () => {
        const first = await api('POST', '/api/courses', { courseId: 'CIS 3339', name: 'Enterprise Applications Development' });
        const second = await api('POST', '/api/courses', { courseId: 'CIS 3368', name: 'Advanced Object-Oriented Programming' });
        assert.equal(first.status, 201);
        assert.equal(second.status, 201);

        const list = await api('GET', '/api/courses');
        assert.deepEqual(list.body.map((course) => course.courseId), ['CIS 3339', 'CIS 3368']);
    });

    it('rejects a duplicate course ID, however it is typed', async () => {
        const { status, body } = await api('POST', '/api/courses', { courseId: ' cis  3339 ', name: 'Copy' });
        assert.equal(status, 409);
        assert.match(body.error, /already exists/);
        assert.ok(body.fields.courseId);
    });

    it('rejects a course without a name', async () => {
        const { status, body } = await api('POST', '/api/courses', { courseId: 'CIS 9999' });
        assert.equal(status, 400);
        assert.ok(body.fields.name);
    });
});

describe('enrollments', () => {
    it('enrolls students in a course and lists the roster', async () => {
        const john = await api('POST', '/api/enrollments', { studentId: '1001', courseId: 'CIS 3339' });
        const jane = await api('POST', '/api/enrollments', { studentId: '1002', courseId: 'CIS 3339' });
        assert.equal(john.status, 201);
        assert.equal(jane.status, 201);

        const roster = await api('GET', '/api/courses/CIS%203339/students');
        assert.equal(roster.status, 200);
        assert.deepEqual(roster.body.students.map((student) => student.name), ['John', 'Jane']);
    });

    it('rejects a duplicate enrollment', async () => {
        const { status, body } = await api('POST', '/api/enrollments', { studentId: '1001', courseId: 'CIS 3339' });
        assert.equal(status, 409);
        assert.match(body.error, /already enrolled/);
    });

    it('rejects enrollments for a student or course that does not exist', async () => {
        const noStudent = await api('POST', '/api/enrollments', { studentId: '4040', courseId: 'CIS 3339' });
        const noCourse = await api('POST', '/api/enrollments', { studentId: '1001', courseId: 'NOPE 1' });
        const nothing = await api('POST', '/api/enrollments', {});
        assert.equal(noStudent.status, 404);
        assert.equal(noCourse.status, 404);
        assert.equal(nothing.status, 400);
    });
});

describe('data integrity', () => {
    it('removes a student\'s enrollments when the student is deleted', async () => {
        await api('POST', '/api/enrollments', { studentId: '1001', courseId: 'CIS 3368' });

        const deleted = await api('DELETE', '/api/students/1001');
        assert.equal(deleted.status, 200);
        assert.equal(deleted.body.removedEnrollments, 2);

        const search = await api('GET', '/api/students?search=John');
        assert.deepEqual(search.body, []);

        const roster = await api('GET', '/api/courses/CIS%203339/students');
        assert.deepEqual(roster.body.students.map((student) => student.name), ['Jane']);
    });

    it('removes a course\'s enrollments when the course is deleted', async () => {
        const deleted = await api('DELETE', '/api/courses/CIS%203339');
        assert.equal(deleted.status, 200);
        assert.equal(deleted.body.removedEnrollments, 1);

        const enrollments = await api('GET', '/api/enrollments');
        assert.deepEqual(enrollments.body, []);
    });

    it('answers 404 when deleting something that is already gone', async () => {
        assert.equal((await api('DELETE', '/api/students/1001')).status, 404);
        assert.equal((await api('DELETE', '/api/courses/CIS%203339')).status, 404);
        assert.equal((await api('DELETE', '/api/enrollments/not-an-id')).status, 400);
    });
});

describe('error handling', () => {
    it('answers 404 with JSON for an unknown API route', async () => {
        const { status, body } = await api('GET', '/api/nothing-here');
        assert.equal(status, 404);
        assert.ok(body.error);
    });

    it('answers 400 for a body that is not valid JSON', async () => {
        const response = await fetch(`${baseUrl}/api/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{ not json',
        });
        assert.equal(response.status, 400);
    });
});
