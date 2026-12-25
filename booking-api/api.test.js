// Checks every row of the exam's API table. Run: npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
process.env.LOG_LEVEL = 'silent';
const app = require('./server');

let server, base, student, staff;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
}
const login = async (username) =>
  (await call('POST', '/auth/login', { body: { username, password: 'pass1234' } })).body;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
  student = (await login('student1')).accessToken;
  staff = (await login('staff1')).accessToken;
});
after(() => server.close());

test('login returns a token and the role, or 401', async () => {
  assert.equal((await login('staff1')).user.role, 'staff');
  assert.equal((await call('POST', '/auth/login', { body: { username: 'student1', password: 'nope' } })).status, 401);
});

test('resources are public, paged and searchable', async () => {
  const page = (await call('GET', '/resources?page=2&limit=6')).body;
  assert.deepEqual(page.meta, { page: 2, limit: 6, total: 15, totalPages: 3 });
  assert.equal(page.data.length, 6);
  assert.equal((await call('GET', '/resources?q=dental')).body.meta.total, 3);
  assert.equal((await call('GET', '/resources/999')).status, 404);
});

test('booking: 401, 403, 422, 201, then 409', async () => {
  const body = { resourceId: 1, reason: 'Fever since Monday' };
  assert.equal((await call('POST', '/bookings', { body })).status, 401);
  assert.equal((await call('POST', '/bookings', { token: staff, body })).status, 403);
  assert.equal((await call('POST', '/bookings', { token: student, body: {} })).status, 422);
  assert.equal((await call('POST', '/bookings', { token: student, body })).status, 201);
  const conflict = await call('POST', '/bookings', { token: student, body });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.message, 'Slot already taken');
  assert.equal((await call('GET', '/resources/1')).body.data.available, false);
});

test('a student only sees their own bookings', async () => {
  const mine = (await call('GET', '/bookings/mine', { token: student })).body.data;
  assert.equal(mine.length, 1);
  assert.equal((await call('GET', '/bookings', { token: student })).status, 403);
  assert.equal((await call('GET', '/bookings', { token: staff })).body.data.length, 2);
});

test('status only moves forward, and cancelling frees the slot', async () => {
  const patch = (status, token = staff) => call('PATCH', '/bookings/2/status', { token, body: { status } });
  assert.equal((await patch('confirmed', student)).status, 403);
  assert.equal((await patch('completed')).status, 409);
  assert.equal((await patch('confirmed')).status, 200);
  assert.equal((await patch('pending')).status, 409);
  assert.equal((await patch('nonsense')).status, 422);
  assert.equal((await patch('cancelled')).status, 200);
  assert.equal((await call('GET', '/resources/1')).body.data.available, true);
});

test('when five requests want the same slot at once, only one gets it', async () => {
  const body = { resourceId: 5, reason: 'Tooth pain at night' };
  const answers = await Promise.all([1, 2, 3, 4, 5].map(() => call('POST', '/bookings', { token: student, body })));
  assert.deepEqual(answers.map((answer) => answer.status).sort(), [201, 409, 409, 409, 409]);
});
