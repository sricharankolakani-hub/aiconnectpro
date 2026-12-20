const assert = require('node:assert/strict');
const { test } = require('node:test');

// The renderer creates a Supabase client at import time but performs no network
// calls while producing the local PDF. Keep these placeholders test-only.
process.env.SUPABASE_URL ||= 'https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'local-pdf-test-key';

const { htmlToPdfBuffer } = require('../services/resumePdfService');

test('resume PDF renderer returns a valid PDF buffer', { timeout: 30000 }, async () => {
  const pdf = await htmlToPdfBuffer(
    '<!doctype html><html><body><h1>AIConnectPro resume smoke</h1><p>PDF rendering works.</p></body></html>'
  );

  assert.ok(Buffer.isBuffer(pdf));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.length > 1000, 'rendered PDF should contain document content');
});
