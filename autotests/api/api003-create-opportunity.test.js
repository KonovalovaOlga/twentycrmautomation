const assert = require('node:assert/strict');
const { opportunitiesApi } = require('../../lib/twentyApi');
const { qaOpportunity } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-003';

describe('API-003 Create opportunity', function () {
  const payload = {
    name: qaOpportunity().name,
    stage: 'NEW',
  };
  let opportunityId;

  after(async function () {
    await opportunitiesApi.remove(opportunityId);
  });

  it('POST creates an opportunity and GET returns the same data', async function () {
    const created = await runStep(TC, 1, 'POST /rest/opportunities', async () =>
      opportunitiesApi.create(payload),
    );
    assert.equal(
      created.status,
      201,
      `${TC} step 1: expected POST /rest/opportunities 201, got ${created.status}`,
    );
    opportunityId = requireRecord(TC, 1, created.record, 'created opportunity id missing in POST body');

    const fetched = await runStep(TC, 2, 'GET /rest/opportunities/{id}', async () =>
      opportunitiesApi.get(opportunityId, { fields: 'id,name,stage' }),
    );
    assert.equal(
      fetched.status,
      200,
      `${TC} step 2: expected GET /rest/opportunities/{id} 200, got ${fetched.status}`,
    );
    assert.ok(fetched.record, `${TC} step 3: opportunity record missing in GET body`);
    assert.equal(fetched.record.id, opportunityId, `${TC} step 4: GET id does not match created id`);
    assert.equal(fetched.record.name, payload.name, `${TC} step 5: name mismatch`);
    assert.equal(fetched.record.stage, payload.stage, `${TC} step 6: stage mismatch`);
  });
});