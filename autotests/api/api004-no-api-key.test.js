const assert = require('node:assert/strict');
const { apiRequest, recordsFromBody } = require('../../lib/twentyApi');
const { runStep } = require('../../lib/stepFail');

const TC = 'API-004';

describe('API-004 Request without API key', function () {
  it('GET /rest/people without Authorization is rejected', async function () {
    const response = await runStep(TC, 1, 'GET /rest/people without Authorization', async () =>
      apiRequest({
        method: 'GET',
        path: '/rest/people',
        auth: false,
      }),
    );

    // Local Twenty returns 403 when the header is missing (garbage key is 401).
    assert.equal(response.status, 403, `${TC} step 1: expected 403 without a key, got ${response.status}`);
    assert.equal(
      recordsFromBody(response.json, 'people').length,
      0,
      `${TC} step 2: expected empty people list in response body`,
    );
  });
});