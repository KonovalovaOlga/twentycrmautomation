const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { TasksPage } = require('../../components/tasksPage');
const { tasksApi, peopleApi } = require('../../lib/twentyApi');
const { qaPerson, uniqueSuffix } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-023';

describe('TC-023 After merge, task from removed contact links to surviving contact', function () {
  let driver;
  let suffix;
  let personA;
  let personB;
  let taskTitle;

  before(async function () {
    suffix = uniqueSuffix();
    personA = qaPerson({ label: 'A', suffix });
    personB = qaPerson({ label: 'B', suffix });
    taskTitle = `QA Task Merge ${suffix}`;
    driver = await getDriver();
  });

  after(async function () {
    const listedTasks = await tasksApi.list({
      filter: `title[eq]:"${taskTitle}"`,
      fields: 'id',
      limit: 5,
    });
    for (const record of listedTasks.records) {
      if (record?.id) {
        await tasksApi.remove(record.id);
      }
    }
    for (const email of [personA?.email, personB?.email]) {
      if (!email) {
        continue;
      }
      const listedPeople = await peopleApi.list({
        filter: `emails.primaryEmail[eq]:"${email}"`,
        fields: 'id',
        limit: 5,
      });
      for (const record of listedPeople.records) {
        if (record?.id) {
          await peopleApi.remove(record.id);
        }
      }
    }
  });

  it('task from removed contact is linked to surviving contact after merge', async function () {
    const people = new PeoplePage(driver);
    const tasks = new TasksPage(driver);

    await runStep(TC, 1, 'create QA Person A', async () => {
      await people.createPersonWithName(personA.fullName, personA.email);
      await people.clearListFilters();
      await people.search(personA.fullName);
    });
    assert.equal(
      await people.personIsVisible(personA.fullName),
      true,
      `${TC} step 1: QA Person A not on People list`,
    );

    await runStep(TC, 2, 'create QA Person B', async () => {
      await people.clearListFilters();
      await people.createPersonWithName(personB.fullName, personB.email);
      await people.clearListFilters();
      await people.search(personB.fullName);
    });
    assert.equal(
      await people.personIsVisible(personB.fullName),
      true,
      `${TC} step 2: QA Person B not on People list`,
    );

    await runStep(TC, 3, 'create task on QA Person B', async () => {
      await people.openPerson(personB.fullName);
      await people.createTaskInPersonTasksSection(taskTitle);
      await tasks.openTaskByTitle(taskTitle);
      await tasks.openRelationsList();
    });
    assert.equal(
      await tasks.relationsListDidOpen(),
      true,
      `${TC} step 3: Relations list did not open`,
    );
    assert.equal(
      await tasks.relationsInclude({ name: personB.fullName, objectType: 'person' }),
      true,
      `${TC} step 3: task not shown as linked to QA Person B`,
    );

    await runStep(TC, 4, 'select both people', async () => {
      await people.selectPeopleForMerge(personA.fullName, personB.fullName, {
        searchText: suffix,
      });
    });

    await runStep(TC, 4, 'open Command Menu', async () => {
      await people.openCommandMenuForMerge();
    });

    assert.equal(
      await people.commandMenuShowsMergePeople(),
      true,
      `${TC} step 4: Merge People not in Command Menu`,
    );

    await runStep(TC, 4, 'click Merge People', async () => {
      await people.clickMergePeopleCommand();
    });

    let panelOpen = false;
    try {
      await people.waitForMergePanel();
      panelOpen = await people.mergePanelIsOpen();
    } catch {
      panelOpen = false;
    }
    assert.equal(
      panelOpen,
      true,
      `${TC} step 4: Merge panel did not open after clicking Merge People`,
    );

    await runStep(TC, 5, 'merge keeping QA Person A', async () => {
      await people.confirmMergeKeepingPrimary(personA.fullName);
      await people.open();
      await people.search(personA.fullName);
    });
    assert.equal(
      await people.personIsVisible(personA.fullName),
      true,
      `${TC} step 5: QA Person A missing after merge`,
    );
    await people.search(personB.fullName);
    assert.equal(
      await people.personIsVisible(personB.fullName),
      false,
      `${TC} step 5: QA Person B still on People list after merge`,
    );

    await runStep(TC, 6, 'open task and check linked person', async () => {
      await tasks.openTaskByTitle(taskTitle);
      await tasks.openRelationsList();
    });
    assert.equal(
      await tasks.relationsListDidOpen(),
      true,
      `${TC} step 6: Relations list did not open`,
    );
    assert.equal(
      await tasks.relationsInclude({ name: personA.fullName, objectType: 'person' }),
      true,
      `${TC} step 6: task must be linked to QA Person A`,
    );
  });
});
