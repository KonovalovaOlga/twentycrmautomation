const assert = require('node:assert/strict');
const { peopleApi, expectedGot } = require('../../lib/twentyApi');
const { qaPerson, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-010';

function identityFromPerson(person) {
  return {
    lastName: person.lastName,
    email: person.email,
  };
}

function identityFromRecord(record) {
  return {
    lastName: record?.name?.lastName || '',
    email: record?.emails?.primaryEmail || '',
  };
}

function formatIdentity({ lastName, email }) {
  return `${lastName} + ${email}`;
}

function sameIdentity(left, right) {
  return left.lastName === right.lastName && left.email === right.email;
}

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

    assert.equal(
      created.status,
      201,
      expectedGot(TC, 1, 'POST /rest/batch/people 201', created.status, created.json),
    );
    assert.equal(
      created.records.length,
      2,
      `${TC} step 2: expected two people in batch response, got ${created.records.length}`,
    );
    for (const record of created.records) {
      requireRecord(TC, 2, record, 'batch row missing id');
    }

    const fetched = await runStep(TC, 3, 'GET batch-created people', async () =>
      Promise.all([
        peopleApi.get(ids[0], { fields: 'id,name,emails' }),
        peopleApi.get(ids[1], { fields: 'id,name,emails' }),
      ]),
    );
    assert.equal(
      fetched[0].status,
      200,
      expectedGot(TC, 3, 'first GET 200', fetched[0].status, fetched[0].json),
    );
    assert.equal(
      fetched[1].status,
      200,
      expectedGot(TC, 3, 'second GET 200', fetched[1].status, fetched[1].json),
    );

    const actual = fetched.map((item) => identityFromRecord(item.record));
    const actualText = actual.map(formatIdentity).join('; ') || 'none';
    for (const expectedPerson of [first, second]) {
      const expected = identityFromPerson(expectedPerson);
      const found = actual.some((row) => sameIdentity(row, expected));
      assert.equal(
        found,
        true,
        `${TC} step 4: expected ${formatIdentity(expected)}, got ${actualText}`,
      );
    }
  });
});
