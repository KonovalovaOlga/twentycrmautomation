const assert = require('node:assert/strict');
const { peopleApi, companiesApi } = require('../../lib/twentyApi');
const { qaPerson, qaCompany, personApiBody } = require('../../lib/testData');

describe('API-014 Person loses company link after company delete', function () {
  const companyName = qaCompany({ label: 'Unlink' }).name;
  let companyId;
  let personId;

  after(async function () {
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('GET person by id after company DELETE returns the person without a company link', async function () {
    const company = await companiesApi.create({ name: companyName });
    assert.equal(company.status, 201);
    companyId = company.record.id;

    const person = await peopleApi.create(
      personApiBody(qaPerson({ label: 'Unlink' }), { companyId }),
    );
    assert.equal(person.status, 201);
    personId = person.record.id;

    const linked = await peopleApi.get(personId, { depth: 0, fields: 'id,name,company' });
    assert.equal(linked.status, 200);
    assert.equal(linked.record.companyId, companyId);

    const deleted = await companiesApi.remove(companyId);
    assert.equal(deleted.status, 200, `Expected DELETE 200, got ${deleted.status}`);
    companyId = null;

    const fetched = await peopleApi.get(personId, { depth: 0, fields: 'id,name,company' });
    assert.equal(fetched.status, 200, `Expected GET after company DELETE 200, got ${fetched.status}`);
    assert.equal(fetched.record.id, personId);
    assert.equal(fetched.record.companyId, null);
  });
});
