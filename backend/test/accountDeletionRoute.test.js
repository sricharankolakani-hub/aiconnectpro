'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const Module = require('node:module');

const routePath = require.resolve('../routes/account');
const now = Math.floor(Date.now() / 1000);

function createSupabaseMock({ user = {}, organizations = [] } = {}) {
  const calls = { from: [], storageRemove: [], deleteUser: [], getUserById: [] };
  const supabase = {
    testUser: {
      id: 'member-1',
      authTime: now - 30,
      roles: [],
      ...user
    },
    calls,
    from(table) {
      calls.from.push(table);
      return {
        select() { return this; },
        eq() { return this; },
        range: async () => ({ data: organizations, error: null })
      };
    },
    storage: {
      from(bucket) {
        return {
          list: async () => ({ data: [], error: null }),
          remove: async paths => {
            calls.storageRemove.push({ bucket, paths });
            return { error: null };
          }
        };
      }
    },
    auth: {
      admin: {
        getUserById: async userId => {
          calls.getUserById.push(userId);
          return { data: { user: { id: userId, user_metadata: {} } }, error: null };
        },
        deleteUser: async userId => {
          calls.deleteUser.push(userId);
          return { error: null };
        }
      }
    }
  };
  return supabase;
}

function loadDeleteHandler(supabase) {
  delete require.cache[routePath];
  const routes = {};
  const router = {
    get(path, ...handlers) {
      routes[`GET ${path}`] = handlers;
      return this;
    },
    delete(path, ...handlers) {
      routes[`DELETE ${path}`] = handlers;
      return this;
    }
  };
  const expressStub = { Router: () => router };
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (parent?.filename === routePath && request === 'express') return expressStub;
    if (parent?.filename === routePath && request === '../services/supabaseClient') return supabase;
    if (parent?.filename === routePath && request === '../middleware/authMiddleware') {
      return (_req, _res, next) => next();
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    require(routePath);
  } finally {
    Module._load = originalLoad;
  }
  const handlers = routes['DELETE /'];
  assert.ok(handlers?.length, 'account DELETE route should be registered');
  return handlers.at(-1);
}

async function deleteAccount(supabase) {
  const handler = loadDeleteHandler(supabase);
  const req = { user: supabase.testUser, body: { confirmation: 'DELETE' } };
  const res = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  await handler(req, res);
  return { status: res.statusCode, body: res.body };
}

test('account deletion rejects stale sign-in before querying or changing data', async () => {
  const supabase = createSupabaseMock({ user: { authTime: now - 601 } });
  const result = await deleteAccount(supabase);
  assert.equal(result.status, 401);
  assert.equal(result.body.error, 'recent_sign_in_required');
  assert.deepEqual(supabase.calls.from, []);
  assert.deepEqual(supabase.calls.storageRemove, []);
  assert.deepEqual(supabase.calls.deleteUser, []);
});

test('account deletion rejects administrator accounts before querying or changing data', async () => {
  const supabase = createSupabaseMock({ user: { roles: ['member', 'admin'] } });
  const result = await deleteAccount(supabase);
  assert.equal(result.status, 409);
  assert.equal(result.body.error, 'admin_transfer_required');
  assert.deepEqual(supabase.calls.from, []);
  assert.deepEqual(supabase.calls.storageRemove, []);
  assert.deepEqual(supabase.calls.deleteUser, []);
});

test('account deletion blocks reviewed organizations before removing personal data', async () => {
  const supabase = createSupabaseMock({ organizations: [{ id: 'org-1', verification_status: 'verified' }] });
  const result = await deleteAccount(supabase);
  assert.equal(result.status, 409);
  assert.equal(result.body.error, 'organization_transfer_required');
  assert.deepEqual(supabase.calls.from, ['organizations']);
  assert.deepEqual(supabase.calls.getUserById, []);
  assert.deepEqual(supabase.calls.storageRemove, []);
  assert.deepEqual(supabase.calls.deleteUser, []);
});
