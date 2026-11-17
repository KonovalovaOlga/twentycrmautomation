const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');

describe('API-007 Unknown fields name', function () {
  it('GET people with an unknown fields name returns 400', async function () {
    const response = await peopleApi.list({ fields: 'id,thisFieldDoesNotExist' });

    assert.equal(response.status, 400, `Expected 400, got ${response.status}`);
  });
});
