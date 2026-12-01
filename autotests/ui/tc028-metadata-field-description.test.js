const assert = require('node:assert/strict');
const { getField, updateFieldDescription } = require('../../lib/metadataApi');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-028';

describe('TC-028 Metadata field description', function () {
  let fieldId;
  let originalDescription;
  let suffix;
  let targetDescription;

  before(function () {
    fieldId = process.env.TWENTY_METADATA_FIELD_ID;
    if (!fieldId) {
      this.skip(`${TC}: set TWENTY_METADATA_FIELD_ID in .env`);
    }
    suffix = `${Date.now()}`;
    targetDescription = `QA updated description ${suffix}`;
  });

  before(async function () {
    const initial = await getField(fieldId);
    assert.equal(initial.ok, true, `${TC} pre: field(id) failed`);
    originalDescription = initial.field.description;
    if (originalDescription === targetDescription) {
      this.skip(`${TC}: field already has target description; pick another run`);
    }
    assert.equal(
      initial.field.isNullable,
      false,
      `${TC} pre: field must be required relation (isNullable false)`,
    );
  });

  after(async function () {
    if (!fieldId || originalDescription === undefined) {
      return;
    }
    await updateFieldDescription(fieldId, originalDescription);
  });

  it('updateOneField persists description without clearing isNullable', async function () {
    let updated;
    await runStep(TC, 2, 'updateOneField description only', async () => {
      updated = await updateFieldDescription(fieldId, targetDescription);
      assert.equal(updated.ok, true, `${TC} step 2: GraphQL errors on updateOneField`);
    });

    assert.equal(
      updated.field.description,
      targetDescription,
      `${TC} step 2: mutation response description mismatch`,
    );
    assert.equal(
      updated.field.isNullable,
      false,
      `${TC} step 2: isNullable changed in mutation response`,
    );

    const readBack = await getField(fieldId);
    assert.equal(readBack.ok, true, `${TC} step 3: field(id) failed`);
    assert.equal(
      readBack.field.description,
      targetDescription,
      `${TC} step 4: description not persisted`,
    );
    assert.equal(
      readBack.field.isNullable,
      false,
      `${TC} step 5: isNullable must stay false`,
    );
  });
});