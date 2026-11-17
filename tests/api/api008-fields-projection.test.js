const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');

describe('API-008 fields returns only requested data', function () {
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
  });

  it('GET people?fields=id,name does not include emails', async function () {
    const created = await peopleApi.create(personApiBody(qaPerson({ label: 'Fields' })));
    assert.equal(created.status, 201);
    personId = created.record.id;

    const listed = await peopleApi.list({
      fields: 'id,name',
      filter: `id[eq]:"${personId}"`,
    });
    assert.equal(listed.status, 200, `Expected 200, got ${listed.status}`);

    const row = listed.records.find((record) => record.id === personId);
    assert.ok(row, 'Expected the created person in the filtered list');
    assert.deepEqual(Object.keys(row).sort(), ['id', 'name']);
    assert.equal(row.emails, undefined);
  });
});
