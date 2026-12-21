export const ROLES = Object.freeze({
  USER: 'user',
  OWNER: 'owner',
  ADMIN: 'admin',
});

export const VERIFICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
});

export const WORKSPACE_TYPES = Object.freeze([
  { value: 'private_cabin', label: 'Private Cabin' },
  { value: 'shared_desk', label: 'Shared Desk' },
  { value: 'dedicated_desk', label: 'Dedicated Desk' },
  { value: 'meeting_room', label: 'Meeting Room' },
  { value: 'conference_room', label: 'Conference Room' },
  { value: 'virtual_office', label: 'Virtual Office' },
]);

export const ENVIRONMENT_TAGS = Object.freeze([
  { value: 'quiet', label: 'Quiet Focus' },
  { value: 'collaborative', label: 'Collaborative' },
  { value: 'networking', label: 'Networking' },
  { value: 'private', label: 'Private Area' },
  { value: 'team_friendly', label: 'Team Friendly' },
  { value: 'executive', label: 'Executive' },
]);

export const DEFAULT_CURRENCY = import.meta.env.VITE_DEFAULT_CURRENCY || 'INR';
