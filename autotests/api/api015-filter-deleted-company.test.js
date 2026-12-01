const assert = require('node:assert/strict');
const { peopleApi, companiesApi } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord, stepFail } = require('../../lib/stepFail');

const TC = 'API-015';

describe('API-015 Filter by deleted company', function () {
  const companyName = qaCompany({ label: 'FiltDel' }).name;
  let companyId;
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('people list filtered by a deleted companyId is empty', async function () {
    const company = await runStep(TC, 1, 'POST /rest/companies', async () =>
      companiesApi.create({ name: companyName }),
    );
    assert.equal(company.status, 201, `${TC} step 1: expected company POST 201, got ${company.status}`);
    companyId = requireRecord(TC, 1, company.record);

    const person = await runStep(TC, 2, 'POST /rest/people with companyId', async () =>
      peopleApi.create(personApiBody(qaPerson({ label: 'FiltDel' }), { companyId })),
    );
    assert.equal(person.status, 201, `${TC} step 2: expected person POST 201, got ${person.status}`);
    personId = requireRecord(TC, 2, person.record);

    const before = await runStep(TC, 3, 'GET people filtered by companyId', async () =>
      peopleApi.list({
        fields: 'id,name',
        filter: `companyId[eq]:"${companyId}"`,
      }),
    );
    assert.equal(before.status, 200, `${TC} step 3: expected filtered list GET 200`);
    if (!before.records.some((record) => record.id === personId)) {
      stepFail(TC, 4, 'created person missing in filtered list before company DELETE');
    }

    const deleted = await runStep(TC, 4, 'DELETE /rest/companies/{id}', async () => companiesApi.remove(companyId));
    assert.equal(deleted.status, 200, `${TC} step 4: expected DELETE 200, got ${deleted.status}`);
    const deletedCompanyId = companyId;
    companyId = null;

    const afterDelete = await runStep(TC, 5, 'GET people filtered by deleted companyId', async () =>
      peopleApi.list({
        fields: 'id,name',
        filter: `companyId[eq]:"${deletedCompanyId}"`,
      }),
    );
    assert.equal(
      afterDelete.status,
      200,
      `${TC} step 5: expected filter after company DELETE 200, got ${afterDelete.status}`,
    );
    assert.equal(afterDelete.records.length, 0, `${TC} step 6: expected empty people list for deleted company`);

    const personAfter = await runStep(TC, 6, 'GET person after company DELETE', async () =>
      peopleApi.get(personId, {
        depth: 0,
        fields: 'id,name,company',
      }),
    );
    assert.equal(personAfter.status, 200, `${TC} step 7: expected person GET 200, got ${personAfter.status}`);
    assert.equal(personAfter.record.id, personId, `${TC} step 8: person id mismatch`);
    assert.equal(personAfter.record.companyId, null, `${TC} step 9: expected companyId null on person`);
  });
});