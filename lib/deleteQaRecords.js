// Leftover records from this Mocha process. Tests delete by id in after().
// This sweep is not a product check: tracked ids first, then this run's label.
// Already-deleted records (HTTP 404/410) are ignored. Other failures are returned.

const { getQaRunId } = require('./testData');
const { snapshotCreated } = require('./createdRecords');
const {
  peopleApi,
  companiesApi,
  opportunitiesApi,
  tasksApi,
  taskTargetsApi,
  messageCampaignsApi,
} = require('./twentyApi');

const DELETE_ORDER = [
  { plural: 'taskTargets', api: taskTargetsApi },
  { plural: 'tasks', api: tasksApi },
  { plural: 'opportunities', api: opportunitiesApi },
  { plural: 'people', api: peopleApi },
  { plural: 'companies', api: companiesApi },
  { plural: 'messageCampaigns', api: messageCampaignsApi },
];

const RUN_LABEL_FILTERS = [
  { plural: 'opportunities', api: opportunitiesApi, filter: (runId) => `name[ilike]:"%${runId}%"` },
  { plural: 'people', api: peopleApi, filter: (runId) => `name.lastName[ilike]:"%${runId}%"` },
  { plural: 'companies', api: companiesApi, filter: (runId) => `name[ilike]:"%${runId}%"` },
  { plural: 'tasks', api: tasksApi, filter: (runId) => `title[ilike]:"%${runId}%"` },
];

function isAlreadyDeleted(status) {
  return status === 404 || status === 410;
}

function isSuccess(status) {
  return status >= 200 && status < 300;
}

function describeFailure(error, response) {
  if (error) {
    return error.message || String(error);
  }
  const body =
    response?.json?.error?.message ||
    response?.json?.message ||
    response?.json?.error ||
    response?.text;
  const detail = body ? String(body).replace(/\s+/g, ' ').trim().slice(0, 200) : '';
  return detail ? `HTTP ${response.status}: ${detail}` : `HTTP ${response.status}`;
}

function pushError(errors, object, id, error, response) {
  errors.push({
    object,
    id: id || '',
    error: describeFailure(error, response),
  });
}

async function removeRecord(api, plural, id, errors) {
  if (!id) {
    return;
  }
  try {
    const response = await api.remove(id);
    if (isSuccess(response.status) || isAlreadyDeleted(response.status)) {
      return;
    }
    pushError(errors, plural, id, null, response);
  } catch (error) {
    pushError(errors, plural, id, error);
  }
}

async function deleteTrackedIds(errors) {
  const remaining = snapshotCreated();
  for (const { plural, api } of DELETE_ORDER) {
    for (const id of remaining[plural] || []) {
      await removeRecord(api, plural, id, errors);
    }
  }
}

async function deleteByRunLabel(errors) {
  const runId = getQaRunId();
  for (const job of RUN_LABEL_FILTERS) {
    let listed;
    try {
      listed = await job.api.list({
        filter: job.filter(runId),
        limit: 100,
        fields: 'id',
      });
    } catch (error) {
      pushError(errors, job.plural, '', error);
      continue;
    }
    if (!isSuccess(listed.status)) {
      pushError(errors, job.plural, '', null, listed);
      continue;
    }
    for (const record of listed.records || []) {
      await removeRecord(job.api, job.plural, record.id, errors);
    }
  }
}

async function deleteLeftoverQaRecords() {
  const errors = [];
  await deleteTrackedIds(errors);
  await deleteByRunLabel(errors);
  return { errors };
}

module.exports = {
  deleteLeftoverQaRecords,
};
