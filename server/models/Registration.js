import mongoose from 'mongoose';
const registrationSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    registrationId: { type: String, required: true, unique: true },
    ticket: { type: mongoose.Schema.Types.ObjectId, required: true },
    ticketName: String,
    participant: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
export default mongoose.model('Registration', registrationSchema);
