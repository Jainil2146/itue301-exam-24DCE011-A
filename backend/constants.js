const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

const ALL_STATUSES = [...STATUS_FLOW, 'cancelled'];

const DOCTORS_CACHE_KEY = 'doctors:all';

module.exports = {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  STATUS_FLOW,
  ALL_STATUSES,
  DOCTORS_CACHE_KEY,
};
