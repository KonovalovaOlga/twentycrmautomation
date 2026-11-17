const assert = require('node:assert/strict');
const { companiesApi } = require('../../lib/twentyApi');
const { qaCompany } = require('../../lib/testData');

describe('API-002 Create company', function () {
  const payload = { name: qaCompany().name };
  let companyId;

  after(async function () {
    await companiesApi.remove(companyId);
  });

  it('POST creates a company and GET returns the same data', async function () {
    const created = await companiesApi.create(payload);
    assert.equal(created.status, 201, `Expected POST /rest/companies 201, got ${created.status}`);
    assert.ok(created.record && created.record.id, 'Expected created company id in the POST body');
    companyId = created.record.id;

    const fetched = await companiesApi.get(companyId, { fields: 'id,name' });
    assert.equal(fetched.status, 200, `Expected GET /rest/companies/{id} 200, got ${fetched.status}`);
    assert.ok(fetched.record, 'Expected a company record in the GET body');
    assert.equal(fetched.record.id, companyId);
    assert.equal(fetched.record.name, payload.name);
  });
});
