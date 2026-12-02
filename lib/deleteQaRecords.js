// Leftover records from this Mocha process. Tests delete by id in after().
// This sweep is not a product check: tracked ids first, then this run's label.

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
  { api: opportunitiesApi, filter: (runId) => `name[ilike]:"%${runId}%"` },
  { api: peopleApi, filter: (runId) => `name.lastName[ilike]:"%${runId}%"` },
  { api: companiesApi, filter: (runId) => `name[ilike]:"%${runId}%"` },
  { api: tasksApi, filter: (runId) => `title[ilike]:"%${runId}%"` },
];

async function removeQuietly(api, id) {
  if (!id) {
    return;
  }
  try {
    await api.remove(id);
  } catch {
    // Already gone or the object is not in this workspace.
  }
}

async function deleteTrackedIds() {
  const remaining = snapshotCreated();
  for (const { plural, api } of DELETE_ORDER) {
    for (const id of remaining[plural] || []) {
      await removeQuietly(api, id);
    }
  }
}

async function deleteByRunLabel() {
  const runId = getQaRunId();
  for (const job of RUN_LABEL_FILTERS) {
    try {
      const listed = await job.api.list({
        filter: job.filter(runId),
        limit: 100,
        fields: 'id',
      });
      for (const record of listed.records || []) {
        await removeQuietly(job.api, record.id);
      }
    } catch {
      // Filter syntax can vary; tracked ids already cover this run's creates.
    }
  }
}

async function deleteLeftoverQaRecords() {
  await deleteTrackedIds();
  await deleteByRunLabel();
}

module.exports = {
  deleteLeftoverQaRecords,
};
