'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const signupHtml = fs.readFileSync(
  path.join(__dirname, '../../frontend/signup.html'),
  'utf8'
);

function getEmailCodeInput() {
  const match = signupHtml.match(/<input[^>]*id="email-code"[^>]*>/i);
  assert.ok(match, 'signup page should include the email verification code input');
  return match[0];
}

function getAttribute(element, name) {
  const match = element.match(name + '="([^"]*)"');
  return match?.[1] ?? null;
}

test('email verification input accepts 6 to 10 digit OTPs, including 8 digit codes', () => {
  const input = getEmailCodeInput();
  assert.equal(getAttribute(input, 'type'), 'text');
  assert.equal(getAttribute(input, 'inputmode'), 'numeric');
  assert.equal(getAttribute(input, 'autocomplete'), 'one-time-code');
  assert.equal(getAttribute(input, 'minlength'), '6');
  assert.equal(getAttribute(input, 'maxlength'), '10');

  const digitPattern = getAttribute(input, 'pattern');
  assert.ok(digitPattern, 'email code input should constrain the code to digits');
  const accepts = new RegExp('^(?:' + digitPattern + ')$');
  assert.ok(accepts.test('123456'), 'should accept a six digit code');
  assert.ok(accepts.test('12345678'), 'should accept an eight digit code');
  assert.ok(accepts.test('1234567890'), 'should accept a ten digit code');
  assert.ok(!accepts.test('12345'), 'should reject fewer than six digits');
  assert.ok(!accepts.test('12345678901'), 'should reject more than ten digits');
});

const authJs = fs.readFileSync(
  path.join(__dirname, '../../frontend/auth.js'),
  'utf8'
);
const signupRoute = fs.readFileSync(
  path.join(__dirname, '../routes/auth.js'),
  'utf8'
);

test('signup privacy consent version stays consistent across the page, shared auth, and API', () => {
  const pageVersion = signupHtml.match(/const policyVersion = '([^']+)'/)?.[1];
  const sharedAuthVersion = authJs.match(/consent[.]policyVersion !== '([^']+)'/)?.[1];
  const apiVersion = signupRoute.match(/REQUIRED_PRIVACY_POLICY_VERSION = '([^']+)'/)?.[1];

  assert.ok(pageVersion, 'signup page should declare its current privacy policy version');
  assert.ok(sharedAuthVersion, 'shared signup auth should validate a privacy policy version');
  assert.ok(apiVersion, 'signup API should declare its current privacy policy version');
  assert.equal(sharedAuthVersion, pageVersion, 'shared auth must accept the version shown by the signup page');
  assert.equal(apiVersion, pageVersion, 'signup API and page must reference the same policy version');
});
