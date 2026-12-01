// Throw when a case step fails. Use assert for expected vs actual comparisons.

function stepFail(caseId, step, message) {
  throw new Error(`${caseId} step ${step}: ${message}`);
}

async function runStep(caseId, step, detail, fn) {
  try {
    return await fn();
  } catch (error) {
    if (error.message?.startsWith(`${caseId} step`)) {
      throw error;
    }
    stepFail(caseId, step, `${detail} — ${error.message}`);
  }
}

function requireRecord(caseId, step, record, detail = 'record id missing in response') {
  if (!record?.id) {
    stepFail(caseId, step, detail);
  }
  return record.id;
}

module.exports = { stepFail, runStep, requireRecord };