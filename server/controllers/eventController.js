import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { uniqueSlug } from '../utils/slug.js';
const owned = (id, org) => Event.findOne({ _id: id, organization: org });
export async function listEvents(req, res) {
  const events = await Event.find({ organization: req.organization._id })
    .sort({ createdAt: -1 })
    .lean();
  const ids = events.map((e) => e._id);
  const counts = await Registration.aggregate([
    { $match: { event: { $in: ids } } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ events: events.map((e) => ({ ...e, registrationCount: map[String(e._id)] || 0 })) });
}
export async function createEvent(req, res) {
  try {
    const { name, ...rest } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Event name is required' });
    const event = await Event.create({
      ...rest,
      name,
      slug: await uniqueSlug(name),
      organization: req.organization._id,
    });
    res.status(201).json({ event });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}
export async function getEvent(req, res) {
  const event = await owned(req.params.id, req.organization._id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ event });
}
export async function updateEvent(req, res) {
  const event = await owned(req.params.id, req.organization._id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const allowed = [
    'name',
    'description',
    'category',
    'date',
    'startTime',
    'endTime',
    'venue',
    'mode',
    'organizerName',
    'contactEmail',
    'banner',
    'logo',
    'sections',
    'formFields',
    'tickets',
    'maxRegistrations',
    'isPublished',
    'registrationsOpen',
    'themeColor',
  ];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) event[key] = req.body[key];
  });
  await event.save();
  res.json({ event });
}
export async function deleteEvent(req, res) {
  const event = await owned(req.params.id, req.organization._id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  await Registration.deleteMany({ event: event._id });
  await event.deleteOne();
  res.json({ message: 'Event deleted' });
}
export async function publicEvent(req, res) {
  const event = await Event.findOne({ slug: req.params.slug, isPublished: true }).populate(
    'organization',
    'name description logo'
  );
  if (!event) return res.status(404).json({ message: 'Event not found or not published' });
  res.json({ event });
}
export async function eventRegistrations(req, res) {
  const event = await owned(req.params.id, req.organization._id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const registrations = await Registration.find({ event: event._id })
    .sort({ createdAt: -1 })
    .lean();
  res.json({ registrations });
}
export async function dashboardStats(req, res) {
  const events = await Event.find({ organization: req.organization._id })
    .select('_id isPublished date name')
    .lean();
  const ids = events.map((e) => e._id);
  const totalRegistrations = await Registration.countDocuments({
    organization: req.organization._id,
  });
  const recentRegistrations = await Registration.find({ organization: req.organization._id })
    .sort({ createdAt: -1 })
    .limit(6)
    .populate('event', 'name slug')
    .lean();
  res.json({
    totalEvents: events.length,
    activeEvents: events.filter((e) => e.isPublished).length,
    totalRegistrations,
    upcomingEvents: events.filter((e) => e.date && new Date(e.date) >= new Date()).length,
    recentRegistrations,
  });
}
export async function exportRegistrations(req, res) {
  const event = await owned(req.params.id, req.organization._id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const rows = await Registration.find({ event: event._id }).sort({ createdAt: -1 }).lean();
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const headers = [
    'Registration ID',
    'Ticket',
    'Registered At',
    ...event.formFields.map((f) => f.label),
  ];
  const lines = [headers.map(escape).join(',')];
  for (const row of rows)
    lines.push(
      [
        row.registrationId,
        row.ticketName,
        row.createdAt,
        ...event.formFields.map((f) => row.participant?.[f.name]),
      ]
        .map(escape)
        .join(',')
    );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-participants.csv"`);
  res.send('\uFEFF' + lines.join('\r\n'));
}
