const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');

describe('API-011 Duplicate email', function () {
  const first = qaPerson({ label: 'Dup' });
  const second = qaPerson({ label: 'Dup Other', email: first.email });
  let firstId;
  let secondId;

  after(async function () {
    await peopleApi.remove(firstId);
    await peopleApi.remove(secondId);
  });

  it('second person with the same email is rejected', async function () {
    const created = await peopleApi.create(personApiBody(first));
    assert.equal(created.status, 201);
    firstId = created.record.id;

    const duplicate = await peopleApi.create(personApiBody(second));
    secondId = duplicate.record && duplicate.record.id;
    assert.equal(duplicate.status, 400, `Expected 400 for duplicate email, got ${duplicate.status}`);
    assert.equal(duplicate.record, null, 'Expected no person id on the 400 body');

    const listed = await peopleApi.list({
      fields: 'id,emails',
      filter: `emails.primaryEmail[eq]:"${first.email}"`,
    });
    assert.equal(listed.status, 200);
    assert.equal(listed.records.length, 1, 'Expected only one person with that email');
    assert.equal(listed.records[0].id, firstId);
  });
});
