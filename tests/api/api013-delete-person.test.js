const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');

describe('API-013 DELETE then GET', function () {
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
  });

  it('GET by id after DELETE does not return the person', async function () {
    const created = await peopleApi.create(personApiBody(qaPerson({ label: 'Del' })));
    assert.equal(created.status, 201);
    personId = created.record.id;

    const deleted = await peopleApi.remove(personId);
    assert.equal(deleted.status, 200, `Expected DELETE 200, got ${deleted.status}`);

    const fetched = await peopleApi.get(personId);
    assert.equal(fetched.status, 404, `Expected GET after DELETE 404, got ${fetched.status}`);
    assert.equal(fetched.record, null);
    personId = null;
  });
});
