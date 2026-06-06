# CalorieTrackingApi

## Development server

First you must start add a local `.env` file and fill the next properties:

```text
PORT=<server-port>
MONGODB_URI=<mongo-connection-uri>
JWT_SECRET=<jwt-secret>
JTW_EXPIRATION_TIME=<jwt-token-expiration-time>
CORS_ORIGIN=<allowed-client-origin>
```

A local mongodb database can be started using docker compose development, it also contains a seed data script that will fill initial data in the database.

```bash
cd local/
docker compose up
```

To start a local development server, run:

```bash
npm run dev
```

The API server will be available in the configured port. It will automatically restart whenever a source file is modified.

## Building

To build the project run:

```bash
npm run build
```

## Running unit tests

To execute unit tests use the following command:

```bash
npm run test
```
