// Campus Resource Booking API, Variant 3 (Clinic Slot / Appointment). FA23-BCS-143
const { randomUUID } = require('node:crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pino = require('pino');
const store = require('./store');

const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'local-dev-only');
if (!JWT_SECRET) throw new Error('JWT_SECRET must be set in production');

const logger = pino({ level: process.env.LOG_LEVEL || 'info', base: { service: 'booking-api' } });
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

// The frontend sends its correlation ID here, so one ID follows a request through both services.
app.use((req, res, next) => {
  const incoming = req.get('x-correlation-id');
  const correlationId = /^[\w.-]{1,64}$/.test(incoming || '') ? incoming : randomUUID();
  const startedAt = Date.now();
  req.log = logger.child({ correlationId });
  res.set('x-correlation-id', correlationId);
  res.on('finish', () => req.log.info({
    method: req.method, path: req.originalUrl.split('?')[0], status: res.statusCode, durationMs: Date.now() - startedAt,
  }, 'api request completed'));
  next();
});

const fail = (res, status, message, errors) => res.status(status).json({ message, ...(errors && { errors }) });

// 401 without a valid token, 403 with the wrong role.
const requireRole = (role) => (req, res, next) => {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  try {
    if (scheme !== 'Bearer') throw new Error('missing token');
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return fail(res, 401, 'Please log in first');
  }
  if (req.user.role !== role) return fail(res, 403, `Only ${role} accounts can do this`);
  next();
};

const api = express.Router();

api.post('/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return fail(res, 422, 'Username and password are required');
  }
  const user = store.users.find((candidate) => candidate.username === username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return fail(res, 401, 'Wrong username or password');
  }
  const publicUser = { id: user.id, username: user.username, name: user.name, role: user.role };
  res.json({ accessToken: jwt.sign(publicUser, JWT_SECRET, { expiresIn: '2h' }), user: publicUser });
});

const positiveInt = (value, fallback) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

api.get('/resources', (req, res) => {
  const page = positiveInt(req.query.page, 1);
  const limit = Math.min(positiveInt(req.query.limit, 6), 100);
  const q = String(req.query.q || '').trim().toLowerCase();
  const matches = store.resources.filter((resource) =>
    [resource.title, resource.doctor, resource.room].some((field) => field.toLowerCase().includes(q)));
  res.json({
    data: matches.slice((page - 1) * limit, page * limit).map(store.resourceView),
    meta: { page, limit, total: matches.length, totalPages: Math.ceil(matches.length / limit) },
  });
});

api.get('/resources/:id', (req, res) => {
  const resource = store.findResource(req.params.id);
  if (!resource) return fail(res, 404, 'Clinic slot not found');
  res.json({ data: store.resourceView(resource) });
});

api.post('/bookings', requireRole('student'), (req, res) => {
  const { resourceId, reason } = req.body || {};
  const errors = {};
  if (!Number.isInteger(resourceId) || resourceId < 1) errors.resourceId = 'Choose a clinic slot';
  if (typeof reason !== 'string' || reason.trim().length < 5 || reason.trim().length > 200) {
    errors.reason = 'Reason must be 5 to 200 characters';
  }
  if (Object.keys(errors).length) return fail(res, 422, 'Please check the form', errors);

  const resource = store.findResource(resourceId);
  if (!resource) return fail(res, 404, 'Clinic slot not found');

  const booking = store.createBooking(resource, req.user, reason.trim());
  if (!booking) {
    req.log.warn({ resourceId }, 'booking rejected, slot already taken');
    return fail(res, 409, 'Slot already taken');
  }
  res.status(201).json({ data: store.bookingView(booking) });
});

const newestFirst = (list) => [...list].reverse().map(store.bookingView);

api.get('/bookings/mine', requireRole('student'), (req, res) => {
  res.json({ data: newestFirst(store.bookings.filter((booking) => booking.studentId === req.user.id)) });
});

// Kept from the midterm: staff need the full list to manage it.
api.get('/bookings', requireRole('staff'), (req, res) => res.json({ data: newestFirst(store.bookings) }));

api.patch('/bookings/:id/status', requireRole('staff'), (req, res) => {
  const { status } = req.body || {};
  if (!Object.hasOwn(store.NEXT_STATUS, String(status))) return fail(res, 422, 'Unknown status');
  const booking = store.bookings.find((candidate) => candidate.id === Number(req.params.id));
  if (!booking) return fail(res, 404, 'Appointment not found');
  if (!store.NEXT_STATUS[booking.status].includes(status)) {
    return fail(res, 409, `Cannot change status from ${booking.status} to ${status}`);
  }
  booking.status = status;
  booking.updatedAt = new Date().toISOString();
  res.json({ data: store.bookingView(booking) });
});

app.use('/api/v1', api);
app.use((req, res) => fail(res, 404, 'Route not found'));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status && err.status < 500) return fail(res, err.status, 'Invalid request body');
  (req.log || logger).error({ err }, 'unhandled error');
  fail(res, 500, 'Something went wrong');
});

if (require.main === module) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => logger.info({ port }, 'booking api started'));
}

module.exports = app;
