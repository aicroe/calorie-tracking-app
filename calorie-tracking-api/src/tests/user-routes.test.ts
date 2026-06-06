import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import app from '../app.js';
import UserModel from '../models/user-model.js';
import MealModel from '../models/meal-model.js';
import FoodEntryModel from '../models/food-entry-model.js';

describe('userRoutes', () => {
  let mongo: MongoMemoryServer;
  let mealIds: string[];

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

    const meals = await MealModel.insertMany([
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
    mealIds = meals.map((m) => m._id.toString());
  });

  beforeEach(async () => {
    await FoodEntryModel.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('should return current user info for authenticated user', async () => {
    const tokenResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_user' });

    expect(tokenResponse.status).toBe(200);
    expect(tokenResponse.body).toHaveProperty('token');

    const response = await request(app)
      .get('/api/user')
      .set('Authorization', `Bearer ${tokenResponse.body.token}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      username: 'test_user',
      role: 'user',
      calorieLimit: 2000,
    });
    expect(response.body).toHaveProperty('id');
  });

  it('should return current user info for authenticated admin', async () => {
    const tokenResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_admin' });

    expect(tokenResponse.status).toBe(200);

    const response = await request(app)
      .get('/api/user')
      .set('Authorization', `Bearer ${tokenResponse.body.token}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      username: 'test_admin',
      role: 'admin',
      calorieLimit: 2100,
    });
    expect(response.body).toHaveProperty('id');
  });

  it('should require authorization token', async () => {
    const response = await request(app).get('/api/user');

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error');
  });

  describe('food-entries', () => {
    let userToken: string;

    beforeAll(async () => {
      const tokenResponse = await request(app)
        .post('/api/auth/token')
        .send({ username: 'test_user' });
      userToken = tokenResponse.body.token;
    });

    it('should return empty food entries when there are none in the system', async () => {
      const response = await request(app)
        .get('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        items: [],
        totalItems: 0,
      });
    });

    it('should let a user create a food-entry', async () => {
      const createResp = await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now(),
          food: 'Yogurt',
          calorie: 120,
          mealId: mealIds[0],
        });

      expect(createResp.status).toBe(201);
      expect(createResp.body).toMatchObject({
        food: 'Yogurt',
        calorie: 120,
        mealId: mealIds[0],
      });
    });

    it('should let a user list his created food-entry', async () => {
      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now(),
          food: 'Yogurt',
          calorie: 120,
          mealId: mealIds[0],
        });

      const listResp = await request(app)
        .get('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`);

      expect(listResp.status).toBe(200);
      expect(listResp.body.totalItems).toBe(1);
      expect(listResp.body.items).toContainEqual(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({ food: 'Yogurt', calorie: 120 }),
          ]),
        }),
      );
    });

    it('should let a user list all his food-entries with a large enough pagination', async () => {
      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now(),
          food: 'Chocolate',
          calorie: 200,
          mealId: mealIds[0],
        });

      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now() + 1000,
          food: 'Apple',
          calorie: 95,
          mealId: mealIds[1],
        });

      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now() + 2000,
          food: 'Banana',
          calorie: 105,
          mealId: mealIds[2],
        });

      const response = await request(app)
        .get('/api/user/food-entries')
        .query({ page: 1, limit: 10 })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.totalItems).toBe(3);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            entries: expect.arrayContaining([
              expect.objectContaining({
                food: 'Banana',
                calorie: 105,
                mealId: mealIds[2],
              }),
              expect.objectContaining({
                food: 'Apple',
                calorie: 95,
                mealId: mealIds[1],
              }),
              expect.objectContaining({
                food: 'Chocolate',
                calorie: 200,
                mealId: mealIds[0],
              }),
            ]),
          }),
        ]),
      );
    });

    it('should return food entries filtered by food name', async () => {
      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now() + 1000,
          food: 'Apple',
          calorie: 95,
          mealId: mealIds[1],
        });

      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now() + 2000,
          food: 'Banana',
          calorie: 105,
          mealId: mealIds[2],
        });

      const response = await request(app)
        .get('/api/user/food-entries')
        .query({ food: 'Apple' })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toContainEqual(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              food: 'Apple',
              calorie: 95,
              mealId: mealIds[1],
            }),
          ]),
        }),
      );
      expect(response.body.items).not.toContainEqual(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              food: 'Banana',
            }),
          ]),
        }),
      );
    });

    it('should return food entries filtered by meal id', async () => {
      const breakfastMealId = mealIds[0];
      const lunchMealId = mealIds[1];

      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now(),
          food: 'Apple',
          calorie: 95,
          mealId: breakfastMealId,
        });

      await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now() + 1000,
          food: 'Burger',
          calorie: 500,
          mealId: lunchMealId,
        });

      const response = await request(app)
        .get('/api/user/food-entries')
        .query({ mealId: breakfastMealId })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.items).toContainEqual(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              food: 'Apple',
              mealId: breakfastMealId,
            }),
          ]),
        }),
      );
      expect(response.body.items).not.toContainEqual(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              mealId: lunchMealId,
            }),
          ]),
        }),
      );
    });

    it('should require authorization token for food entries', async () => {
      const response = await request(app).get(
        '/api/user/food-entries',
      );

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should allow user to delete a food-entry', async () => {
      const createResp = await request(app)
        .post('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          timestamp: Date.now(),
          food: 'Smoothie',
          calorie: 200,
          mealId: mealIds[0],
        });

      expect(createResp.status).toBe(201);

      const entryId = createResp.body.id;

      const delResp = await request(app)
        .delete(`/api/user/food-entries/${entryId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(delResp.status).toBe(204);

      const afterResp = await request(app)
        .get('/api/user/food-entries')
        .set('Authorization', `Bearer ${userToken}`);

      expect(afterResp.body.items).not.toContainEqual(
        expect.objectContaining({
          entries: expect.arrayContaining([
            expect.objectContaining({
              entryId,
            }),
          ]),
        }),
      );
    });
  });
});
