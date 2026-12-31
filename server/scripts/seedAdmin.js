import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import '../config/env.js';
import connectDB from '../config/db.js';
import AdminUser from '../models/AdminUser.js';

const run = async () => {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';
    const name = process.env.ADMIN_NAME?.trim() || 'Kiteworx Admin';

    if (!email || !password) {
        console.error('ERROR: Set ADMIN_EMAIL and ADMIN_PASSWORD in environment variables before running seed:admin.');
        process.exit(1);
    }

    if (password.length < 10) {
        console.error('ERROR: ADMIN_PASSWORD must be at least 10 characters long.');
        process.exit(1);
    }

    await connectDB();

    const existing = await AdminUser.findOne({ email });
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    if (existing) {
        existing.name = name;
        existing.passwordHash = passwordHash;
        existing.isActive = true;
        existing.failedLoginAttempts = 0;
        existing.lockUntil = undefined;
        existing.tokenVersion = (existing.tokenVersion || 0) + 1;
        await existing.save();
        console.log(`Updated existing admin account: ${email}`);
    } else {
        await AdminUser.create({
            name,
            email,
            passwordHash,
            role: 'admin',
            isActive: true,
        });
        console.log(`Created initial admin account: ${email}`);
    }

    await mongoose.disconnect();
};

run().catch((err) => {
    console.error('Seed admin failed:', err.message);
    process.exit(1);
});
