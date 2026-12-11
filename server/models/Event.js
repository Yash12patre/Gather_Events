import mongoose from 'mongoose';
const sectionSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    title: { type: String, default: '' },
    content: { type: String, default: '' },
    items: { type: [String], default: [] },
    enabled: { type: Boolean, default: true },
  },
  { _id: true }
);
const fieldSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['text', 'textarea', 'email', 'tel', 'number', 'select', 'radio', 'checkbox', 'date'],
      default: 'text',
    },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
  },
  { _id: true }
);
const ticketSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    registered: { type: Number, default: 0 },
    registrationStart: Date,
    registrationEnd: Date,
  },
  { _id: true }
);
const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: String,
    category: String,
    date: Date,
    startTime: String,
    endTime: String,
    venue: String,
    mode: { type: String, enum: ['online', 'offline'], default: 'offline' },
    organizerName: String,
    contactEmail: String,
    banner: String,
    logo: String,
    sections: { type: [sectionSchema], default: [] },
    formFields: { type: [fieldSchema], default: [] },
    tickets: { type: [ticketSchema], default: [] },
    maxRegistrations: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
    registrationsOpen: { type: Boolean, default: true },
    themeColor: { type: String, default: '#4f46e5' },
  },
  { timestamps: true }
);
eventSchema.index({ organization: 1, createdAt: -1 });
export default mongoose.model('Event', eventSchema);
