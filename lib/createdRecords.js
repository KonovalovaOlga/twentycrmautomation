// IDs created during this Mocha process. Tests delete by id in after().
// Leftover sweep in mochaHooks uses this list, then the run label.

const tracked = {
  taskTargets: new Set(),
  tasks: new Set(),
  opportunities: new Set(),
  people: new Set(),
  companies: new Set(),
  messageCampaigns: new Set(),
};

function trackCreated(plural, id) {
  if (!id || !tracked[plural]) {
    return;
  }
  tracked[plural].add(id);
}

function untrackCreated(plural, id) {
  if (!id || !tracked[plural]) {
    return;
  }
  tracked[plural].delete(id);
}

function snapshotCreated() {
  const copy = {};
  for (const [plural, ids] of Object.entries(tracked)) {
    copy[plural] = [...ids];
  }
  return copy;
}

function parseObjectId(url, singular) {
  if (!url || !singular) {
    return null;
  }
  const match = String(url).match(
    new RegExp(`/object/${singular}/([0-9a-fA-F-]{36})`),
  );
  return match ? match[1] : null;
}

module.exports = {
  trackCreated,
  untrackCreated,
  snapshotCreated,
  parseObjectId,
};
