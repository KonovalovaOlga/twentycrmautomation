const assert = require('node:assert/strict');
const { companiesApi } = require('../../lib/twentyApi');
const { qaCompany } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'API-002';

describe('API-002 Create company', function () {
  const payload = { name: qaCompany().name };
  let companyId;

  after(async function () {
    await companiesApi.remove(companyId);
  });

  it('POST creates a company and GET returns the same data', async function () {
    const created = await runStep(TC, 1, 'POST /rest/companies', async () => companiesApi.create(payload));
    assert.equal(created.status, 201, `${TC} step 1: expected POST /rest/companies 201, got ${created.status}`);
    companyId = requireRecord(TC, 1, created.record, 'created company id missing in POST body');

    const fetched = await runStep(TC, 2, 'GET /rest/companies/{id}', async () =>
      companiesApi.get(companyId, { fields: 'id,name' }),
    );
    assert.equal(fetched.status, 200, `${TC} step 2: expected GET /rest/companies/{id} 200, got ${fetched.status}`);
    assert.ok(fetched.record, `${TC} step 3: company record missing in GET body`);
    assert.equal(fetched.record.id, companyId, `${TC} step 4: GET id does not match created id`);
    assert.equal(fetched.record.name, payload.name, `${TC} step 5: name mismatch`);
  });
});