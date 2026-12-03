// Metadata GraphQL (/metadata) for field metadata cases (TC-028).

const { BASE_URL, requireEnv } = require('../config');

async function metadataRequest(query, variables = {}) {
  const response = await fetch(`${BASE_URL}/metadata`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${requireEnv('TWENTY_API_KEY')}`,
    },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json();
  return { status: response.status, body };
}

async function getField(id) {
  const { body } = await metadataRequest(
    `query($id: UUID!) { field(id: $id) { id description isNullable type } }`,
    { id },
  );
  if (body.errors?.length) {
    return { ok: false, errors: body.errors };
  }
  return { ok: true, field: body.data?.field };
}

async function updateFieldDescription(id, description) {
  const { body } = await metadataRequest(
    `mutation($input: UpdateOneFieldMetadataInput!) {
      updateOneField(input: $input) { id description isNullable }
    }`,
    { input: { id, update: { description } } },
  );
  if (body.errors?.length) {
    return { ok: false, errors: body.errors };
  }
  return { ok: true, field: body.data?.updateOneField };
}

async function findObjectByNameSingular(nameSingular) {
  const { body } = await metadataRequest(
    `query {
      objects(paging: { first: 100 }) {
        edges { node { id nameSingular namePlural labelSingular } }
      }
    }`,
  );
  if (body.errors?.length) {
    return { ok: false, errors: body.errors };
  }
  const nodes = body.data?.objects?.edges?.map((edge) => edge.node) || [];
  const object = nodes.find((node) => node.nameSingular === nameSingular);
  return { ok: true, object };
}

async function getObjectFields(objectId) {
  const { body } = await metadataRequest(
    `query($id: UUID!) {
      object(id: $id) {
        id
        nameSingular
        fieldsList { id name label type defaultValue settings isNullable }
      }
    }`,
    { id: objectId },
  );
  if (body.errors?.length) {
    return { ok: false, errors: body.errors };
  }
  return { ok: true, object: body.data?.object };
}

async function updateFieldDefaultValue(id, defaultValue) {
  const { body } = await metadataRequest(
    `mutation($input: UpdateOneFieldMetadataInput!) {
      updateOneField(input: $input) { id defaultValue }
    }`,
    { input: { id, update: { defaultValue } } },
  );
  if (body.errors?.length) {
    return { ok: false, errors: body.errors };
  }
  return { ok: true, field: body.data?.updateOneField };
}

function portugalAddressDefault() {
  return {
    addressStreet1: "''",
    addressStreet2: "''",
    addressCity: "''",
    addressState: "''",
    addressPostcode: "''",
    addressCountry: "'Portugal'",
    addressLat: null,
    addressLng: null,
  };
}

module.exports = {
  metadataRequest,
  getField,
  updateFieldDescription,
  findObjectByNameSingular,
  getObjectFields,
  updateFieldDefaultValue,
  portugalAddressDefault,
};