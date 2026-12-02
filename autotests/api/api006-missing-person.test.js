const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { peopleApi } = require('../../lib/twentyApi');
const { runStep } = require('../../lib/stepFail');

const TC = 'API-006';

describe('API-006 GET missing person', function () {
  it('GET by a person id that does not exist returns 404', async function () {
    const response = await runStep(TC, 1, 'GET nonexistent person', async () => peopleApi.get(randomUUID()));

    assert.equal(response.status, 404, `${TC} step 1: expected 404, got ${response.status}`);
    assert.equal(response.record, null, `${TC} step 2: expected null record for missing person`);
  });
});