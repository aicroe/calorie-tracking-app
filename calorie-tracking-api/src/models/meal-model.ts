import mongoose, {
  Schema,
  Types,
  type InferSchemaType,
} from 'mongoose';

const meal = new Schema({
  name: { type: String, required: true, unique: true },
  maxFoodEntries: { type: Number, required: true, min: 1 },
});

const MealModel = mongoose.model('Meal', meal);

export type MealDocument = InferSchemaType<typeof meal> & {
  _id: Types.ObjectId;
};

export default MealModel;
