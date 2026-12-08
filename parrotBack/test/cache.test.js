import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { redisClient } from '../src/config/redis.js';
import { getOrSetCache } from '../src/utils/cache.js';

process.env.NODE_ENV = 'test';

const originalIsOpenDescriptor = Object.getOwnPropertyDescriptor(redisClient, 'isOpen');
const originalGet = redisClient.get;
const originalSet = redisClient.set;

function setRedisOpen(value) {
    Object.defineProperty(redisClient, 'isOpen', {
        value,
        configurable: true,
        writable: true,
    });
}

beforeEach(() => {
    setRedisOpen(false);
    redisClient.get = async () => null;
    redisClient.set = async () => 'OK';
});

afterEach(() => {
    if (originalIsOpenDescriptor) {
        Object.defineProperty(redisClient, 'isOpen', originalIsOpenDescriptor);
    }
    redisClient.get = originalGet;
    redisClient.set = originalSet;
});

test('deduplicates concurrent cache misses for the same key', async () => {
    let fetchCount = 0;
    let writeCount = 0;
    setRedisOpen(true);

    redisClient.set = async () => {
        writeCount += 1;
        return 'OK';
    };

    // Delayed mock upstream fetch so multiple calls overlap in flight
    const slowFetch = async () => {
        fetchCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 30));
        return { results: ['movie-1', 'movie-2'] };
    };

    const [r1, r2, r3] = await Promise.all([
        getOrSetCache('trending:movie:day', slowFetch, 60),
        getOrSetCache('trending:movie:day', slowFetch, 60),
        getOrSetCache('trending:movie:day', slowFetch, 60),
    ]);

    assert.equal(fetchCount, 1);
    assert.equal(writeCount, 1);
    assert.deepEqual(r1, { data: { results: ['movie-1', 'movie-2'] }, fromCache: false });
    assert.deepEqual(r2, r1);
    assert.deepEqual(r3, r1);
});

test('cleans up in-flight map after settlement so later calls fetch again', async () => {
    let fetchCount = 0;
    const quickFetch = async () => {
        fetchCount += 1;
        return { run: fetchCount };
    };

    const first = await getOrSetCache('detail:movie:10', quickFetch, 60);
    const second = await getOrSetCache('detail:movie:10', quickFetch, 60);

    assert.equal(fetchCount, 2);
    assert.deepEqual(first, { data: { run: 1 }, fromCache: false });
    assert.deepEqual(second, { data: { run: 2 }, fromCache: false });
});

test('still returns fresh data if redisClient.set throws during a miss', async () => {
    setRedisOpen(true);
    redisClient.set = async () => {
        throw new Error('Redis OOM');
    };

    const res = await getOrSetCache('latest:movie:1', async () => ({ ok: true }), 60);

    assert.deepEqual(res, { data: { ok: true }, fromCache: false });
});