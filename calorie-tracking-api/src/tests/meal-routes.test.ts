import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import app from '../app.js';
import MealModel from '../models/meal-model.js';
import UserModel from '../models/user-model.js';

describe('mealRoutes', () => {
  let mongo: MongoMemoryServer;
  let adminToken: string;
  let userToken: string;

  const seedMeals = [
    { name: 'Breakfast', maxFoodEntries: 3 },
    { name: 'Lunch', maxFoodEntries: 5 },
    { name: 'Dinner', maxFoodEntries: 2 },
  ];

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    const mongoUri = mongo.getUri();

    await mongoose.connect(mongoUri);
    await mongoose.connection.db?.dropDatabase();

    await UserModel.insertMany([
      {
        username: 'test_admin',
        role: 'admin',
        calorieLimit: 2100,
      },
      {
        username: 'test_user',
        role: 'user',
        calorieLimit: 2000,
      },
    ]);

    await MealModel.insertMany(seedMeals);

    const adminResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_admin' });
    adminToken = adminResponse.body.token;

    const userResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_user' });
    userToken = userResponse.body.token;
  });

  beforeEach(async () => {
    await MealModel.deleteMany({});
    await MealModel.insertMany(seedMeals);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('should return meals for authenticated user', async () => {
    const response = await request(app)
      .get('/api/meals')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Breakfast',
          maxFoodEntries: 3,
        }),
        expect.objectContaining({ name: 'Lunch', maxFoodEntries: 5 }),
        expect.objectContaining({
          name: 'Dinner',
          maxFoodEntries: 2,
        }),
      ]),
    );
  });

  it('should return a meal by id for authenticated user', async () => {
    const listResponse = await request(app)
      .get('/api/meals')
      .set('Authorization', `Bearer ${userToken}`);

    const mealId = listResponse.body[0].id;

    const response = await request(app)
      .get(`/api/meals/${mealId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: mealId });
  });

  it('should allow admin to create a meal', async () => {
    const response = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Snack', maxFoodEntries: 1 });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Snack',
      maxFoodEntries: 1,
    });

    const listResponse = await request(app)
      .get('/api/meals')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(listResponse.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Snack', maxFoodEntries: 1 }),
      ]),
    );
  });

  it('should forbid non-admin users from creating meals', async () => {
    const response = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Snack', maxFoodEntries: 1 });

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('error');
  });

  it('should allow admin to update a meal', async () => {
    const listResponse = await request(app)
      .get('/api/meals')
      .set('Authorization', `Bearer ${adminToken}`);

    const mealId = listResponse.body.find(
      (meal: { name: string }) => meal.name === 'Lunch',
    ).id;

    const response = await request(app)
      .patch(`/api/meals/${mealId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Brunch', maxFoodEntries: 4 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: mealId,
      name: 'Brunch',
      maxFoodEntries: 4,
    });
  });

  it('should allow admin to delete a meal', async () => {
    const listResponse = await request(app)
      .get('/api/meals')
      .set('Authorization', `Bearer ${adminToken}`);

    const mealId = listResponse.body[0].id;

    const response = await request(app)
      .delete(`/api/meals/${mealId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(204);

    const verifyResponse = await request(app)
      .get('/api/meals')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(verifyResponse.body).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: mealId }),
      ]),
    );
  });
});
