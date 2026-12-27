import mongoose from 'mongoose';

let cachedConnection = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI environment variable is not defined');
    }

    if (!cachedConnection) {
        cachedConnection = mongoose
            .connect(process.env.MONGO_URI)
            .then((conn) => {
                console.log(`MongoDB Connected: ${conn.connection.host}`);
                return conn;
            })
            .catch((error) => {
                cachedConnection = null;
                console.error(`MongoDB Error: ${error.message}`);
                if (!process.env.VERCEL) {
                    process.exit(1);
                }
                throw error;
            });
    }

    return cachedConnection;
};

export default connectDB;
