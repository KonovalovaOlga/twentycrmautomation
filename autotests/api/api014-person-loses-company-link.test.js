const assert = require('node:assert/strict');
const { peopleApi, companiesApi } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-014';

describe('API-014 Person loses company link after company delete', function () {
  const companyName = qaCompany({ label: 'Unlink' }).name;
  let companyId;
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('GET person by id after company DELETE returns the person without a company link', async function () {
    const company = await runStep(TC, 1, 'POST /rest/companies', async () =>
      companiesApi.create({ name: companyName }),
    );
    assert.equal(company.status, 201, `${TC} step 1: expected company POST 201, got ${company.status}`);
    companyId = requireRecord(TC, 1, company.record);

    const person = await runStep(TC, 2, 'POST /rest/people with companyId', async () =>
      peopleApi.create(personApiBody(qaPerson({ label: 'Unlink' }), { companyId })),
    );
    assert.equal(person.status, 201, `${TC} step 2: expected person POST 201, got ${person.status}`);
    personId = requireRecord(TC, 2, person.record);

    const linked = await runStep(TC, 3, 'GET person with company link', async () =>
      peopleApi.get(personId, { depth: 0, fields: 'id,name,company' }),
    );
    assert.equal(linked.status, 200, `${TC} step 3: expected linked GET 200`);
    assert.equal(linked.record.companyId, companyId, `${TC} step 4: companyId not linked on person`);

    const deleted = await runStep(TC, 4, 'DELETE /rest/companies/{id}', async () => companiesApi.remove(companyId));
    assert.equal(deleted.status, 200, `${TC} step 4: expected DELETE 200, got ${deleted.status}`);
    companyId = null;

    const fetched = await runStep(TC, 5, 'GET person after company DELETE', async () =>
      peopleApi.get(personId, { depth: 0, fields: 'id,name,company' }),
    );
    assert.equal(
      fetched.status,
      200,
      `${TC} step 5: expected GET after company DELETE 200, got ${fetched.status}`,
    );
    assert.equal(fetched.record.id, personId, `${TC} step 6: person id mismatch after company DELETE`);
    assert.equal(fetched.record.companyId, null, `${TC} step 7: expected companyId null after company DELETE`);
  });
});