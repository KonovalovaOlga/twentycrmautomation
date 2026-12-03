// HTTP helpers for Twenty Core REST. peopleApi / companiesApi / opportunitiesApi
// are the API equivalent of PeoplePage / CompaniesPage: create, get, list, delete.

const { BASE_URL, requireEnv } = require('../config');
const { trackCreated, untrackCreated } = require('./createdRecords');

const REQUEST_TIMEOUT_MS = 15000;

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function queryString({ fields, depth, filter, limit } = {}) {
  const params = new URLSearchParams();
  if (fields) {
    params.set('fields', fields);
  }
  if (depth !== undefined && depth !== null) {
    params.set('depth', String(depth));
  }
  if (filter) {
    params.set('filter', filter);
  }
  if (limit !== undefined) {
    params.set('limit', String(limit));
  }
  const encoded = params.toString();
  return encoded ? `?${encoded}` : '';
}

// Twenty wraps a record as { data: { person: { id, … } } }.
// Older responses used createPerson. Pull out the actual record either way.
function recordFromBody(body, singularName) {
  if (!body || typeof body !== 'object') {
    return null;
  }
  if (typeof body.id === 'string') {
    return body;
  }

  const data = body.data;
  if (!data || typeof data !== 'object') {
    return null;
  }
  if (data[singularName]) {
    return data[singularName];
  }

  const created = data[`create${capitalize(singularName)}`];
  if (created) {
    return created;
  }
  if (typeof data.id === 'string') {
    return data;
  }
  return null;
}

function safeApiErrorCode(json) {
  if (!json || typeof json !== 'object') {
    return '';
  }
  const nested = json.error && typeof json.error === 'object' ? json.error : {};
  const candidates = [
    nested.code,
    nested.errorCode,
    nested.type,
    json.code,
    json.errorCode,
    json.extensions && json.extensions.code,
  ];
  for (const value of candidates) {
    if (value != null && value !== '' && typeof value !== 'object') {
      return String(value);
    }
  }
  return '';
}

function expectedGot(caseId, step, expected, actual, json) {
  const code = safeApiErrorCode(json);
  const extra = code ? `, error ${code}` : '';
  return `${caseId} step ${step}: expected ${expected}, got ${actual}${extra}`;
}

// List and batch bodies: data.people or data.createPeople.
function recordsFromBody(body, pluralName) {
  if (!body || typeof body !== 'object') {
    return [];
  }
  const data = body.data ?? body;
  if (Array.isArray(data[pluralName])) {
    return data[pluralName];
  }
  const created = data[`create${capitalize(pluralName)}`];
  if (Array.isArray(created)) {
    return created;
  }
  if (Array.isArray(data)) {
    return data;
  }
  return [];
}

async function apiRequest({ method, path, body, auth = true, apiKey }) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    headers.Authorization = `Bearer ${apiKey ?? requireEnv('TWENTY_API_KEY')}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  return { status: response.status, json, text };
}

async function createRecord(resource, body) {
  const response = await apiRequest({
    method: 'POST',
    path: `/rest/${resource.plural}`,
    body,
  });
  const record = recordFromBody(response.json, resource.singular);
  if (record?.id && response.status >= 200 && response.status < 300) {
    trackCreated(resource.plural, record.id);
  }
  return {
    ...response,
    record,
  };
}

async function getRecord(resource, id, options) {
  const response = await apiRequest({
    method: 'GET',
    path: `/rest/${resource.plural}/${id}${queryString(options)}`,
  });
  return {
    ...response,
    record: recordFromBody(response.json, resource.singular),
  };
}

async function listRecords(resource, options) {
  const response = await apiRequest({
    method: 'GET',
    path: `/rest/${resource.plural}${queryString(options)}`,
  });
  return {
    ...response,
    records: recordsFromBody(response.json, resource.plural),
  };
}

async function batchCreateRecords(resource, items) {
  const response = await apiRequest({
    method: 'POST',
    path: `/rest/batch/${resource.plural}`,
    body: items,
  });
  const records = recordsFromBody(response.json, resource.plural);
  if (response.status >= 200 && response.status < 300) {
    for (const record of records) {
      trackCreated(resource.plural, record?.id);
    }
  }
  return {
    ...response,
    records,
  };
}

async function deleteRecord(pluralName, id) {
  if (!id) {
    return { status: 0, json: null, text: '' };
  }
  const response = await apiRequest({ method: 'DELETE', path: `/rest/${pluralName}/${id}` });
  untrackCreated(pluralName, id);
  return response;
}

function restApi(plural, singular) {
  const resource = { plural, singular };
  return {
    create: (body) => createRecord(resource, body),
    get: (id, options) => getRecord(resource, id, options),
    list: (options) => listRecords(resource, options),
    remove: (id) => deleteRecord(plural, id),
    batchCreate: (items) => batchCreateRecords(resource, items),
  };
}

const peopleApi = restApi('people', 'person');
const companiesApi = restApi('companies', 'company');
const opportunitiesApi = restApi('opportunities', 'opportunity');
const tasksApi = restApi('tasks', 'task');
const taskTargetsApi = restApi('taskTargets', 'taskTarget');
const messageCampaignsApi = restApi('messageCampaigns', 'messageCampaign');

async function createTaskTarget(body) {
  const response = await apiRequest({
    method: 'POST',
    path: '/rest/taskTargets',
    body,
  });
  const record = recordFromBody(response.json, 'taskTarget');
  if (record?.id && response.status >= 200 && response.status < 300) {
    trackCreated('taskTargets', record.id);
  }
  return {
    ...response,
    record,
  };
}

module.exports = {
  apiRequest,
  recordFromBody,
  recordsFromBody,
  safeApiErrorCode,
  expectedGot,
  deleteRecord,
  peopleApi,
  companiesApi,
  opportunitiesApi,
  tasksApi,
  taskTargetsApi,
  messageCampaignsApi,
  createTaskTarget,
};
