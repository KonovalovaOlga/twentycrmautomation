const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');

describe('TC-018 Search after opportunity rename (old name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    const stamp = Date.now();
    oldName = `QA Opp Old ${stamp}`;
    newName = `QA Opp New ${stamp}`;
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.createOpportunityWithName(oldName);
    await opportunities.changeName(oldName, newName);
  });

  it('Opportunities search does not find the opportunity by the old name', async function () {
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.open();
    await opportunities.search(oldName);

    const visible = await opportunities.opportunityIsVisible(oldName);
    assert.equal(
      visible,
      false,
      `Did not expect old name "${oldName}" in Opportunities`,
    );
  });
});
