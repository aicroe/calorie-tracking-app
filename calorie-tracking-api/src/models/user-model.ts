import mongoose, {
  Schema,
  Types,
  type InferSchemaType,
} from 'mongoose';

const user = new Schema({
  username: {
    type: String,
    required: true,
    immutable: true,
    unique: true,
  },
  name: { type: String },
  lastName: { type: String },
  calorieLimit: {
    type: Number,
    required: true,
    min: 1,
  },
  role: {
    type: String,
    required: true,
    enum: ['user', 'admin'],
    default: 'user',
  },
});

const UserModel = mongoose.model('User', user);

export type UserDocument = InferSchemaType<typeof user> & {
  _id: Types.ObjectId;
};

export default UserModel;
