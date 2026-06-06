import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import app from '../app.js';
import UserModel from '../models/user-model.js';

describe('userManagementRoutes', () => {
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
        calorieLimit: 2000,
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('should return users for admin', async () => {
    const tokenResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_admin' });

    expect(tokenResponse.status).toBe(200);
    expect(tokenResponse.body).toHaveProperty('token');

    const response = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${tokenResponse.body.token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          username: 'test_user',
          role: 'user',
        }),
      ]),
    );
    expect(response.body).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          username: 'test_admin',
          role: 'admin',
        }),
      ]),
    );
  });

  it('should forbid access for non-admin users', async () => {
    const tokenResponse = await request(app)
      .post('/api/auth/token')
      .send({ username: 'test_user' });

    expect(tokenResponse.status).toBe(200);

    const response = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${tokenResponse.body.token}`);

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('error');
  });

  it('should require authorization token', async () => {
    const response = await request(app).get('/api/users');

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error');
  });
});
