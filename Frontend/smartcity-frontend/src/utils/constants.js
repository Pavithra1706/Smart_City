export const ROLES = {
  CITIZEN: 'CITIZEN',
  OFFICER: 'OFFICER',
  MANAGER: 'DEPARTMENT_MANAGER',
  ADMIN: 'ADMIN',
};

export const ROLE_HOME = {
  CITIZEN: '/citizen',
  OFFICER: '/officer',
  DEPARTMENT_MANAGER: '/manager',
  ADMIN: '/admin',
};

export const ROLE_LABEL = {
  CITIZEN: 'Citizen',
  OFFICER: 'Officer',
  DEPARTMENT_MANAGER: 'Department manager',
  ADMIN: 'Administrator',
};

// Values match the backend enums exactly (ComplaintCategory, ComplaintStatus, Priority).
export const CATEGORIES = [
  { value: 'ROAD_DAMAGE', label: 'Road damage' },
  { value: 'GARBAGE', label: 'Garbage' },
  { value: 'WATER_SUPPLY', label: 'Water supply' },
  { value: 'DRAINAGE', label: 'Drainage' },
  { value: 'STREET_LIGHT', label: 'Street light' },
  { value: 'ELECTRICITY', label: 'Electricity' },
  { value: 'PUBLIC_SANITATION', label: 'Public sanitation' },
  { value: 'TRAFFIC', label: 'Traffic' },
  { value: 'OTHER', label: 'Other' },
];

export const STATUSES = [
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under review' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

export const labelFor = (list, value) =>
  list.find((item) => item.value === value)?.label ?? value ?? '';

// The stops a complaint normally travels through (used by the status line).
export const STATUS_ROUTE = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

// Business rules mirrored from ComplaintServiceImple so the UI only offers valid actions.
export const CANCELLABLE = ['SUBMITTED', 'UNDER_REVIEW'];
export const ASSIGNABLE = ['SUBMITTED', 'UNDER_REVIEW'];
export const NEXT_STATUS = { ASSIGNED: 'IN_PROGRESS', IN_PROGRESS: 'RESOLVED' };
export const NEXT_STATUS_ACTION = {
  ASSIGNED: 'Start work',
  IN_PROGRESS: 'Mark as resolved',
};
export const FINISHED_STATUSES = ['RESOLVED', 'CLOSED', 'REJECTED', 'CANCELLED'];

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // backend rejects anything above 2 MB
export const MAX_PHOTOS = 5;

// Bengaluru. Used as the starting view of the map before a pin is dropped.
export const DEFAULT_MAP_CENTER = [12.9716, 77.5946];
