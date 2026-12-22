import mongoose from "mongoose";

const uri: string = process.env.MONGODB_URI || "";

if (!uri) {
  throw new Error("Please add MONGODB_URI to environment variables");
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseConnection: Promise<typeof mongoose> | undefined;
}

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!global.mongooseConnection) {
    global.mongooseConnection = mongoose.connect(uri, {
      maxPoolSize: 30,
      serverSelectionTimeoutMS: 10000
    });
  }
  return global.mongooseConnection;
}
