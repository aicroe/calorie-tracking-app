import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import UserModel from '../models/user-model.js';
import app from '../app.js';
import MealModel from '../models/meal-model.js';
import FoodEntryModel from '../models/food-entry-model.js';

let mongo: MongoMemoryServer;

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
      calorieLimit: 2100,
    },
    {
      username: 'test_user_other',
      role: 'user',
      calorieLimit: 2100,
    },
  ]);

  await MealModel.insertMany([
    {
      name: 'Breakfast',
      maxFoodEntries: 3,
    },
    {
      name: 'Lunch',
      maxFoodEntries: 5,
    },
    {
      name: 'Dinner',
      maxFoodEntries: 2,
    },
  ]);
});

beforeEach(async () => {
  await FoodEntryModel.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('foodEntryRoutes', () => {
  let meals: { id: string; name: string; maxFoodEntries: number }[];
  let users: { id: string; username: string }[];
  let accessToken: string;

  beforeAll(async () => {
    const tokenResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_admin' });
    accessToken = `Bearer ${tokenResponse.body.token}`;

    const mealsResponse = await request(app)
      .get('/api/meals')
      .set('Authorization', accessToken);

    const usersResponse = await request(app)
      .get('/api/users')
      .set('Authorization', accessToken);

    meals = mealsResponse.body;
    users = usersResponse.body;
  });

  it('should get empty food-entries when the system does not have any', async () => {
    const response = await request(app)
      .get('/api/food-entries')
      .set('Authorization', accessToken);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      items: [],
      totalItems: 0,
    });
  });

  it('should create a food-entry', async () => {
    const payload = {
      timestamp: Date.now(),
      food: 'Oatmeal',
      calorie: 150,
      userId: users[0]!.id,
      mealId: meals[0]!.id,
    };

    const createResp = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send(payload);

    expect(createResp.status).toBe(201);
    expect(createResp.body).toMatchObject({
      food: 'Oatmeal',
      calorie: 150,
      userId: users[0]!.id,
      mealId: meals[0]!.id,
    });

    const listResp = await request(app)
      .get('/api/food-entries')
      .set('Authorization', accessToken);

    expect(listResp.status).toBe(200);
    expect(listResp.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Oatmeal', calorie: 150 }),
      ]),
    );
  });

  it('should delete a food-entry', async () => {
    const payload = {
      timestamp: Date.now(),
      food: 'Toast',
      calorie: 80,
      userId: users[0]!.id,
      mealId: meals[0]!.id,
    };

    const createResp = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send(payload);

    expect(createResp.status).toBe(201);

    const entryId = createResp.body.id;

    const delResp = await request(app)
      .delete(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken);

    expect(delResp.status).toBe(204);

    const verify = await request(app)
      .get('/api/food-entries')
      .set('Authorization', accessToken);

    expect(verify.body.items).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: entryId }),
      ]),
    );
  });

  it('should get food-entries', async () => {
    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now(),
        food: 'Eggs',
        calorie: 70,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now() + 1000,
        food: 'Bacon',
        calorie: 100,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    const response = await request(app)
      .get('/api/food-entries')
      .query({ page: 1, limit: 10 })
      .set('Authorization', accessToken);

    expect(response.status).toBe(200);
    expect(response.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Bacon', calorie: 100 }),
        expect.objectContaining({ food: 'Eggs', calorie: 70 }),
      ]),
    );
  });

  it('should get food-entries by user', async () => {
    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now(),
        food: 'Eggs',
        calorie: 70,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now() + 1000,
        food: 'Bacon',
        calorie: 100,
        userId: users[1]!.id,
        mealId: meals[0]!.id,
      });

    const response = await request(app)
      .get('/api/food-entries')
      .query({ page: 1, limit: 10, userId: users[1]!.id })
      .set('Authorization', accessToken);

    expect(response.status).toBe(200);
    expect(response.body.totalItems).toEqual(1);
    expect(response.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Bacon', calorie: 100 }),
      ]),
    );
  });

  it('should return empty list if user has no food-entries', async () => {
    const response = await request(app)
      .get('/api/food-entries')
      .query({
        page: 1,
        limit: 10,
        userId: users[1]!.id,
      })
      .set('Authorization', accessToken);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      items: [],
      totalItems: 0,
    });
  });

  it('should filter food-entries by food name', async () => {
    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: new Date().getTime(),
        food: 'Apple',
        calorie: 95,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: new Date().getTime() + 1000,
        food: 'Banana',
        calorie: 105,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    const response = await request(app)
      .get('/api/food-entries')
      .query({ food: 'Apple', page: 1, limit: 10 })
      .set('Authorization', accessToken);

    expect(response.status).toBe(200);
    expect(response.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Apple', calorie: 95 }),
      ]),
    );
    expect(response.body.items).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Banana', calorie: 105 }),
      ]),
    );
  });

  it('should filter food-entries by mealId', async () => {
    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: new Date().getTime(),
        food: 'Apple',
        calorie: 95,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: new Date().getTime() + 1000,
        food: 'Banana',
        calorie: 105,
        userId: users[0]!.id,
        mealId: meals[1]!.id,
      });

    const response = await request(app)
      .get('/api/food-entries')
      .query({ mealId: meals[0]!.id, page: 1, limit: 10 })
      .set('Authorization', accessToken);

    expect(response.status).toBe(200);
    expect(response.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Apple', calorie: 95 }),
      ]),
    );
    expect(response.body.items).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Banana', calorie: 105 }),
      ]),
    );
  });

  it('should get food-entries paginated', async () => {
    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now(),
        food: 'Eggs',
        calorie: 70,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now() + 1000,
        food: 'Bacon',
        calorie: 100,
        userId: users[1]!.id,
        mealId: meals[1]!.id,
      });

    await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now() + 2000,
        food: 'Porridge',
        calorie: 300,
        userId: users[0]!.id,
        mealId: meals[2]!.id,
      });

    const page1 = await request(app)
      .get('/api/food-entries')
      .query({ page: 1, limit: 1 })
      .set('Authorization', accessToken);
    expect(page1.status).toBe(200);
    expect(page1.body.totalItems).toEqual(3);
    expect(page1.body.items.length).toEqual(1);
    expect(page1.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Porridge', calorie: 300 }),
      ]),
    );

    const page2 = await request(app)
      .get('/api/food-entries')
      .query({ page: 2, limit: 1 })
      .set('Authorization', accessToken);
    expect(page2.status).toBe(200);
    expect(page2.body.totalItems).toEqual(3);
    expect(page2.body.items.length).toEqual(1);
    expect(page2.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Bacon', calorie: 100 }),
      ]),
    );

    const page3 = await request(app)
      .get('/api/food-entries')
      .query({ page: 3, limit: 1 })
      .set('Authorization', accessToken);
    expect(page3.status).toBe(200);
    expect(page3.body.totalItems).toEqual(3);
    expect(page3.body.items.length).toEqual(1);
    expect(page3.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ food: 'Eggs', calorie: 70 }),
      ]),
    );
  });

  it('should get a single food-entry by id', async () => {
    const payload = {
      timestamp: Date.now(),
      food: 'Granola',
      calorie: 200,
      userId: users[0]!.id,
      mealId: meals[0]!.id,
    };

    const createResp = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send(payload);

    expect(createResp.status).toBe(201);

    const entryId = createResp.body.id;

    const getResp = await request(app)
      .get(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken);

    expect(getResp.status).toBe(200);
    expect(getResp.body).toMatchObject({
      id: entryId,
      food: 'Granola',
      calorie: 200,
      mealId: meals[0]!.id,
    });
  });

  it('should update a food-entry', async () => {
    const createResp = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now(),
        food: 'Porridge',
        calorie: 140,
        userId: users[0]!.id,
        mealId: meals[0]!.id,
      });

    expect(createResp.status).toBe(201);

    const entryId = createResp.body.id;

    const updatePayload = {
      food: 'Porridge Deluxe',
      calorie: 180,
      timestamp: Date.now() + 1000,
      mealId: meals[1]!.id,
    };

    const updateResp = await request(app)
      .patch(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken)
      .send(updatePayload);

    expect(updateResp.status).toBe(200);
    expect(updateResp.body).toMatchObject({
      id: entryId,
      food: 'Porridge Deluxe',
      calorie: 180,
      mealId: meals[1]!.id,
    });
  });

  it('should not allow changing the entry user via update', async () => {
    const payload = {
      timestamp: Date.now(),
      food: 'Yogurt Bowl',
      calorie: 110,
      userId: users[0]!.id,
      mealId: meals[0]!.id,
    };

    const createResp = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send(payload);

    expect(createResp.status).toBe(201);

    const entryId = createResp.body.id;
    const attempt = await request(app)
      .patch(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken)
      .send({ userId: users[1]!.id });

    // Controller does not accept userId in update body; update should succeed or be ignored
    expect([200, 422]).toContain(attempt.status);

    const getResp = await request(app)
      .get(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken);

    expect(getResp.status).toBe(200);
    expect(getResp.body.userId).toBe(users[0]!.id);
  });

  it('should allow removing the meal from an entry via update', async () => {
    const payload = {
      timestamp: Date.now(),
      food: 'Salad',
      calorie: 90,
      userId: users[0]!.id,
      mealId: meals[0]!.id,
    };

    const createResp = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send(payload);

    expect(createResp.status).toBe(201);

    const entryId = createResp.body.id;

    const updateResp = await request(app)
      .patch(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken)
      .send({ mealId: null });

    expect(updateResp.status).toBe(200);
    expect(updateResp.body.mealId).toBeNull();
  });

  it('returns 404 for get/update/delete when id does not exist', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const getResp = await request(app)
      .get(`/api/food-entries/${fakeId}`)
      .set('Authorization', accessToken);
    expect(getResp.status).toBe(404);

    const patchResp = await request(app)
      .patch(`/api/food-entries/${fakeId}`)
      .set('Authorization', accessToken)
      .send({ food: 'Nothing' });
    expect(patchResp.status).toBe(404);

    const delResp = await request(app)
      .delete(`/api/food-entries/${fakeId}`)
      .set('Authorization', accessToken);
    expect(delResp.status).toBe(404);
  });

  it("enforces meal's maxFoodEntries per day (422) when adding too many entries", async () => {
    // choose a meal with low max (Dinner was created with maxFoodEntries: 2)
    const dinnerMeal = meals[2]!;

    // create up to maxFoodEntries
    for (let i = 0; i < dinnerMeal.maxFoodEntries; i++) {
      const resp = await request(app)
        .post('/api/food-entries')
        .set('Authorization', accessToken)
        .send({
          timestamp: Date.now() + i * 1000,
          food: `Dinner ${i}`,
          calorie: 100 + i,
          userId: users[0]!.id,
          mealId: dinnerMeal.id,
        });
      expect(resp.status).toBe(201);
    }

    const exceed = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now() + 9999,
        food: 'Too many',
        calorie: 123,
        userId: users[0]!.id,
        mealId: dinnerMeal.id,
      });

    expect(exceed.status).toBe(422);
  });

  it("enforces meal's maxFoodEntries per day (422) when updating an entry", async () => {
    // choose a meal with low max (Dinner was created with maxFoodEntries: 2)
    const lunchMeal = meals[1]!;
    const dinnerMeal = meals[2]!;

    // create up to maxFoodEntries
    for (let i = 0; i < dinnerMeal.maxFoodEntries; i++) {
      const resp = await request(app)
        .post('/api/food-entries')
        .set('Authorization', accessToken)
        .send({
          timestamp: Date.now() + i * 1000,
          food: `Dinner ${i}`,
          calorie: 100 + i,
          userId: users[0]!.id,
          mealId: dinnerMeal.id,
        });
      expect(resp.status).toBe(201);
    }

    const response = await request(app)
      .post('/api/food-entries')
      .set('Authorization', accessToken)
      .send({
        timestamp: Date.now() + 9999,
        food: 'Lunch',
        calorie: 123,
        userId: users[0]!.id,
        mealId: lunchMeal.id,
      });
    expect(response.status).toBe(201);

    const entryId = response.body.id;
    const updateResp = await request(app)
      .patch(`/api/food-entries/${entryId}`)
      .set('Authorization', accessToken)
      .send({ mealId: dinnerMeal.id });

    expect(updateResp.status).toBe(422);
  });
});
