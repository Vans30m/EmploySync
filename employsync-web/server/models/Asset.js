import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['laptop', 'monitor', 'phone', 'id_card', 'other'],
      default: 'laptop',
    },
    serialNumber: { type: String, default: '', trim: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    status: {
      type: String,
      enum: ['assigned', 'returned', 'damaged'],
      default: 'assigned',
    },
    assignedAt: { type: Date, default: Date.now },
    returnedAt: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const Asset = mongoose.model('Asset', assetSchema);
export default Asset;

