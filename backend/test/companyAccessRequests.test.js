'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const Module = require('node:module');

const routePath = require.resolve('../routes/companyAccessRequests');

function createSupabaseMock(options = {}) {
  const calls = { tables: [], inserts: [], deletes: [] };
  const organization = { id: 'org-test', name: 'Example Organization', verification_status: 'manual_review' };
  const request = {
    id: 'request-test',
    organization_id: organization.id,
    company_name: 'Example Organization',
    website: null,
    message: null,
    status: 'pending',
    created_at: '2026-12-19T00:00:00.000Z'
  };
  const supabase = {
    calls,
    from(table) {
      calls.tables.push(table);
      const builder = {
        payload: null,
        select() { return this; },
        eq() { return this; },
        order() { return this; },
        limit() { return this; },
        maybeSingle: async () => ({
          data: options.existingRequest || null,
          error: options.lookupError || null
        }),
        insert(payload) {
          this.payload = payload;
          calls.inserts.push({ table, payload });
          return this;
        },
        single: async () => {
          if (table === 'organizations') {
            return {
              data: options.organizationError ? null : { ...organization, ...this.payload },
              error: options.organizationError || null
            };
          }
          return {
            data: options.requestError ? null : { ...request, ...this.payload },
            error: options.requestError || null
          };
        },
        delete() { calls.deletes.push({ table }); return this; },
        then(resolve, reject) {
          const error = table === 'organization_memberships' ? options.membershipError || null : null;
          return Promise.resolve({ error }).then(resolve, reject);
        }
      };
      return builder;
    }
  };
  return supabase;
}

function loadPostHandler(supabase) {
  delete require.cache[routePath];
  const routes = {};
  const router = {
    post(path, ...handlers) { routes['POST ' + path] = handlers; return this; },
    get(path, ...handlers) { routes['GET ' + path] = handlers; return this; }
  };
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (parent?.filename === routePath && request === 'express') return { Router: () => router };
    if (parent?.filename === routePath && request === '../services/supabaseClient') return supabase;
    if (parent?.filename === routePath && request === '../middleware/authMiddleware') return (_req, _res, next) => next();
    return originalLoad.call(this, request, parent, isMain);
  };
  try { require(routePath); } finally { Module._load = originalLoad; }
  const handlers = routes['POST /'];
  assert.ok(handlers?.length, 'company request POST route should be registered');
  return handlers.at(-1);
}

async function submitRequest(supabase, body) {
  const handler = loadPostHandler(supabase);
  const req = { user: { id: 'member-test' }, body };
  const res = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
  await handler(req, res);
  return { status: res.statusCode, body: res.body };
}

const validBody = {
  company_name: 'Example Organization',
  operating_location: 'Hyderabad, Telangana, India'
};

test('company request creates pending organization and owner membership without implying verification', async () => {
  const supabase = createSupabaseMock();
  const result = await submitRequest(supabase, validBody);

  assert.equal(result.status, 201);
  assert.equal(result.body.organization.verification_status, 'manual_review');
  assert.equal(result.body.request.status, 'pending');
  assert.deepEqual(supabase.calls.inserts.map(item => item.table), [
    'organizations',
    'organization_memberships',
    'company_access_requests'
  ]);
  assert.equal(supabase.calls.inserts[0].payload.created_by, 'member-test');
  assert.equal(supabase.calls.inserts[1].payload.role, 'owner');
  assert.equal(supabase.calls.inserts[1].payload.status, 'pending');
});

test('valid GSTIN stays in manual review while no verification adapter is available', async () => {
  const supabase = createSupabaseMock();
  const result = await submitRequest(supabase, {
    ...validBody,
    gstin: '22AAAAA0000A1Z5',
    registered_address: 'Registered office'
  });

  assert.equal(result.status, 201);
  assert.equal(result.body.organization.verification_status, 'manual_review');
  assert.equal(supabase.calls.inserts[0].payload.gstin, '22AAAAA0000A1Z5');
  assert.equal(supabase.calls.inserts[1].payload.status, 'pending');
});

test('invalid organization inputs are rejected before database writes', async () => {
  for (const body of [
    { ...validBody, company_name: 'A' },
    { company_name: 'Example Organization' },
    { ...validBody, gstin: 'invalid' },
    { ...validBody, website: 'javascript:alert(1)' }
  ]) {
    const supabase = createSupabaseMock();
    const result = await submitRequest(supabase, body);
    assert.equal(result.status, 400);
    assert.deepEqual(supabase.calls.inserts, []);
  }
});

test('a requester with an existing pending request cannot create a duplicate', async () => {
  const supabase = createSupabaseMock({ existingRequest: { id: 'pending-1' } });
  const result = await submitRequest(supabase, validBody);
  assert.equal(result.status, 409);
  assert.equal(result.body.error, 'request_already_pending');
  assert.deepEqual(supabase.calls.inserts, []);
});

test('failed request creation removes pending membership and organization records', async () => {
  const supabase = createSupabaseMock({ requestError: { code: '23505' } });
  const originalError = console.error;
  console.error = () => {};
  try {
    const result = await submitRequest(supabase, validBody);
    assert.equal(result.status, 409);
    assert.equal(result.body.error, 'request_already_pending');
    assert.deepEqual(supabase.calls.deletes, [
      { table: 'organization_memberships' },
      { table: 'organizations' }
    ]);
  } finally {
    console.error = originalError;
  }
});
