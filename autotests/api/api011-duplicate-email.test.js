const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-011';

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
    const created = await runStep(TC, 1, 'POST first person', async () =>
      peopleApi.create(personApiBody(first)),
    );
    assert.equal(created.status, 201, `${TC} step 1: expected first POST 201, got ${created.status}`);
    firstId = requireRecord(TC, 1, created.record);

    const duplicate = await runStep(TC, 2, 'POST duplicate email person', async () =>
      peopleApi.create(personApiBody(second)),
    );
    secondId = duplicate.record && duplicate.record.id;
    assert.equal(duplicate.status, 400, `${TC} step 2: expected 400 for duplicate email, got ${duplicate.status}`);
    assert.equal(duplicate.record, null, `${TC} step 3: expected no person id on 400 body`);

    const listed = await runStep(TC, 3, 'GET people filtered by email', async () =>
      peopleApi.list({
        fields: 'id,emails',
        filter: `emails.primaryEmail[eq]:"${first.email}"`,
      }),
    );
    assert.equal(listed.status, 200, `${TC} step 4: expected list GET 200`);
    assert.equal(listed.records.length, 1, `${TC} step 5: expected only one person with that email`);
    assert.equal(listed.records[0].id, firstId, `${TC} step 6: listed person id does not match firstId`);
  });
});