const assert = require('node:assert/strict');
const { peopleApi, companiesApi } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');
const { runStep, requireRecord, stepFail } = require('../../lib/stepFail');

const TC = 'API-009';

describe('API-009 Person–company depth', function () {
  const companyName = qaCompany({ label: 'Link' }).name;
  let companyId;
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('depth=0 returns companyId, depth=1 expands the company', async function () {
    const company = await runStep(TC, 1, 'POST /rest/companies', async () =>
      companiesApi.create({ name: companyName }),
    );
    assert.equal(company.status, 201, `${TC} step 1: expected company POST 201, got ${company.status}`);
    companyId = requireRecord(TC, 1, company.record);

    const person = await runStep(TC, 2, 'POST /rest/people with companyId', async () =>
      peopleApi.create(personApiBody(qaPerson({ label: 'Link' }), { companyId })),
    );
    assert.equal(person.status, 201, `${TC} step 2: expected person POST 201, got ${person.status}`);
    personId = requireRecord(TC, 2, person.record);

    // Selecting "company" at depth 0 returns the join column, not a nested object.
    const shallow = await runStep(TC, 3, 'GET person depth=0', async () =>
      peopleApi.get(personId, { depth: 0, fields: 'id,name,company' }),
    );
    assert.equal(shallow.status, 200, `${TC} step 3: expected depth=0 200, got ${shallow.status}`);
    assert.equal(shallow.record.companyId, companyId, `${TC} step 4: companyId mismatch at depth=0`);
    assert.equal(shallow.record.company == null, true, `${TC} step 5: nested company should be absent at depth=0`);

    const nested = await runStep(TC, 4, 'GET person depth=1', async () =>
      peopleApi.get(personId, { depth: 1, fields: 'id,name,company' }),
    );
    assert.equal(nested.status, 200, `${TC} step 4: expected depth=1 200, got ${nested.status}`);
    if (!nested.record?.company) {
      stepFail(TC, 6, 'nested company missing at depth=1');
    }
    assert.equal(nested.record.company.id, companyId, `${TC} step 7: nested company id mismatch`);
    assert.equal(nested.record.company.name, companyName, `${TC} step 8: nested company name mismatch`);
  });
});