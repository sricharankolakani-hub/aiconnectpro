'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const Module = require('node:module');
const express = require('express');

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

function loadAccountRouter(supabase) {
  delete require.cache[routePath];
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (parent?.filename === routePath && request === '../services/supabaseClient') return supabase;
    if (parent?.filename === routePath && request === '../middleware/authMiddleware') {
      return (req, _res, next) => {
        req.user = supabase.testUser;
        next();
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    return require(routePath);
  } finally {
    Module._load = originalLoad;
  }
}

async function withAccountApi(supabase, run) {
  const app = express();
  app.use(express.json());
  app.use('/api/account', loadAccountRouter(supabase));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/account`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmation: 'DELETE' })
    });
    return await run(response, await response.json());
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test('account deletion rejects stale sign-in before querying or changing data', async () => {
  const supabase = createSupabaseMock({ user: { authTime: now - 601 } });
  await withAccountApi(supabase, (response, body) => {
    assert.equal(response.status, 401);
    assert.equal(body.error, 'recent_sign_in_required');
    assert.deepEqual(supabase.calls.from, []);
    assert.deepEqual(supabase.calls.storageRemove, []);
    assert.deepEqual(supabase.calls.deleteUser, []);
  });
});

test('account deletion rejects administrator accounts before querying or changing data', async () => {
  const supabase = createSupabaseMock({ user: { roles: ['member', 'admin'] } });
  await withAccountApi(supabase, (response, body) => {
    assert.equal(response.status, 409);
    assert.equal(body.error, 'admin_transfer_required');
    assert.deepEqual(supabase.calls.from, []);
    assert.deepEqual(supabase.calls.storageRemove, []);
    assert.deepEqual(supabase.calls.deleteUser, []);
  });
});

test('account deletion blocks reviewed organizations before removing personal data', async () => {
  const supabase = createSupabaseMock({ organizations: [{ id: 'org-1', verification_status: 'verified' }] });
  await withAccountApi(supabase, (response, body) => {
    assert.equal(response.status, 409);
    assert.equal(body.error, 'organization_transfer_required');
    assert.deepEqual(supabase.calls.from, ['organizations']);
    assert.deepEqual(supabase.calls.getUserById, []);
    assert.deepEqual(supabase.calls.storageRemove, []);
    assert.deepEqual(supabase.calls.deleteUser, []);
  });
});
