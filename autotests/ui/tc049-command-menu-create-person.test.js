const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { LoginForm } = require('../../components/loginForm');
const { runStep, stepFail } = require('../../lib/stepFail');

const TC = 'TC-049';

describe('TC-049 Command Menu opens Create Person', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('Create Person from Command Menu matches list create', async function () {
    const people = new PeoplePage(driver);
    const login = new LoginForm(driver);
    await runStep(TC, 1, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 2, 'open Create Person from Command Menu', async () => {
      await people.openCreatePersonFromCommandMenu();
    });
    await people.closeCreateForm();

    if (!(await login.isCreatePersonAvailable())) {
      stepFail(TC, 3, 'Create Person not on list after dismissing form');
    }
  });
});