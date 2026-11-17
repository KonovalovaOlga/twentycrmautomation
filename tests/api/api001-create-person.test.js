const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');

describe('API-001 Create person', function () {
  const person = qaPerson();
  const payload = personApiBody(person);
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
  });

  it('POST creates a person and GET returns the same data', async function () {
    const created = await peopleApi.create(payload);
    assert.equal(created.status, 201, `Expected POST /rest/people 201, got ${created.status}`);
    assert.ok(created.record && created.record.id, 'Expected created person id in the POST body');
    personId = created.record.id;

    const fetched = await peopleApi.get(personId, { fields: 'id,name,emails' });
    assert.equal(fetched.status, 200, `Expected GET /rest/people/{id} 200, got ${fetched.status}`);
    assert.ok(fetched.record, 'Expected a person record in the GET body');
    assert.equal(fetched.record.id, personId);
    assert.equal(fetched.record.name.firstName, payload.name.firstName);
    assert.equal(fetched.record.name.lastName, payload.name.lastName);
    assert.equal(fetched.record.emails.primaryEmail, payload.emails.primaryEmail);
  });
});
