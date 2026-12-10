import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    type: { type: String, enum: ['public', 'optional'], default: 'public' },
  },
  { timestamps: true }
);

const Holiday = mongoose.model('Holiday', holidaySchema);
export default Holiday;

