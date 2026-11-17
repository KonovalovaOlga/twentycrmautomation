const assert = require('node:assert/strict');
const { apiRequest, recordsFromBody } = require('../../lib/twentyApi');

describe('API-004 Request without API key', function () {
  it('GET /rest/people without Authorization is rejected', async function () {
    const response = await apiRequest({
      method: 'GET',
      path: '/rest/people',
      auth: false,
    });

    // Local Twenty returns 403 when the header is missing (garbage key is 401).
    assert.equal(response.status, 403, `Expected 403 without a key, got ${response.status}`);
    assert.equal(recordsFromBody(response.json, 'people').length, 0);
  });
});
