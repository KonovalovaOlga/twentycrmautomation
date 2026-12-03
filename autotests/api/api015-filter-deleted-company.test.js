const assert = require('node:assert/strict');
const { peopleApi, companiesApi, expectedGot } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord, stepFail } = require('../../lib/stepFail');

const TC = 'API-015';

function peopleArrayFromListJson(json) {
  if (!json || typeof json !== 'object') {
    return { present: false, records: null };
  }
  const data = json.data;
  if (data && Array.isArray(data.people)) {
    return { present: true, records: data.people };
  }
  return { present: false, records: null };
}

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
    assert.equal(
      company.status,
      201,
      expectedGot(TC, 1, 'company POST 201', company.status, company.json),
    );
    companyId = requireRecord(TC, 1, company.record);

    const person = await runStep(TC, 1, 'POST /rest/people with companyId', async () =>
      peopleApi.create(personApiBody(qaPerson({ label: 'FiltDel' }), { companyId })),
    );
    assert.equal(
      person.status,
      201,
      expectedGot(TC, 1, 'person POST 201', person.status, person.json),
    );
    personId = requireRecord(TC, 1, person.record);

    const before = await runStep(TC, 2, 'GET people filtered by companyId', async () =>
      peopleApi.list({
        fields: 'id,name',
        filter: `companyId[eq]:"${companyId}"`,
      }),
    );
    assert.equal(
      before.status,
      200,
      expectedGot(TC, 2, 'filtered list GET 200', before.status, before.json),
    );
    if (!before.records.some((record) => record.id === personId)) {
      stepFail(TC, 2, `expected person ${personId} in the filtered list before company DELETE`);
    }

    const deleted = await runStep(TC, 3, 'DELETE /rest/companies/{id}', async () =>
      companiesApi.remove(companyId),
    );
    assert.equal(
      deleted.status,
      200,
      expectedGot(TC, 3, 'DELETE 200', deleted.status, deleted.json),
    );
    const deletedCompanyId = companyId;
    companyId = null;

    const afterDelete = await runStep(TC, 4, 'GET people filtered by deleted companyId', async () =>
      peopleApi.list({
        fields: 'id,name',
        filter: `companyId[eq]:"${deletedCompanyId}"`,
      }),
    );
    assert.equal(
      afterDelete.status,
      200,
      expectedGot(TC, 4, 'filter GET 200', afterDelete.status, afterDelete.json),
    );
    const listed = peopleArrayFromListJson(afterDelete.json);
    if (!listed.present) {
      stepFail(TC, 4, 'expected a people array in the list response, got none');
    }
    assert.equal(
      listed.records.length,
      0,
      `${TC} step 4: expected an empty people array, got ${listed.records.length} records`,
    );

    const personAfter = await runStep(TC, 5, 'GET person after company DELETE', async () =>
      peopleApi.get(personId, {
        depth: 0,
        fields: 'id,name,company',
      }),
    );
    assert.equal(
      personAfter.status,
      200,
      expectedGot(TC, 5, 'person GET 200', personAfter.status, personAfter.json),
    );
    assert.equal(
      personAfter.record.id,
      personId,
      `${TC} step 5: expected person id ${personId}, got ${personAfter.record.id}`,
    );
    assert.equal(
      personAfter.record.companyId,
      null,
      `${TC} step 5: expected companyId null, got ${personAfter.record.companyId}`,
    );
  });
});
