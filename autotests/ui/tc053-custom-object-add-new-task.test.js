const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CustomObjectsPage } = require('../../components/customObjectsPage');
const { tasksApi } = require('../../lib/twentyApi');
const { qaTaskTitle } = require('../../lib/testData');
const { runStep, stepFail } = require('../../lib/stepFail');

const TC = 'TC-053';

function configuredObjectPath() {
  const raw = String(process.env.TWENTY_CUSTOM_OBJECT_PATH || '').trim();
  if (!raw || raw.includes('{') || raw.includes('}')) {
    return '';
  }
  return raw;
}

function configuredRecordName() {
  return String(process.env.TWENTY_CUSTOM_OBJECT_RECORD_NAME || '').trim();
}

function configuredTaskField() {
  return String(process.env.TWENTY_CUSTOM_OBJECT_TASK_FIELD || 'Next Steps').trim();
}

describe('TC-053 QA Projects > Next Steps > Add New creates and links a task', function () {
  let driver;
  let objectPath;
  let recordName;
  let fieldLabel;
  let taskTitle;
  let taskId;

  before(function () {
    objectPath = configuredObjectPath();
    recordName = configuredRecordName();
    fieldLabel = configuredTaskField();
    if (!objectPath || !recordName) {
      this.skip(
        `${TC}: set TWENTY_CUSTOM_OBJECT_PATH and TWENTY_CUSTOM_OBJECT_RECORD_NAME in .env`,
      );
    }
  });

  before(async function () {
    if (!objectPath) {
      return;
    }
    taskTitle = qaTaskTitle({ label: 'A' });
    driver = await getDriver();
  });

  after(async function () {
    if (taskId) {
      await tasksApi.remove(taskId);
    }
  });

  it('Add New in the Next Steps cell creates and links a task', async function () {
    const custom = new CustomObjectsPage(driver);

    await runStep(TC, 1, 'click empty Next Steps cell', async () => {
      await custom.openTable(objectPath);
      await custom.clickEmptyRelationCell(recordName, fieldLabel);
    });
    assert.equal(
      await custom.taskPickerIsOpen(),
      true,
      `${TC} step 1: empty ${fieldLabel} cell did not open the task picker`,
    );

    await runStep(TC, 2, 'click + Add New in the picker', async () => {
      await custom.clickAddNewInPicker();
    });
    assert.equal(
      await custom.taskFormIsOpen(),
      true,
      `${TC} step 2: Add New did not open the task creation form`,
    );

    await runStep(TC, 3, 'enter task title and save', async () => {
      taskId = await custom.createTaskFromForm(taskTitle);
    });
    if (!taskId) {
      const listed = await tasksApi.list({
        filter: `title[eq]:"${taskTitle}"`,
        fields: 'id,title',
        limit: 5,
      });
      taskId = listed.records?.[0]?.id || '';
    }
    if (!taskId) {
      stepFail(TC, 3, `task "${taskTitle}" was not created`);
    }
    try {
      await custom.waitRelationShowsTask(recordName, fieldLabel, taskTitle);
    } catch {
      stepFail(
        TC,
        3,
        `task "${taskTitle}" did not appear in the ${fieldLabel} cell on "${recordName}"`,
      );
    }

    await runStep(TC, 4, 'reload table and check linked task', async () => {
      await custom.reloadTable(objectPath);
    });
    assert.equal(
      await custom.relationShowsTask(recordName, fieldLabel, taskTitle),
      true,
      `${TC} step 4: task "${taskTitle}" is missing from the ${fieldLabel} cell on "${recordName}" after reload`,
    );
  });
});
