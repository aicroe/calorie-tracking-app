import mongoose from 'mongoose';

mongoose.set('strictQuery', 'throw');

export default function connectDb(
  connectUri: string,
): Promise<unknown> {
  return mongoose.connect(connectUri);
}
