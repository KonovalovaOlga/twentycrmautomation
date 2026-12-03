const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { SettingsPage } = require('../../components/settingsPage');
const { opportunitiesApi } = require('../../lib/twentyApi');
const { qaOpportunity } = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'TC-025';
const STORED_MICROS = 458640000;

describe('TC-025 Amount unchanged after closing editor without edits', function () {
  let driver;
  const opp = qaOpportunity({ label: 'Amount' });
  let oppId;

  after(async function () {
    await opportunitiesApi.remove(oppId);
  });

  before(async function () {
    driver = await getDriver();
    const created = await opportunitiesApi.create({
      name: opp.name,
      stage: 'NEW',
      amount: { amountMicros: STORED_MICROS, currencyCode: 'USD' },
    });
    assert.equal(created.status, 201, `${TC} pre: POST expected 201, got ${created.status}`);
    oppId = requireRecord(TC, 'pre', created.record);
  });

  it('closing amount editor without edits keeps amountMicros', async function () {
    const settings = new SettingsPage(driver);
    const opportunities = new OpportunitiesPage(driver);

    await runStep(TC, 1, 'select number format 1,234.56', async () => {
      await settings.selectNumberFormatCommasAndDot();
    });
    assert.equal(
      await settings.numberFormatShows('1,234.56'),
      true,
      `${TC} step 1: Number format expected 1,234.56`,
    );

    await runStep(TC, 2, 'set Amount number of decimals to 0', async () => {
      await settings.setOpportunityAmountDecimals(0);
    });

    await runStep(TC, 3, 'open test opportunity', async () => {
      await opportunities.openOpportunity(opp.name);
    });

    await runStep(TC, 4, 'open amount editor', async () => {
      await opportunities.openAmountEditor();
    });

    await runStep(TC, 5, 'close editor via title without typing', async () => {
      await opportunities.closeAmountEditorViaTitle();
    });

    const fetched = await opportunitiesApi.get(oppId, { fields: 'id,amount' });
    assert.equal(fetched.status, 200, `${TC} step 6: GET expected 200, got ${fetched.status}`);
    assert.equal(
      fetched.record.amount?.amountMicros,
      STORED_MICROS,
      `${TC} step 6: amountMicros expected ${STORED_MICROS} (458.64 USD), got ${fetched.record.amount?.amountMicros}`,
    );
  });
});
