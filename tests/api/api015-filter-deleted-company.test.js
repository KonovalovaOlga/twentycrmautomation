const assert = require('node:assert/strict');
const { peopleApi, companiesApi } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');

describe('API-015 Filter by deleted company', function () {
  const companyName = qaCompany({ label: 'FiltDel' }).name;
  let companyId;
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('people list filtered by a deleted companyId is empty', async function () {
    const company = await companiesApi.create({ name: companyName });
    assert.equal(company.status, 201);
    companyId = company.record.id;

    const person = await peopleApi.create(
      personApiBody(qaPerson({ label: 'FiltDel' }), { companyId }),
    );
    assert.equal(person.status, 201);
    personId = person.record.id;

    const before = await peopleApi.list({
      fields: 'id,name',
      filter: `companyId[eq]:"${companyId}"`,
    });
    assert.equal(before.status, 200);
    assert.ok(
      before.records.some((record) => record.id === personId),
      'Expected the created person in the filtered list',
    );

    const deleted = await companiesApi.remove(companyId);
    assert.equal(deleted.status, 200, `Expected DELETE 200, got ${deleted.status}`);
    const deletedCompanyId = companyId;
    companyId = null;

    const afterDelete = await peopleApi.list({
      fields: 'id,name',
      filter: `companyId[eq]:"${deletedCompanyId}"`,
    });
    assert.equal(
      afterDelete.status,
      200,
      `Expected filter after company DELETE 200, got ${afterDelete.status}`,
    );
    assert.equal(afterDelete.records.length, 0, 'Expected an empty people list for the deleted company');

    const personAfter = await peopleApi.get(personId, {
      depth: 0,
      fields: 'id,name,company',
    });
    assert.equal(personAfter.status, 200, `Expected person GET 200, got ${personAfter.status}`);
    assert.equal(personAfter.record.id, personId);
    assert.equal(personAfter.record.companyId, null);
  });
});
