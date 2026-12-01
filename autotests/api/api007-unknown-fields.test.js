const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { runStep } = require('../../lib/stepFail');

const TC = 'API-007';

describe('API-007 Unknown fields name', function () {
  it('GET people with an unknown fields name returns 400', async function () {
    const response = await runStep(TC, 1, 'GET people with unknown fields', async () =>
      peopleApi.list({ fields: 'id,thisFieldDoesNotExist' }),
    );

    assert.equal(response.status, 400, `${TC} step 1: expected 400, got ${response.status}`);
  });
});