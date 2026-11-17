const assert = require('node:assert/strict');
const { peopleApi, companiesApi } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');

describe('API-009 Person–company depth', function () {
  const companyName = qaCompany({ label: 'Link' }).name;
  let companyId;
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('depth=0 returns companyId, depth=1 expands the company', async function () {
    const company = await companiesApi.create({ name: companyName });
    assert.equal(company.status, 201);
    companyId = company.record.id;

    const person = await peopleApi.create(
      personApiBody(qaPerson({ label: 'Link' }), { companyId }),
    );
    assert.equal(person.status, 201);
    personId = person.record.id;

    // Selecting "company" at depth 0 returns the join column, not a nested object.
    const shallow = await peopleApi.get(personId, { depth: 0, fields: 'id,name,company' });
    assert.equal(shallow.status, 200, `Expected depth=0 200, got ${shallow.status}`);
    assert.equal(shallow.record.companyId, companyId);
    assert.equal(shallow.record.company, undefined);

    const nested = await peopleApi.get(personId, { depth: 1, fields: 'id,name,company' });
    assert.equal(nested.status, 200, `Expected depth=1 200, got ${nested.status}`);
    assert.equal(nested.record.companyId, companyId);
    assert.ok(nested.record.company, 'Expected nested company at depth=1');
    assert.equal(nested.record.company.id, companyId);
    assert.equal(nested.record.company.name, companyName);
  });
});
