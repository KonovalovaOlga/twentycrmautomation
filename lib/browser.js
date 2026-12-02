// One Chrome window for all UI tests. We log in once and reuse it
// so every test does not spend a minute on the welcome screen.
// After a failed shared-session test, the next getDriver() starts a new
// signed-in Chrome instead of trying to recover Welcome on the dead window.

const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { LoginForm } = require('../components/loginForm');
const { HEADLESS } = require('../config');
const {
  captureFailureScreenshot,
  getCurrentRunnable,
  isUiRunnable,
} = require('./screenshots');

let driver;
let replaceSharedSession = false;
const liveDrivers = [];

function registerDriver(instance) {
  if (!instance) {
    return;
  }
  const index = liveDrivers.indexOf(instance);
  if (index >= 0) {
    liveDrivers.splice(index, 1);
  }
  liveDrivers.push(instance);
}

function unregisterDriver(instance) {
  const index = liveDrivers.indexOf(instance);
  if (index >= 0) {
    liveDrivers.splice(index, 1);
  }
}

function getActiveDriver() {
  return liveDrivers[liveDrivers.length - 1] || null;
}

function getSharedDriver() {
  return driver || null;
}

function markSharedSessionUnhealthy() {
  replaceSharedSession = true;
}

async function screenshotBeforeClose(instance) {
  const runnable = getCurrentRunnable();
  if (!isUiRunnable(runnable) || !instance) {
    return;
  }
  await captureFailureScreenshot(instance, runnable);
}

async function discardSharedDriver() {
  const instance = driver;
  driver = null;
  replaceSharedSession = false;
  if (!instance) {
    return;
  }
  unregisterDriver(instance);
  await instance.quit().catch(() => {});
}

async function buildDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1440,1000');
  options.addArguments('--disable-notifications');
  options.excludeSwitches('enable-automation');
  if (HEADLESS) {
    options.addArguments('--headless=new');
  }
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function startSignedInSession() {
  driver = await buildDriver();
  registerDriver(driver);
  const login = new LoginForm(driver);
  try {
    await login.signInFresh();
  } catch (error) {
    await screenshotBeforeClose(driver);
    await discardSharedDriver();
    throw error;
  }
  return driver;
}

async function getDriver() {
  if (replaceSharedSession) {
    await discardSharedDriver();
  }

  if (driver) {
    registerDriver(driver);
    return driver;
  }

  return startSignedInSession();
}

async function closeDriver() {
  await discardSharedDriver();
}

// Extra window for login/guest flows. Does not replace the shared UI session.
async function createDriver() {
  if (replaceSharedSession) {
    await discardSharedDriver();
  }
  const instance = await buildDriver();
  registerDriver(instance);
  return instance;
}

async function quitDriver(instance) {
  if (!instance) {
    return;
  }
  unregisterDriver(instance);
  if (instance === driver) {
    driver = null;
    replaceSharedSession = false;
  }
  await instance.quit();
}

module.exports = {
  getDriver,
  closeDriver,
  createDriver,
  quitDriver,
  getActiveDriver,
  getSharedDriver,
  markSharedSessionUnhealthy,
};
