const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { WorkflowsPage } = require('../../components/workflowsPage');
const { qaWorkflow } = require('../../lib/testData');

describe('TC-021 Active workflow status', function () {
  let driver;
  let workflowName;

  before(async function () {
    driver = await getDriver();
    workflowName = qaWorkflow().name;
  });

  it('workflow shows as active after it is turned on', async function () {
    const workflows = new WorkflowsPage(driver);
    await workflows.createDraft();
    await workflows.rename('Untitled', workflowName);
    await workflows.addRecordCreatedTrigger();
    await workflows.addCreateRecordAction();
    await workflows.activate();
    assert.equal(
      await workflows.isActive(),
      true,
      'Expected Deactivate after turning the workflow on',
    );

    await workflows.openWorkflow(workflowName);
    await driver.wait(async () => workflows.isActive(), 15000);
    assert.equal(
      await workflows.isActive(),
      true,
      `Expected workflow "${workflowName}" to stay Active after opening it again`,
    );
  });
});
