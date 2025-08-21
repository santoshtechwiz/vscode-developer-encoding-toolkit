import { decodeJWT } from '../jwtUtils';
import * as assert from 'assert';

describe('decodeJWT', () => {
  it('should decode a valid JWT and check expiry', () => {
    // Example JWT with exp in the future
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
    const payload = Buffer.from(JSON.stringify({ sub: '123', exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64');
    const signature = 'signature';
    const token = `${header}.${payload}.${signature}`;
    const result = decodeJWT(token);
  assert.ok(result);
    assert.strictEqual(result?.expired, false);
    assert.strictEqual(result?.algorithm, 'HS256');
    assert.strictEqual(result?.algorithmSecure, false);
    assert.ok(result?.expiresIn.includes('m'));
  });

  it('should detect expired JWT', () => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
    const payload = Buffer.from(JSON.stringify({ sub: '123', exp: Math.floor(Date.now() / 1000) - 10 })).toString('base64');
    const signature = 'signature';
    const token = `${header}.${payload}.${signature}`;
    const result = decodeJWT(token);
  assert.ok(result);
    assert.strictEqual(result?.expired, true);
    assert.strictEqual(result?.expiresIn, 'Expired');
  });

  it('should return null for invalid JWT', () => {
    const token = 'invalid.token';
    const result = decodeJWT(token);
    assert.strictEqual(result, null);
  });
});
