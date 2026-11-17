const assert = require('node:assert/strict');
const { apiRequest, recordsFromBody } = require('../../lib/twentyApi');

describe('API-005 Request with a garbage API key', function () {
  it('GET /rest/people with a fake Bearer token is rejected', async function () {
    const response = await apiRequest({
      method: 'GET',
      path: '/rest/people',
      apiKey: 'not-a-real-key',
    });

    assert.equal(response.status, 401, `Expected 401 with a garbage key, got ${response.status}`);
    assert.equal(recordsFromBody(response.json, 'people').length, 0);
  });
});
