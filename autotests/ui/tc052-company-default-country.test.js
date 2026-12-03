const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { companiesApi } = require('../../lib/twentyApi');
const { qaCompany } = require('../../lib/testData');
const { runStep, stepFail } = require('../../lib/stepFail');
const { parseObjectId } = require('../../lib/createdRecords');
const { firstRowIdContaining, fillName, submitCreateForm } = require('../../lib/listActions');
const {
  findObjectByNameSingular,
  getObjectFields,
  updateFieldDefaultValue,
  portugalAddressDefault,
} = require('../../lib/metadataApi');

const TC = 'TC-052';
const STREET = '10 Test Street';
const COUNTRY = 'Portugal';

describe('TC-052 Default country is saved when only a street is entered', function () {
  let driver;
  let companyName;
  let companyId;
  let addressFieldId;
  let originalDefault;
  let restored = true;

  before(async function () {
    companyName = qaCompany({ label: 'Country' }).name;
    const object = await findObjectByNameSingular('company');
    if (!object.ok || !object.object?.id) {
      throw new Error(`${TC}: could not load Company metadata`);
    }
    const fields = await getObjectFields(object.object.id);
    const address = fields.object?.fieldsList?.find((field) => field.name === 'address');
    if (!address?.id) {
      throw new Error(`${TC}: Company Address field metadata is missing`);
    }
    addressFieldId = address.id;
    originalDefault = address.defaultValue ?? null;
    const updated = await updateFieldDefaultValue(addressFieldId, portugalAddressDefault());
    if (!updated.ok) {
      throw new Error(`${TC}: could not set Address default country to Portugal`);
    }
    restored = false;
    driver = await getDriver();
    await driver.navigate().refresh();
  });

  after(async function () {
    if (companyId) {
      await companiesApi.remove(companyId);
    }
    if (addressFieldId && !restored) {
      await updateFieldDefaultValue(addressFieldId, originalDefault);
      restored = true;
    }
  });

  it('saves Portugal when only a street is entered', async function () {
    const companies = new CompaniesPage(driver);

    await runStep(TC, 1, 'open create form and check Address country', async () => {
      await companies.openCreateForm();
      await companies.openAddressDetails();
    });
    const formCountry = await companies.createFormCountry();
    const formHasPortugal = new RegExp(COUNTRY, 'i').test(formCountry);

    await runStep(TC, 2, 'enter name and street and save', async () => {
      await fillName(driver, companyName);
      await companies.fillStreet(STREET);
      await submitCreateForm(driver);
    });
    companyId = parseObjectId(await driver.getCurrentUrl(), 'company');
    if (!companyId) {
      await companies.search(companyName);
      companyId = await driver.wait(async () => firstRowIdContaining(driver, companyName), 15000);
    }
    if (!companyId) {
      stepFail(TC, 2, `company "${companyName}" was not created`);
    }

    await runStep(TC, 3, 'reopen company and check saved address', async () => {
      await companies.openCompany(companyName);
    });
    const savedAddress = await companies.savedAddressText();
    const savedHasPortugal = new RegExp(COUNTRY, 'i').test(savedAddress);

    if (!formHasPortugal || !savedHasPortugal) {
      assert.equal(
        formHasPortugal && savedHasPortugal,
        true,
        `${TC} step ${formHasPortugal ? 3 : 1}: expected ${COUNTRY} on the form and after save; form showed "${formCountry || '(empty)'}"; saved address showed "${savedAddress || '(empty)'}"`,
      );
    }
  });
});
