import * as Yup from 'yup';
import { CATEGORIES, MAX_IMAGE_BYTES, MAX_PHOTOS } from './constants.js';

/* ---------- shared building blocks ---------- */

// Indian mobile numbers: 10 digits starting with 6-9. Change this one line to relax it.
const PHONE_PATTERN = /^[6-9]\d{9}$/;

const email = Yup.string()
  .trim()
  .required('Email is required')
  .email('Enter a valid email address');

const phoneNumber = Yup.string()
  .trim()
  .required('Phone number is required')
  .matches(PHONE_PATTERN, 'Enter a valid 10-digit mobile number');

const personName = Yup.string()
  .trim()
  .required('Name is required')
  .min(2, 'Name must be at least 2 characters')
  .max(60, 'Name must be 60 characters or fewer');

const newPassword = Yup.string()
  .required('Password is required')
  .min(8, 'Use at least 8 characters')
  .matches(/[a-z]/, 'Add a lowercase letter')
  .matches(/[A-Z]/, 'Add an uppercase letter')
  .matches(/\d/, 'Add a number');

const confirmPassword = Yup.string()
  .required('Confirm your password')
  .oneOf([Yup.ref('password')], 'Passwords do not match');

const selectId = (message) =>
  Yup.number().typeError(message).required(message).integer(message).positive(message);

/* ---------- auth ---------- */

export const loginSchema = Yup.object({
  email,
  password: Yup.string().required('Password is required'),
});

export const registerSchema = Yup.object({
  name: personName,
  email,
  phoneNumber,
  password: newPassword,
  confirmPassword,
});

export const activationSchema = Yup.object({
  password: newPassword,
  confirmPassword,
});

export const profileSchema = Yup.object({
  name: personName,
  phoneNumber,
});

/* ---------- images ---------- */

export function validateImageFile(file) {
  if (!file.type || !file.type.startsWith('image/')) {
    return `${file.name} is not an image.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `${file.name} is larger than 2 MB.`;
  }
  return null;
}

/* ---------- complaints ---------- */

const LOCATION_MESSAGE = 'Pick the location on the map';

export const complaintSchema = Yup.object({
  title: Yup.string()
    .trim()
    .required('Give your complaint a short title')
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title must be 120 characters or fewer'),
  category: Yup.string()
    .required('Choose a category')
    .oneOf(
      CATEGORIES.map((c) => c.value),
      'Choose a category'
    ),
  description: Yup.string()
    .trim()
    .required('Describe the problem')
    .min(10, 'Add a little more detail (at least 10 characters)')
    .max(1000, 'Description cannot exceed 1000 characters'),
  latitude: Yup.number()
    .typeError(LOCATION_MESSAGE)
    .required(LOCATION_MESSAGE)
    .min(-90, LOCATION_MESSAGE)
    .max(90, LOCATION_MESSAGE),
  longitude: Yup.number()
    .typeError(LOCATION_MESSAGE)
    .required(LOCATION_MESSAGE)
    .min(-180, LOCATION_MESSAGE)
    .max(180, LOCATION_MESSAGE),
  locationAddress: Yup.string().trim().max(255, 'Address must be 255 characters or fewer'),
  photos: Yup.array()
    .of(Yup.mixed())
    .max(MAX_PHOTOS, `You can attach up to ${MAX_PHOTOS} photos`)
    .test(
      'valid-images',
      'Photos must be images smaller than 2 MB',
      (files) => (files || []).every((file) => !validateImageFile(file))
    ),
});

export const assignSchema = Yup.object({
  departmentId: selectId('Select a department'),
  officerId: selectId('Select an officer'),
});

/* ---------- admin ---------- */

export const departmentSchema = Yup.object({
  departmentName: Yup.string()
    .trim()
    .required('Department name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be 100 characters or fewer'),
  description: Yup.string()
    .trim()
    .required('Department description is required')
    .max(500, 'Description cannot exceed 500 characters'),
});

export const staffSchema = Yup.object({
  name: personName,
  email,
  phoneNumber,
  departmentId: selectId('Select a department'),
});
