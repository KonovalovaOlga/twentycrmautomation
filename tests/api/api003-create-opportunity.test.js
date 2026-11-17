const assert = require('node:assert/strict');
const { opportunitiesApi } = require('../../lib/twentyApi');
const { qaOpportunity } = require('../../lib/testData');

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
    const created = await opportunitiesApi.create(payload);
    assert.equal(
      created.status,
      201,
      `Expected POST /rest/opportunities 201, got ${created.status}`,
    );
    assert.ok(
      created.record && created.record.id,
      'Expected created opportunity id in the POST body',
    );
    opportunityId = created.record.id;

    const fetched = await opportunitiesApi.get(opportunityId, { fields: 'id,name,stage' });
    assert.equal(
      fetched.status,
      200,
      `Expected GET /rest/opportunities/{id} 200, got ${fetched.status}`,
    );
    assert.ok(fetched.record, 'Expected an opportunity record in the GET body');
    assert.equal(fetched.record.id, opportunityId);
    assert.equal(fetched.record.name, payload.name);
    assert.equal(fetched.record.stage, payload.stage);
  });
});
