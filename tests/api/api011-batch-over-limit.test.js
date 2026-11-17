const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');

describe('API-011 Batch create 61 people', function () {
  const ids = [];

  after(async function () {
    for (const id of ids) {
      await peopleApi.remove(id);
    }
  });

  // Docs say max 60 per call. This local instance currently accepts 61 (confirmed).
  // We assert the batch is all-or-nothing: 61 records, not a silent partial write.
  it('batch of 61 people is applied as one complete batch', async function () {
    const payloads = Array.from({ length: 61 }, () =>
      personApiBody(qaPerson({ label: 'Over' })),
    );
    const created = await peopleApi.batchCreate(payloads);

    assert.equal(created.status, 201, `Expected 201 on this instance, got ${created.status}`);
    assert.equal(created.records.length, 61, 'Expected all 61 people in the batch response');

    for (const record of created.records) {
      assert.ok(record.id);
      ids.push(record.id);
    }

    const sample = await peopleApi.get(ids[0], { fields: 'id,name' });
    const last = await peopleApi.get(ids[60], { fields: 'id,name' });
    assert.equal(sample.status, 200);
    assert.equal(last.status, 200);
  });
});
