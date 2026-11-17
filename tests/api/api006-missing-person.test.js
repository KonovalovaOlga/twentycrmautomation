const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { peopleApi } = require('../../lib/twentyApi');

describe('API-006 GET missing person', function () {
  it('GET by a person id that does not exist returns 404', async function () {
    const response = await peopleApi.get(randomUUID());

    assert.equal(response.status, 404, `Expected 404, got ${response.status}`);
    assert.equal(response.record, null);
  });
});
