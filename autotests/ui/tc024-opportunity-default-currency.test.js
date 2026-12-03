const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { opportunitiesApi } = require('../../lib/twentyApi');
const { qaOpportunity } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'TC-024';

describe('TC-024 Opportunity default currency', function () {
  let driver;
  let oppName;
  let oppId;

  before(async function () {
    driver = await getDriver();
    oppName = qaOpportunity({ label: 'DefaultCurrency' }).name;
  });

  after(async function () {
    await opportunitiesApi.remove(oppId);
  });

  it('UI create stores USD amount in REST', async function () {
    const opportunities = new OpportunitiesPage(driver);
    await runStep(TC, 1, 'create opportunity with amount', async () => {
      await opportunities.createOpportunityWithNameAndAmount(oppName, '1500');
    });
    assert.equal(
      opportunities.lastCreateFormAmount().replace(/[^\d]/g, ''),
      '1500',
      `${TC} step 3: Amount on the create form must be 1500`,
    );
    assert.equal(
      opportunities.lastCreateFormCurrency().includes('USD'),
      true,
      `${TC} step 3: Currency Code on the create form must show USD`,
    );
    assert.equal(
      await opportunities.recordTitleContains(oppName),
      true,
      `${TC} step 4: opportunity title "${oppName}" not shown after Create`,
    );

    const listed = await runStep(TC, 5, 'GET opportunity by name', async () => {
      return opportunitiesApi.list({ filter: `name[eq]:"${oppName}"`, fields: 'id,name,amount' });
    });
    assert.equal(listed.status, 200, `${TC} step 5: list GET expected 200, got ${listed.status}`);
    const row = listed.records.find((r) => r.name === oppName);
    if (!row?.id) {
      requireRecord(TC, 5, row, 'opportunity id not found after create');
    }
    oppId = row.id;

    const fetched = await opportunitiesApi.get(oppId, { fields: 'id,name,amount' });
    assert.equal(fetched.status, 200, `${TC} step 5: GET expected 200, got ${fetched.status}`);
    assert.equal(
      fetched.record.amount?.amountMicros,
      1500000000,
      `${TC} step 5: amountMicros mismatch`,
    );
    assert.equal(
      fetched.record.amount?.currencyCode,
      'USD',
      `${TC} step 6: currencyCode expected USD`,
    );
  });
});