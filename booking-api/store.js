// The clinic's data and rules, same idea as the midterm.
const bcrypt = require('bcryptjs');
const storage = require('./storage');

const ACTIVE = ['pending', 'confirmed'];

// Status only moves forward.
const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const users = [
  { id: 1, username: 'student1', name: 'Student One', role: 'student' },
  { id: 2, username: 'student2', name: 'Student Two', role: 'student' },
  { id: 3, username: 'staff1', name: 'Clinic Staff', role: 'staff' },
].map((user) => ({ ...user, passwordHash: bcrypt.hashSync('pass1234', 8) }));

// The next working day, `offset` working days from now, as YYYY-MM-DD.
function workingDay(offset) {
  const day = new Date();
  let left = offset;
  while (left > 0) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6) left -= 1;
  }
  return day.toISOString().slice(0, 10);
}

const CLINICS = {
  general: {
    title: 'General check-up', doctor: 'Dr. Ahmed Raza', room: 'Clinic Room 1',
    description: 'For fever, flu, stomach trouble or anything you are not sure about. Bring your student card and any medicine you already take.',
  },
  eye: {
    title: 'Eye test', doctor: 'Dr. Fatima Noor', room: 'Clinic Room 2',
    description: 'Vision check and a prescription for glasses if you need one. If you wear contact lenses, bring your glasses instead.',
  },
  dental: {
    title: 'Dental check', doctor: 'Dr. Usman Tariq', room: 'Clinic Room 3',
    description: 'Check for cavities, gum problems and wisdom teeth. Fillings are booked as a second visit after this one.',
  },
  counselling: {
    title: 'Counselling session', doctor: 'Ms. Hira Siddiqui', room: 'Student Affairs, Room 12',
    description: 'A private conversation about stress, exams, home or anything else. Nothing you say is shared with your department.',
  },
  physio: {
    title: 'Physiotherapy', doctor: 'Dr. Bilal Khan', room: 'Sports Complex, Room 4',
    description: 'For sports injuries, back pain and neck pain. Wear something comfortable that you can move in.',
  },
};

const SCHEDULE = [
  ['general', 1, '09:00', '09:20'], ['general', 1, '09:20', '09:40'], ['eye', 1, '10:30', '11:00'],
  ['counselling', 1, '14:00', '14:45'], ['dental', 2, '09:30', '10:00'], ['general', 2, '11:00', '11:20'],
  ['physio', 2, '15:00', '15:40'], ['eye', 3, '10:00', '10:30'], ['counselling', 3, '12:00', '12:45'],
  ['dental', 3, '13:30', '14:00'], ['general', 4, '09:00', '09:20'], ['physio', 4, '11:30', '12:10'],
  ['eye', 4, '14:30', '15:00'], ['counselling', 5, '10:15', '11:00'], ['dental', 5, '12:30', '13:00'],
];

const findSlot = (id) => {
  const index = Number(id) - 1;
  if (!SCHEDULE[index]) return undefined;
  const [clinic, day, startTime, endTime] = SCHEDULE[index];
  return { id: index + 1, ...CLINICS[clinic], date: workingDay(day), startTime, endTime };
};

const isTaken = (state, resourceId) =>
  state.bookings.some((booking) => booking.resourceId === resourceId && ACTIVE.includes(booking.status));
const withSlot = (booking) => ({ ...booking, resource: findSlot(booking.resourceId) });

function addBooking(state, resourceId, user, reason) {
  const now = new Date().toISOString();
  const booking = {
    id: state.bookings.length + 1, resourceId, studentId: user.id, studentName: user.name,
    reason, status: 'pending', createdAt: now, updatedAt: now,
  };
  state.bookings.push(booking);
  return booking;
}

// The slots always start tomorrow, so they move on every day. Bookings start again with them.
function today() {
  return new Date().toISOString().slice(0, 10);
}

async function load() {
  const { state, version } = await storage.read();
  if (state?.day === today()) return { state, version };

  const fresh = { day: today(), bookings: [] };
  // One slot starts as booked, so the "taken" state and the 409 rule can be seen straight away.
  addBooking(fresh, 2, users[1], 'Follow-up visit');
  return { state: fresh, version };
}

// Read, change, save. If somebody saved in between, do it again with their data.
// That is what stops two students from both getting the same slot.
async function update(change) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const { state, version } = await load();
    const result = change(state);
    if (result.error || (await storage.write(state, version))) return result;
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));
  }
  throw new Error('Too many people are saving at the same time');
}

async function listSlots() {
  const { state } = await load();
  return SCHEDULE.map((_, index) => ({ ...findSlot(index + 1), available: !isTaken(state, index + 1) }));
}

async function getSlot(id) {
  const slot = findSlot(id);
  return slot && { ...slot, available: !isTaken((await load()).state, slot.id) };
}

async function listBookings(studentId) {
  const { state } = await load();
  return state.bookings
    .filter((booking) => studentId === undefined || booking.studentId === studentId)
    .reverse()
    .map(withSlot);
}

const createBooking = (resourceId, user, reason) =>
  update((state) => {
    if (!findSlot(resourceId)) return { error: 404, message: 'Clinic slot not found' };
    if (isTaken(state, resourceId)) return { error: 409, message: 'Slot already taken' };
    return { booking: withSlot(addBooking(state, resourceId, user, reason)) };
  });

const changeStatus = (id, status) =>
  update((state) => {
    const booking = state.bookings.find((candidate) => candidate.id === Number(id));
    if (!booking) return { error: 404, message: 'Appointment not found' };
    if (!NEXT_STATUS[booking.status].includes(status)) {
      return { error: 409, message: `Cannot change status from ${booking.status} to ${status}` };
    }
    booking.status = status;
    booking.updatedAt = new Date().toISOString();
    return { booking: withSlot(booking) };
  });

const isStatus = (value) => Object.hasOwn(NEXT_STATUS, String(value));

module.exports = { users, isStatus, listSlots, getSlot, listBookings, createBooking, changeStatus };
