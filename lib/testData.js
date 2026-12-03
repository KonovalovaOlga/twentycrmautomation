// Test names and emails for UI + API.
// Change a prefix here (e.g. person: 'QA Person') and every test plus cleanup
// follow it. Each call adds a unique suffix so two runs do not clash.

const QA_PREFIX = {
  person: 'QA Person',
  company: 'QA Company',
  opportunity: 'QA Opp',
  campaign: 'QA Camp',
  task: 'QA Task',
};

const UNTITLED_PREFIX = 'Untitled';

const QA_EMAIL = {
  personLocal: 'qa.person',
  domain: 'example.com',
};

const QA_MISSING = {
  person: 'QA-no-such-person',
  company: 'QA-no-such-company',
};

const QA_RUN_ID = process.env.QA_RUN_ID || `r${Date.now().toString(36)}`;

let sequence = 0;

function getQaRunId() {
  return QA_RUN_ID;
}

function uniqueSuffix() {
  sequence += 1;
  return `${QA_RUN_ID}-${sequence}`;
}

function labeledName(prefix, label, suffix) {
  return label ? `${prefix} ${label} ${suffix}` : `${prefix} ${suffix}`;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function personApiBody(person, extra = {}) {
  return {
    name: {
      firstName: person.firstName,
      lastName: person.lastName,
    },
    emails: {
      primaryEmail: person.email,
    },
    ...extra,
  };
}

function qaPerson({ label, email, suffix, specialChars, scriptMarkup } = {}) {
  const stamp = suffix ?? uniqueSuffix();
  let fullName = labeledName(QA_PREFIX.person, label, stamp);
  if (specialChars) {
    fullName = `${fullName} "test" <ok>`;
  }
  if (scriptMarkup) {
    fullName = `${fullName} <script>alert(1)</script>`;
  }

  return {
    fullName,
    firstName: QA_PREFIX.person,
    lastName: label ? `${label} ${stamp}` : stamp,
    email:
      email ??
      (label
        ? `${QA_EMAIL.personLocal}.${label.toLowerCase()}.${stamp}@${QA_EMAIL.domain}`
        : `${QA_EMAIL.personLocal}.${stamp}@${QA_EMAIL.domain}`),
  };
}

function qaCompany({ label, suffix } = {}) {
  const stamp = suffix ?? uniqueSuffix();
  return { name: labeledName(QA_PREFIX.company, label, stamp) };
}

function qaOpportunity({ label, suffix } = {}) {
  const stamp = suffix ?? uniqueSuffix();
  return { name: labeledName(QA_PREFIX.opportunity, label, stamp) };
}

function qaCampaign({ label, suffix } = {}) {
  const stamp = suffix ?? uniqueSuffix();
  return { name: labeledName(QA_PREFIX.campaign, label, stamp) };
}

function qaTaskTitle({ label, suffix } = {}) {
  const stamp = suffix ?? uniqueSuffix();
  return labeledName(QA_PREFIX.task, label, stamp);
}

// Names we never create. Keep them different from QA_PREFIX so a leftover
// "QA Person …" record cannot make a "not found" search look green.
function qaMissingName(kind) {
  return `${QA_MISSING[kind]}-${uniqueSuffix()}`;
}

function qaRecordPattern() {
  return new RegExp(escapeRegExp(QA_RUN_ID), 'i');
}

module.exports = {
  QA_PREFIX,
  UNTITLED_PREFIX,
  getQaRunId,
  uniqueSuffix,
  qaPerson,
  personApiBody,
  qaCompany,
  qaOpportunity,
  qaCampaign,
  qaTaskTitle,
  qaMissingName,
  qaRecordPattern,
};
