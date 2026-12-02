const assert = require('node:assert/strict');
const { peopleApi } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-010';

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
    const created = await runStep(TC, 1, 'POST /rest/batch/people', async () =>
      peopleApi.batchCreate(payloads),
    );
    for (const record of created.records) {
      if (record && record.id) {
        ids.push(record.id);
      }
    }

    assert.equal(created.status, 201, `${TC} step 1: expected POST /rest/batch/people 201, got ${created.status}`);
    assert.equal(created.records.length, 2, `${TC} step 2: expected two people in batch response`);
    for (const [index, record] of created.records.entries()) {
      requireRecord(TC, 3 + index, record, 'batch row missing id');
    }

    const fetched = await runStep(TC, 5, 'GET batch-created people', async () =>
      Promise.all([
        peopleApi.get(ids[0], { fields: 'id,name' }),
        peopleApi.get(ids[1], { fields: 'id,name' }),
      ]),
    );
    assert.equal(fetched[0].status, 200, `${TC} step 5: expected first GET 200`);
    assert.equal(fetched[1].status, 200, `${TC} step 6: expected second GET 200`);

    const lastNames = fetched.map((item) => item.record.name.lastName).sort();
    assert.deepEqual(lastNames, [first.lastName, second.lastName].sort(), `${TC} step 7: lastName mismatch in batch GET`);
  });
});