const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { TasksPage } = require('../../components/tasksPage');
const {
  peopleApi,
  companiesApi,
  opportunitiesApi,
  tasksApi,
  createTaskTarget,
} = require('../../lib/twentyApi');
const {
  qaPerson,
  qaCompany,
  qaOpportunity,
  personApiBody,
  uniqueSuffix,
} = require('../../lib/testData');
const { runStep, requireRecord } = require('../../lib/stepFail');

const TC = 'TC-027';

describe('TC-027 Task shows three linked records', function () {
  let driver;
  const person = qaPerson({ label: 'TaskLink' });
  const company = qaCompany({ label: 'TaskLink' });
  const opportunity = qaOpportunity({ label: 'TaskLink' });
  const taskTitle = `QA Task link ${uniqueSuffix()}`;
  let personId;
  let companyId;
  let opportunityId;
  let taskId;

  before(async function () {
    driver = await getDriver();
    const p = await peopleApi.create(personApiBody(person));
    assert.equal(p.status, 201, `${TC} step 1: POST person expected 201`);
    personId = requireRecord(TC, 1, p.record);
    const c = await companiesApi.create({ name: company.name });
    assert.equal(c.status, 201, `${TC} step 2: POST company expected 201`);
    companyId = requireRecord(TC, 2, c.record);
    const o = await opportunitiesApi.create({
      name: opportunity.name,
      stage: 'NEW',
    });
    assert.equal(o.status, 201, `${TC} step 3: POST opportunity expected 201`);
    opportunityId = requireRecord(TC, 3, o.record);
    const t = await tasksApi.create({ title: taskTitle });
    assert.equal(t.status, 201, `${TC} step 4: POST task expected 201`);
    taskId = requireRecord(TC, 4, t.record);
  });

  after(async function () {
    await tasksApi.remove(taskId);
    await opportunitiesApi.remove(opportunityId);
    await peopleApi.remove(personId);
    await companiesApi.remove(companyId);
  });

  it('relations UI lists person, company, opportunity', async function () {
    const tasks = new TasksPage(driver);
    await runStep(TC, 5, 'open task in UI', async () => {
      await tasks.openTaskByTitle(taskTitle);
    });

    for (const [step, body] of [
      [6, { taskId, targetPersonId: personId }],
      [7, { taskId, targetCompanyId: companyId }],
      [8, { taskId, targetOpportunityId: opportunityId }],
    ]) {
      const link = await runStep(TC, step, 'POST taskTarget', async () => createTaskTarget(body));
      assert.equal(link.status, 201, `${TC} step ${step}: taskTarget expected 201, got ${link.status}`);
    }

    await runStep(TC, 9, 'refresh task relations', async () => {
      await tasks.refreshRelations();
    });
    assert.equal(
      await tasks.linkedRecordsShow(person.fullName),
      true,
      `${TC} step 10: TaskLink person not listed`,
    );
    assert.equal(
      await tasks.linkedRecordsShow(company.name),
      true,
      `${TC} step 11: TaskLink company not listed`,
    );
    assert.equal(
      await tasks.linkedRecordsShow(opportunity.name),
      true,
      `${TC} step 12: TaskLink opportunity not listed`,
    );
  });
});