import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, trim: true, unique: true, maxlength: 32 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
    className: { type: String, required: true, trim: true, maxlength: 80 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
);

export default mongoose.models.Student || mongoose.model('Student', StudentSchema);
