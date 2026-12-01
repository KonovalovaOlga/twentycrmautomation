const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-012';

describe('API-012 DELETE then GET', function () {
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
  });

  it('GET by id after DELETE does not return the person', async function () {
    const created = await runStep(TC, 1, 'POST /rest/people', async () =>
      peopleApi.create(personApiBody(qaPerson({ label: 'Del' }))),
    );
    assert.equal(created.status, 201, `${TC} step 1: expected POST 201, got ${created.status}`);
    personId = requireRecord(TC, 1, created.record);

    const deleted = await runStep(TC, 2, 'DELETE /rest/people/{id}', async () => peopleApi.remove(personId));
    assert.equal(deleted.status, 200, `${TC} step 2: expected DELETE 200, got ${deleted.status}`);

    const fetched = await runStep(TC, 3, 'GET deleted person', async () => peopleApi.get(personId));
    assert.equal(fetched.status, 404, `${TC} step 3: expected GET after DELETE 404, got ${fetched.status}`);
    assert.equal(fetched.record, null, `${TC} step 4: expected null record after DELETE`);
    personId = null;
  });
});