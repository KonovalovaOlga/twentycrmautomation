const assert = require('node:assert/strict');
const { companiesApi, opportunitiesApi } = require('../../lib/twentyApi');
const { qaCompany, qaOpportunity } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-013';

describe('API-013 Opportunity remains after company delete', function () {
  const companyName = qaCompany({ label: 'OppRemain' }).name;
  const opportunityName = qaOpportunity({ label: 'OppRemain' }).name;
  let companyId;
  let opportunityId;

  after(async function () {
    await opportunitiesApi.remove(opportunityId);
    await companiesApi.remove(companyId);
  });

  it('GET opportunity by id after company DELETE still returns the opportunity', async function () {
    const company = await runStep(TC, 1, 'POST /rest/companies', async () =>
      companiesApi.create({ name: companyName }),
    );
    assert.equal(company.status, 201, `${TC} step 1: expected company POST 201, got ${company.status}`);
    companyId = requireRecord(TC, 1, company.record);

    const opportunity = await runStep(TC, 2, 'POST /rest/opportunities', async () =>
      opportunitiesApi.create({
        name: opportunityName,
        stage: 'NEW',
        companyId,
      }),
    );
    assert.equal(opportunity.status, 201, `${TC} step 2: expected opportunity POST 201, got ${opportunity.status}`);
    opportunityId = requireRecord(TC, 2, opportunity.record);

    const linked = await runStep(TC, 3, 'GET opportunity with company link', async () =>
      opportunitiesApi.get(opportunityId, {
        depth: 0,
        fields: 'id,name,company',
      }),
    );
    assert.equal(linked.status, 200, `${TC} step 3: expected linked GET 200`);
    assert.equal(linked.record.companyId, companyId, `${TC} step 4: companyId not linked on opportunity`);

    const deleted = await runStep(TC, 4, 'DELETE /rest/companies/{id}', async () => companiesApi.remove(companyId));
    assert.equal(deleted.status, 200, `${TC} step 4: expected DELETE 200, got ${deleted.status}`);
    companyId = null;

    const fetched = await runStep(TC, 5, 'GET opportunity after company DELETE', async () =>
      opportunitiesApi.get(opportunityId, {
        depth: 0,
        fields: 'id,name,company',
      }),
    );
    assert.equal(
      fetched.status,
      200,
      `${TC} step 5: expected GET after company DELETE 200, got ${fetched.status}`,
    );
    assert.equal(fetched.record.id, opportunityId, `${TC} step 6: opportunity id mismatch after company DELETE`);
    assert.equal(
      fetched.record.companyId,
      null,
      `${TC} step 7: expected companyId null after company DELETE`,
    );
  });
});