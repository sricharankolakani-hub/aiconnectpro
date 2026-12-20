'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const Module = require('node:module');

const routePath = require.resolve('../routes/admin');

function makeSupabase({ request, rpcResult = { data: request, error: null }, updateResult } = {}) {
  const calls = { rpc: [], from: [], upsert: [], update: [] };
  let hasUpdate = false;
  const supabase = {
    calls,
    from(table) {
      calls.from.push(table);
      return {
        select() { return this; },
        eq() { return this; },
        update(values) { calls.update.push({ table, values }); hasUpdate = true; return this; },
        maybeSingle: async () => hasUpdate
          ? (updateResult || { data: { ...request, status: 'rejected' }, error: null })
          : ({ data: request, error: null }),
        upsert: async (...args) => {
          calls.upsert.push({ table, args });
          return { error: null };
        }
      };
    },
    rpc: async (...args) => {
      calls.rpc.push(args);
      return rpcResult;
    }
  };
  return supabase;
}

function loadReviewHandler(supabase) {
  delete require.cache[routePath];
  const routes = {};
  const router = {
    use() { return this; },
    get() { return this; },
    patch(path, ...handlers) {
      routes[`PATCH ${path}`] = handlers;
      return this;
    }
  };
  const expressStub = { Router: () => router };
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (parent?.filename === routePath && request === 'express') return expressStub;
    if (parent?.filename === routePath && request === '../services/supabaseClient') return supabase;
    if (parent?.filename === routePath && request === '../middleware/authMiddleware') return (_req, _res, next) => next();
    if (parent?.filename === routePath && request === '../middleware/adminMiddleware') return (_req, _res, next) => next();
    if (parent?.filename === routePath && request === '../services/companyReviewNotifications') {
      return { buildCompanyReviewNotification: () => ({ user_id: 'requester-1', company_access_request_id: 'request-1' }) };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    require(routePath);
  } finally {
    Module._load = originalLoad;
  }
  const handlers = routes['PATCH /company-access-requests/:id'];
  assert.ok(handlers?.length, 'company access review route should be registered');
  return handlers.at(-1);
}

async function review(supabase, { reviewerId = 'admin-1', requestId = 'request-1', decision = 'approved' } = {}) {
  const handler = loadReviewHandler(supabase);
  const req = { params: { id: requestId }, body: { decision }, user: { id: reviewerId } };
  const res = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  await handler(req, res);
  return { status: res.statusCode, body: res.body };
}

const pendingOrganizationRequest = {
  id: 'request-1',
  requester_id: 'requester-1',
  organization_id: 'organization-1',
  company_name: 'Example Works',
  status: 'pending'
};

test('organization review commits through the single atomic database function', async () => {
  const reviewed = { ...pendingOrganizationRequest, status: 'approved', reviewed_by: 'admin-1' };
  const supabase = makeSupabase({ request: pendingOrganizationRequest, rpcResult: { data: reviewed, error: null } });

  const result = await review(supabase);

  assert.equal(result.status, 200);
  assert.equal(result.body.request.status, 'approved');
  assert.deepEqual(supabase.calls.rpc, [[
    'review_company_access_request',
    { p_request_id: 'request-1', p_decision: 'approved', p_reviewer_id: 'admin-1' }
  ]]);
  assert.deepEqual(supabase.calls.from, ['company_access_requests', 'notifications']);
  assert.equal(supabase.calls.upsert.length, 1);
});

test('a stale competing review returns conflict without notifying the requester', async () => {
  const supabase = makeSupabase({
    request: pendingOrganizationRequest,
    rpcResult: { data: null, error: { message: 'request_already_reviewed' } }
  });

  const result = await review(supabase, { decision: 'rejected' });

  assert.equal(result.status, 409);
  assert.equal(result.body.error, 'request_already_reviewed');
  assert.equal(supabase.calls.rpc.length, 1);
  assert.deepEqual(supabase.calls.from, ['company_access_requests']);
  assert.deepEqual(supabase.calls.upsert, []);
});

test('an administrator cannot review their own organization request', async () => {
  const ownRequest = { ...pendingOrganizationRequest, requester_id: 'admin-1' };
  const supabase = makeSupabase({ request: ownRequest });

  const result = await review(supabase);

  assert.equal(result.status, 403);
  assert.equal(result.body.error, 'cannot_review_own_request');
  assert.deepEqual(supabase.calls.rpc, []);
  assert.deepEqual(supabase.calls.upsert, []);
});


test('legacy request approval requires the organization verification flow', async () => {
  const legacyRequest = { ...pendingOrganizationRequest, organization_id: null };
  const supabase = makeSupabase({ request: legacyRequest });

  const result = await review(supabase);

  assert.equal(result.status, 409);
  assert.equal(result.body.error, 'organization_review_required');
  assert.deepEqual(supabase.calls.rpc, []);
  assert.deepEqual(supabase.calls.update, []);
  assert.deepEqual(supabase.calls.upsert, []);
});

test('legacy request rejection can close the request without granting employer access', async () => {
  const legacyRequest = { ...pendingOrganizationRequest, organization_id: null };
  const supabase = makeSupabase({ request: legacyRequest });

  const result = await review(supabase, { decision: 'rejected' });

  assert.equal(result.status, 200);
  assert.equal(result.body.request.status, 'rejected');
  assert.equal(supabase.calls.rpc.length, 0);
  assert.deepEqual(supabase.calls.update, [{
    table: 'company_access_requests',
    values: {
      status: 'rejected',
      reviewed_at: supabase.calls.update[0]?.values.reviewed_at,
      reviewed_by: 'admin-1'
    }
  }]);
  assert.equal(supabase.calls.upsert.length, 1);
});
