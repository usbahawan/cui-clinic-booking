// In-memory data, same idea as the midterm. It starts fresh whenever the process restarts.
const bcrypt = require('bcryptjs');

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

const resources = SCHEDULE.map(([clinic, day, startTime, endTime], index) => ({
  id: index + 1, ...CLINICS[clinic], date: workingDay(day), startTime, endTime,
}));

const bookings = [];
let nextBookingId = 1;

const findResource = (id) => resources.find((resource) => resource.id === Number(id));
const isTaken = (resourceId) =>
  bookings.some((booking) => booking.resourceId === resourceId && ACTIVE.includes(booking.status));
const resourceView = (resource) => ({ ...resource, available: !isTaken(resource.id) });
const bookingView = (booking) => ({ ...booking, resource: findResource(booking.resourceId) });

// Check and insert happen in one synchronous step, so two students cannot both win a slot.
// Returns null when the slot is already taken.
function createBooking(resource, user, reason) {
  if (isTaken(resource.id)) return null;
  const now = new Date().toISOString();
  const booking = {
    id: nextBookingId++, resourceId: resource.id, studentId: user.id, studentName: user.name,
    reason, status: 'pending', createdAt: now, updatedAt: now,
  };
  bookings.push(booking);
  return booking;
}

// One slot starts as booked so the "taken" state and the 409 rule can be seen straight away.
createBooking(resources[1], users[1], 'Follow-up visit');

module.exports = {
  users, resources, bookings, NEXT_STATUS, findResource, resourceView, bookingView, createBooking,
};
