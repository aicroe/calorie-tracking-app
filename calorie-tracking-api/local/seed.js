db = connect('mongodb://localhost/calorie_tracking_app');

function nextRandom(offset = 0, size = 100) {
  return Math.floor(Math.random() * size) + offset;
}

const users = [
  { username: 'user_1', name: 'Char', lastName: null },
  { username: 'user_2', name: 'Mar', lastName: 'Sara' },
  { username: 'user_3', name: null, lastName: null },
];

const admins = [{ username: 'admin_1' }, { username: 'admin_2' }];

const meals = [
  { name: 'Breakfast', maxFoodEntries: 3 },
  { name: 'Lunch', maxFoodEntries: 5 },
  { name: 'Dinner', maxFoodEntries: 2 },
];

const foodNames = [
  'Apple',
  'Banana',
  'Bread',
  'Cheese',
  'Chicken',
  'Chocolate',
  'Coffee',
  'Egg',
  'Fish',
  'Grape',
  'Honey',
  'Ice Cream',
  'Jam',
  'Juice',
  'Milk',
  'Noodles',
  'Orange',
  'Pasta',
  'Peanut Butter',
  'Pizza',
  'Rice',
  'Sandwich',
  'Tea',
  'Tomato',
  'Yogurt',
  'Zucchini',
];

const calorieLimit = 2100;

db.users.insertMany([
  ...users.map((user) => ({
    ...user,
    calorieLimit,
    role: 'user',
  })),
  ...admins.map((admin) => ({
    ...admin,
    calorieLimit,
    role: 'admin',
  })),
]);

db.meals.insertMany(meals);

const now = new Date();
const to = new Date(now).getTime();
const from = new Date(
  new Date(now).setDate(now.getDate() - 45),
).getTime();

const userIds = db.users
  .find({ role: 'user' }, { _id: true })
  .toArray();
const mealIds = db.meals.find({}, { _id: true }).toArray();

userIds.forEach(({ _id: userId }) => {
  const intervalCount = nextRandom(10, 50);
  const intervalTime = Math.floor((to - from) / intervalCount);

  for (
    let timestamp = from;
    timestamp < to;
    timestamp += intervalTime
  ) {
    const timeDiff = 1000 * 60 * 60; // 60m

    db.foodentries.insertMany(
      Array(nextRandom(1, 6))
        .fill(null)
        .map((_, index) => ({
          date: new Date(timestamp + timeDiff * index),
          food:
            foodNames[nextRandom(0, foodNames.length)] ?? 'My Shoe',
          calorie: nextRandom(200, 700),
          user: userId,
          meal: mealIds[nextRandom(0, mealIds.length)]._id,
        })),
    );
  }
});
