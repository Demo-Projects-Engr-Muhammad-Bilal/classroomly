import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, required: true, enum: ['teacher', 'student'] },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', unique: true, sparse: true, default: undefined },
  },
  { timestamps: true },
);

export default mongoose.models.User || mongoose.model('User', UserSchema);
