export const SERVICE_CATEGORIES = [
  'PRO Services & Company Setup',
  'Tax & Compliance',
  'Accounts & Bookkeeping',
  'Banking Services',
  'Software & IT',
  'Digital Marketing',
  'HR & Staffing',
  'Insurance',
  'Legal Services',
  'Other Business Services',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const CATEGORY_FILTER_OPTIONS = [
  'All Categories',
  ...SERVICE_CATEGORIES,
] as const;

export const UAE_CITIES = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
] as const;

export const AUTH_STORAGE_KEY = 'getmyquote_user';
