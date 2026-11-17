const assert = require('node:assert/strict');
const { companiesApi, opportunitiesApi } = require('../../lib/twentyApi');
const { qaCompany, qaOpportunity } = require('../../lib/testData');

describe('API-014 Opportunity remains after company delete', function () {
  const companyName = qaCompany({ label: 'OppRemain' }).name;
  const opportunityName = qaOpportunity({ label: 'OppRemain' }).name;
  let companyId;
  let opportunityId;

  after(async function () {
    await opportunitiesApi.remove(opportunityId);
    await companiesApi.remove(companyId);
  });

  it('GET opportunity by id after company DELETE still returns the opportunity', async function () {
    const company = await companiesApi.create({ name: companyName });
    assert.equal(company.status, 201);
    companyId = company.record.id;

    const opportunity = await opportunitiesApi.create({
      name: opportunityName,
      stage: 'NEW',
      companyId,
    });
    assert.equal(opportunity.status, 201);
    opportunityId = opportunity.record.id;

    const linked = await opportunitiesApi.get(opportunityId, {
      depth: 0,
      fields: 'id,name,company',
    });
    assert.equal(linked.status, 200);
    assert.equal(linked.record.companyId, companyId);

    const deleted = await companiesApi.remove(companyId);
    assert.equal(deleted.status, 200, `Expected DELETE 200, got ${deleted.status}`);
    companyId = null;

    const fetched = await opportunitiesApi.get(opportunityId, { fields: 'id,name' });
    assert.equal(fetched.status, 200, `Expected GET after company DELETE 200, got ${fetched.status}`);
    assert.equal(fetched.record.id, opportunityId);
  });
});
