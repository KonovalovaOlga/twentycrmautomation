// Reads .env. Secrets stay there, not in the tests.

require('dotenv').config();

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env and set your QA credentials.`,
    );
  }
  return value;
}

const HEADLESS = !['0', 'false', 'no'].includes(
  String(process.env.HEADLESS ?? '1').toLowerCase(),
);

module.exports = {
  BASE_URL,
  HEADLESS,
  TWENTY_EMAIL: process.env.TWENTY_EMAIL,
  TWENTY_PASSWORD: process.env.TWENTY_PASSWORD,
  TWENTY_MEMBER_EMAIL: process.env.TWENTY_MEMBER_EMAIL,
  TWENTY_MEMBER_PASSWORD: process.env.TWENTY_MEMBER_PASSWORD,
  TWENTY_API_KEY: process.env.TWENTY_API_KEY,
  requireEnv,
};