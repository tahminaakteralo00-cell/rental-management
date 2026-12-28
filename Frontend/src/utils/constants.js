export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:7000/api';
export const APP_NAME = 'RentSpace BD';
// Backend propertyType enum-এর সঙ্গে মিলিয়ে
export const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'room', label: 'Room' },
  { value: 'commercial', label: 'Commercial' },
];
export const propertyTypeLabel = (value) =>
  PROPERTY_TYPES.find((t) => t.value === value)?.label || value || 'Apartment';
