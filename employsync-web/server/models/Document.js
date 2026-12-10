import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['offer_letter', 'id_proof', 'tax_form', 'other'],
      default: 'other',
    },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    dataUrl: { type: String, required: true },
  },
  { timestamps: true }
);

const Document = mongoose.model('Document', documentSchema);
export default Document;

