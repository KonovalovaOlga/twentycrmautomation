const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-001';

describe('API-001 Create person', function () {
  const person = qaPerson();
  const payload = personApiBody(person);
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
  });

  it('POST creates a person and GET returns the same data', async function () {
    const created = await runStep(TC, 1, 'POST /rest/people', async () => peopleApi.create(payload));
    assert.equal(created.status, 201, `${TC} step 1: expected POST /rest/people 201, got ${created.status}`);
    personId = requireRecord(TC, 1, created.record, 'created person id missing in POST body');

    const fetched = await runStep(TC, 2, 'GET /rest/people/{id}', async () =>
      peopleApi.get(personId, { fields: 'id,name,emails' }),
    );
    assert.equal(fetched.status, 200, `${TC} step 2: expected GET /rest/people/{id} 200, got ${fetched.status}`);
    assert.ok(fetched.record, `${TC} step 3: person record missing in GET body`);
    assert.equal(fetched.record.id, personId, `${TC} step 4: GET id does not match created id`);
    assert.equal(fetched.record.name.firstName, payload.name.firstName, `${TC} step 5: firstName mismatch`);
    assert.equal(fetched.record.name.lastName, payload.name.lastName, `${TC} step 6: lastName mismatch`);
    assert.equal(fetched.record.emails.primaryEmail, payload.emails.primaryEmail, `${TC} step 7: email mismatch`);
  });
});