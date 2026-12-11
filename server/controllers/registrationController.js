import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import crypto from 'crypto';
export async function registerParticipant(req, res) {
  try {
    const event = await Event.findOne({ slug: req.params.slug, isPublished: true });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (!event.registrationsOpen)
      return res.status(400).json({ message: 'Registrations are closed' });
    const now = new Date();
    const ticket = event.tickets.id(req.body.ticketId);
    if (!ticket) return res.status(400).json({ message: 'Choose a valid ticket category' });
    if (ticket.quantity <= ticket.registered)
      return res.status(400).json({ message: 'This ticket category is sold out' });
    if (ticket.registrationStart && now < ticket.registrationStart)
      return res.status(400).json({ message: 'Registration has not started' });
    if (ticket.registrationEnd && now > ticket.registrationEnd)
      return res.status(400).json({ message: 'Registration has ended' });
    if (event.maxRegistrations > 0) {
      const total = await Registration.countDocuments({ event: event._id });
      if (total >= event.maxRegistrations)
        return res.status(400).json({ message: 'Event capacity reached' });
    }
    const answers = req.body.answers || {};
    for (const field of event.formFields) {
      const value = answers[field.name];
      if (field.required && (value === undefined || value === null || value === ''))
        return res.status(400).json({ message: `${field.label} is required` });
      if (field.type === 'email' && value && !/^\S+@\S+\.\S+$/.test(value))
        return res.status(400).json({ message: `Enter a valid ${field.label}` });
    }
    // Conditional atomic capacity update prevents two requests taking the final seat.
    const updated = await Event.findOneAndUpdate(
      {
        _id: event._id,
        'tickets._id': ticket._id,
        'tickets.registered': { $lt: ticket.quantity },
        registrationsOpen: true,
      },
      { $inc: { 'tickets.$.registered': 1 } },
      { new: true }
    );
    if (!updated)
      return res
        .status(409)
        .json({ message: 'This ticket category just sold out. Please choose another.' });
    const registrationId = `REG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    try {
      const registration = await Registration.create({
        event: event._id,
        organization: event.organization,
        registrationId,
        ticket: ticket._id,
        ticketName: ticket.name,
        participant: answers,
      });
      res.status(201).json({
        message: 'Registration successful',
        registrationId: registration.registrationId,
        eventName: event.name,
      });
    } catch (e) {
      await Event.updateOne(
        { _id: event._id, 'tickets._id': ticket._id },
        { $inc: { 'tickets.$.registered': -1 } }
      );
      throw e;
    }
  } catch (e) {
    res.status(400).json({ message: e.message || 'Registration failed' });
  }
}
