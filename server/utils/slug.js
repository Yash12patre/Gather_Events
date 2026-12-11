import Event from '../models/Event.js';
export async function uniqueSlug(value) {
  const base = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
  let slug = base, n = 1;
  while (await Event.exists({ slug })) slug = `${base}-${++n}`;
  return slug;
}
