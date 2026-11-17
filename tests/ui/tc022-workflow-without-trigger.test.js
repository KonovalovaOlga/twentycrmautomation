const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { WorkflowsPage } = require('../../components/workflowsPage');
const { qaWorkflow } = require('../../lib/testData');

describe('TC-022 Workflow cannot be saved without a trigger', function () {
  let driver;
  let workflowName;

  before(async function () {
    driver = await getDriver();
    workflowName = qaWorkflow({ label: 'NoTrig' }).name;
  });

  it('activate is blocked while the trigger is missing', async function () {
    const workflows = new WorkflowsPage(driver);
    await workflows.createDraft();
    await workflows.rename('Untitled', workflowName);

    assert.equal(await workflows.isDraft(), true, 'Expected Draft status');
    assert.equal(
      await workflows.hasActivateControl(),
      false,
      'Did not expect an Activate control without a trigger',
    );

    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.match(pageText, /Add a Trigger/, 'Expected the empty trigger prompt');
  });
});
