const assert = require('node:assert/strict');
const { apiRequest, recordsFromBody } = require('../../lib/twentyApi');
const { runStep } = require('../../lib/stepFail');

const TC = 'API-005';

describe('API-005 Request with a garbage API key', function () {
  it('GET /rest/people with a fake Bearer token is rejected', async function () {
    const response = await runStep(TC, 1, 'GET /rest/people with garbage key', async () =>
      apiRequest({
        method: 'GET',
        path: '/rest/people',
        apiKey: 'not-a-real-key',
      }),
    );

    assert.equal(response.status, 401, `${TC} step 1: expected 401 with a garbage key, got ${response.status}`);
    assert.equal(
      recordsFromBody(response.json, 'people').length,
      0,
      `${TC} step 2: expected empty people list in response body`,
    );
  });
});