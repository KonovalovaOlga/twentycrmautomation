const assert = require('node:assert/strict');
const { By } = require('selenium-webdriver');
const { getDriver } = require('../../lib/browser');
const { TasksPage } = require('../../components/tasksPage');
const { tasksApi } = require('../../lib/twentyApi');
const { qaTaskTitle } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');
const { firstVisible } = require('../../lib/visible');
const { BASE_URL } = require('../../config');

const TC = 'TC-051';
const JANUARY_HEADER = 'January 2026';
const FEBRUARY_HEADER = 'February 2026';

describe('TC-051 Date picker shows month and year', function () {
  let driver;
  let taskTitle;
  let taskId;

  before(async function () {
    taskTitle = qaTaskTitle({ label: 'DatePicker' });
    driver = await getDriver();
    const created = await tasksApi.create({
      title: taskTitle,
      dueAt: '2026-01-15T12:00:00.000Z',
    });
    assert.equal(created.status, 201, `${TC} setup: POST task expected 201, got ${created.status}`);
    taskId = created.record?.id;
    if (!taskId) {
      throw new Error(`${TC} setup: task id missing from POST`);
    }
  });

  after(async function () {
    await tasksApi.remove(taskId);
  });

  it('calendar header shows January 2026 then February 2026', async function () {
    const tasks = new TasksPage(driver);

    await runStep(TC, 1, 'open task and click Due Date', async () => {
      await driver.get(`${BASE_URL}/object/task/${taskId}`);
      await firstVisible(
        driver,
        By.css('[data-testid="record-fields-widget"] [id$="-dueAt"]'),
        15000,
      );
      await tasks.openDueDatePicker();
    });

    const januaryHeader = await tasks.calendarHeaderText();
    assert.equal(
      januaryHeader.includes(JANUARY_HEADER),
      true,
      `${TC} step 1: expected calendar header ${JANUARY_HEADER}, calendar showed: ${januaryHeader || '(empty)'}`,
    );

    await runStep(TC, 2, 'click next-month arrow', async () => {
      await tasks.clickNextMonth();
    });
    let februaryHeader = '';
    try {
      await tasks.waitForCalendarHeader(FEBRUARY_HEADER);
      februaryHeader = await tasks.calendarHeaderText();
    } catch {
      februaryHeader = await tasks.calendarHeaderText();
    }
    assert.equal(
      februaryHeader.includes(FEBRUARY_HEADER),
      true,
      `${TC} step 2: expected calendar header ${FEBRUARY_HEADER}, calendar showed: ${februaryHeader || '(empty)'}`,
    );
  });
});
