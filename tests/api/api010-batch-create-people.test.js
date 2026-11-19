const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');

describe('API-010 Batch create two people', function () {
  const first = qaPerson({ label: 'BatchA' });
  const second = qaPerson({ label: 'BatchB' });
  const payloads = [personApiBody(first), personApiBody(second)];
  const ids = [];

  after(async function () {
    for (const id of ids) {
      await peopleApi.remove(id);
    }
  });

  it('one batch request creates both people', async function () {
    const created = await peopleApi.batchCreate(payloads);
    for (const record of created.records) {
      if (record && record.id) {
        ids.push(record.id);
      }
    }

    assert.equal(created.status, 201, `Expected POST /rest/batch/people 201, got ${created.status}`);
    assert.equal(created.records.length, 2, 'Expected two people in the batch response');
    for (const record of created.records) {
      assert.ok(record.id, 'Expected each batch row to have an id');
    }

    const fetched = [
      await peopleApi.get(ids[0], { fields: 'id,name' }),
      await peopleApi.get(ids[1], { fields: 'id,name' }),
    ];
    assert.equal(fetched[0].status, 200);
    assert.equal(fetched[1].status, 200);

    const lastNames = fetched.map((item) => item.record.name.lastName).sort();
    assert.deepEqual(lastNames, [first.lastName, second.lastName].sort());
  });
});
