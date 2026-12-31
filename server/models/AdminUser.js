import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true, select: false },
        role: { type: String, enum: ['admin'], default: 'admin' },
        isActive: { type: Boolean, default: true },
        tokenVersion: { type: Number, default: 0 },
        lastLoginAt: { type: Date },
        failedLoginAttempts: { type: Number, default: 0 },
        lockUntil: { type: Date },
    },
    { timestamps: true }
);

export default mongoose.model('AdminUser', adminUserSchema);
