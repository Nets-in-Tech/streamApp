import { test, before, after } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';

// Load the app. We need the env vars, so import dotenv first during test setup.
process.env.NODE_ENV = 'test';

// Import app (server.js guards startup with NODE_ENV !== 'test')
const { app } = await import('../server.js');

// A helper to start an ephemeral listener for supertest
let server;

before(async () => {
  server = app.listen(0); // listen on a random port
  await new Promise((resolve) => server.once('listening', resolve));
});

after(async () => {
  server.close();
});

test('health endpoint returns ok', async () => {
  const res = await request(server).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('discover movie returns results', async () => {
  const res = await request(server).get('/api/discover/movie').query({ year: 2020 });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.results));
  assert.ok('fromCache' in res.body);
});

test('discover tv with filters returns results', async () => {
  const res = await request(server)
    .get('/api/discover/tv')
    .query({ year: 2021, rating: 7, genre: 10759 });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.results));
});

test('discover with invalid media type returns 400', async () => {
  const res = await request(server).get('/api/discover/unknown');
  assert.equal(res.status, 400);
});

test('trending movie returns results', async () => {
  const res = await request(server).get('/api/trending/movie').query({ time_window: 'week' });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.results));
});

test('trending with invalid media type returns 400', async () => {
  const res = await request(server).get('/api/trending/invalid');
  assert.equal(res.status, 400);
});

test('trending with invalid time window returns 400', async () => {
  const res = await request(server).get('/api/trending/movie').query({ time_window: 'month' });
  assert.equal(res.status, 400);
});

test('latest movie returns results', async () => {
  const res = await request(server).get('/api/latest/movie').query({ page: 1 });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.results));
});

test('latest tv returns results', async () => {
  const res = await request(server).get('/api/latest/tv').query({ page: 1 });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.results));
});

test('search without q returns 400', async () => {
  const res = await request(server).get('/api/search');
  assert.equal(res.status, 400);
});

test('search returns movies and tv shows', async () => {
  const res = await request(server).get('/api/search').query({ q: 'matrix' });
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.movies));
  assert.ok(Array.isArray(res.body.tv_shows));
});

test('unknown route returns 404', async () => {
  const res = await request(server).get('/api/nonexistent');
  assert.equal(res.status, 404);
});
