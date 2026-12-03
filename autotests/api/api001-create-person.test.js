const assert = require('node:assert/strict');
const { peopleApi, expectedGot } = require('../../lib/twentyApi');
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
    assert.equal(
      created.status,
      201,
      expectedGot(TC, 1, 'POST /rest/people 201', created.status, created.json),
    );
    personId = requireRecord(TC, 2, created.record, 'created person id missing in POST body');

    const fetched = await runStep(TC, 3, 'GET /rest/people/{id}', async () =>
      peopleApi.get(personId, { fields: 'id,name,emails' }),
    );
    assert.equal(
      fetched.status,
      200,
      expectedGot(TC, 3, 'GET /rest/people/{id} 200', fetched.status, fetched.json),
    );
    assert.ok(fetched.record, `${TC} step 3: person record missing in GET body`);
    assert.equal(
      fetched.record.id,
      personId,
      `${TC} step 4: expected id ${personId}, got ${fetched.record.id}`,
    );
    assert.equal(
      fetched.record.name?.firstName,
      payload.name.firstName,
      `${TC} step 4: expected firstName ${payload.name.firstName}, got ${fetched.record.name?.firstName}`,
    );
    assert.equal(
      fetched.record.name?.lastName,
      payload.name.lastName,
      `${TC} step 4: expected lastName ${payload.name.lastName}, got ${fetched.record.name?.lastName}`,
    );
    assert.equal(
      fetched.record.emails?.primaryEmail,
      payload.emails.primaryEmail,
      `${TC} step 4: expected primaryEmail ${payload.emails.primaryEmail}, got ${fetched.record.emails?.primaryEmail}`,
    );
  });
});
