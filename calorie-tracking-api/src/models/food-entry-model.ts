import mongoose, {
  Schema,
  Types,
  type InferSchemaType,
} from 'mongoose';

import UserModel from './user-model.js';
import MealModel from './meal-model.js';

const foodEntry = new Schema({
  date: { type: Date, required: true, index: true },
  food: { type: String, required: true },
  calorie: {
    type: Number,
    required: true,
    min: 1,
  },
  user: {
    type: Types.ObjectId,
    ref: UserModel,
    required: true,
    immutable: true,
  },
  meal: {
    type: Types.ObjectId,
    ref: MealModel,
  },
});

const FoodEntryModel = mongoose.model('FoodEntry', foodEntry);

export type FoodEntryDocument = InferSchemaType<typeof foodEntry> & {
  _id: Types.ObjectId;
};
export default FoodEntryModel;
