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

module.exports = { metadataRequest, getField, updateFieldDescription };