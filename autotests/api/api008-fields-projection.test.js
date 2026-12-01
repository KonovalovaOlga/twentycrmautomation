const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord, stepFail } = require('../../lib/stepFail');

const TC = 'API-008';

describe('API-008 fields returns only requested data', function () {
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
  });

  it('GET people?fields=id,name does not include emails', async function () {
    const created = await runStep(TC, 1, 'POST /rest/people', async () =>
      peopleApi.create(personApiBody(qaPerson({ label: 'Fields' }))),
    );
    assert.equal(created.status, 201, `${TC} step 1: expected POST 201, got ${created.status}`);
    personId = requireRecord(TC, 1, created.record);

    const listed = await runStep(TC, 2, 'GET /rest/people with fields filter', async () =>
      peopleApi.list({
        fields: 'id,name',
        filter: `id[eq]:"${personId}"`,
      }),
    );
    assert.equal(listed.status, 200, `${TC} step 2: expected 200, got ${listed.status}`);

    const row = listed.records.find((record) => record.id === personId);
    if (!row) {
      stepFail(TC, 3, 'created person missing in filtered list');
    }
    assert.deepEqual(Object.keys(row).sort(), ['id', 'name'], `${TC} step 4: unexpected field projection keys`);
    assert.equal(row.emails, undefined, `${TC} step 5: emails field should not be present`);
  });
});