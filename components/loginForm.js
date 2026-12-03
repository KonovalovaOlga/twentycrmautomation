// Welcome screen: Continue → email → password → Sign in.

const { By, until } = require('selenium-webdriver');
const { BASE_URL, TWENTY_EMAIL, TWENTY_PASSWORD } = require('../config');
const { firstVisible, clickVisible } = require('../lib/visible');
const { stepFail } = require('../lib/stepFail');

const CREATE_PERSON_BUTTON = By.css('button[aria-label="Create Person"]');
const EMAIL_INPUT = By.css('input[placeholder="Email"], input[type="email"]');
const PASSWORD_INPUT = By.css('input[type="password"]');
const CONTINUE_BUTTON = By.xpath("//button[contains(.,'Continue')]");
const SIGN_IN_BUTTON = By.xpath("//button[contains(.,'Sign in')]");

class LoginForm {
  constructor(driver) {
    this.driver = driver;
  }

  async waitForAuthState(timeoutMs) {
    return this.driver.wait(async () => {
      const url = await this.driver.getCurrentUrl();
      if (url.includes('/welcome')) {
        return 'guest';
      }
      const buttons = await this.driver.findElements(CREATE_PERSON_BUTTON);
      for (const button of buttons) {
        if (await button.isDisplayed()) {
          return 'signed';
        }
      }
      return null;
    }, timeoutMs);
  }

  async isSignedIn() {
    // Unauthenticated /objects/people can land on /welcome with a hidden Continue;
    // probe via /welcome redirect instead, then confirm on People when signed in.
    await this.driver.get(`${BASE_URL}/welcome`);
  const afterWelcomeUrl = await this.driver.getCurrentUrl();
    if (afterWelcomeUrl.includes('/welcome')) {
      return false;
    }

    await this.driver.get(`${BASE_URL}/objects/people`);

    try {
      const state = await this.waitForAuthState(20000);
      return state === 'signed';
    } catch {
      await this.driver.navigate().refresh();
      const state = await this.waitForAuthState(20000);
      return state === 'signed';
    }
  }

  async clickContinue() {
    const button = await this.driver.wait(
      until.elementLocated(CONTINUE_BUTTON),
      15000,
    );
    await this.driver.wait(until.elementIsEnabled(button), 10000);
    await button.click();
  }

  async fillEmailAndContinue(email) {
    const emailInput = await this.driver.wait(
      until.elementLocated(EMAIL_INPUT),
      15000,
    );
    await emailInput.clear();
    await emailInput.sendKeys(email);
    await this.clickContinue();
  }

  async fillPassword(password) {
    const passwordInput = await this.driver.wait(
      until.elementLocated(PASSWORD_INPUT),
      15000,
    );
    await passwordInput.clear();
    if (password) {
      await passwordInput.sendKeys(password);
    }
    return passwordInput;
  }

  async pastePassword(password) {
    const passwordInput = await this.driver.wait(
      until.elementLocated(PASSWORD_INPUT),
      15000,
    );
    await passwordInput.click();
    await passwordInput.clear();
    await this.driver.executeScript(
      `
      const el = arguments[0];
      const text = arguments[1];
      el.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', text);
      el.dispatchEvent(new ClipboardEvent('paste', {
        clipboardData: dt,
        bubbles: true,
        cancelable: true,
      }));
      if (!el.value) {
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value',
        ).set;
        setter.call(el, text);
        el.dispatchEvent(new InputEvent('input', {
          bubbles: true,
          inputType: 'insertFromPaste',
          data: text,
        }));
      }
      `,
      passwordInput,
      password,
    );
    return passwordInput;
  }

  async fillPasswordAndSignIn(password) {
    await this.fillPassword(password);
    const signInButton = await this.driver.wait(
      until.elementLocated(SIGN_IN_BUTTON),
      15000,
    );
    await signInButton.click();
  }

  async submitSignInIfShown() {
    const buttons = await this.driver.findElements(SIGN_IN_BUTTON);
    for (const button of buttons) {
      if (await button.isDisplayed()) {
        await button.click();
        return true;
      }
    }
    return false;
  }

  async welcomeToPasswordStep(caseId, email, { freshSession = true } = {}) {
    if (freshSession) {
      await this.driver.manage().deleteAllCookies();
    }
    await this.driver.get(`${BASE_URL}/welcome`);
    try {
      await firstVisible(this.driver, CONTINUE_BUTTON, 15000);
    } catch {
      stepFail(caseId, 1, 'Welcome screen with Continue not shown');
    }
    await this.clickContinue();
    try {
      await this.driver.wait(until.elementLocated(EMAIL_INPUT), 15000);
    } catch {
      stepFail(caseId, 2, 'email field not shown after Continue');
    }
    const emailInput = await this.driver.wait(
      until.elementLocated(EMAIL_INPUT),
      15000,
    );
    await emailInput.clear();
    await emailInput.sendKeys(email);
    await this.clickContinue();
    try {
      await this.driver.wait(until.elementLocated(PASSWORD_INPUT), 15000);
    } catch {
      stepFail(caseId, 3, 'password field not shown after email Continue');
    }
  }

  async assertSignInBlocked(caseId, step) {
    await this.driver.get(`${BASE_URL}/objects/people`);
    const state = await this.waitForAuthState(15000);
    if (state === 'signed' || (await this.isCreatePersonAvailable())) {
      stepFail(caseId, step, 'sign-in should be blocked; People is available');
    }
  }

  async signInThroughWelcome(caseId, email, password, { freshSession = true } = {}) {
    if (freshSession) {
      await this.driver.manage().deleteAllCookies();
    }

    await this.driver.get(`${BASE_URL}/welcome`);
    try {
      await firstVisible(this.driver, CONTINUE_BUTTON, 15000);
    } catch {
      await this.driver.navigate().refresh();
      try {
        await firstVisible(this.driver, CONTINUE_BUTTON, 25000);
      } catch {
        stepFail(caseId, 1, 'Welcome screen with Continue not shown');
      }
    }

    await this.clickContinue();
    try {
      await this.driver.wait(until.elementLocated(EMAIL_INPUT), 15000);
    } catch {
      stepFail(caseId, 2, 'email field not shown after Continue');
    }

    await this.fillEmailAndContinue(email);
    try {
      await this.driver.wait(until.elementLocated(PASSWORD_INPUT), 15000);
    } catch {
      stepFail(caseId, 3, 'password field not shown after email Continue');
    }

    await this.fillPasswordAndSignIn(password);
    try {
      await this.driver.wait(async () => {
        const url = await this.driver.getCurrentUrl();
        return !url.includes('/welcome');
      }, 30000);
    } catch {
      stepFail(caseId, 4, 'still on /welcome after Sign in');
    }
  }

  async signInFromWelcome(email, password, { freshSession = true } = {}) {
    await this.signInThroughWelcome('login', email, password, { freshSession });
    await this.driver.get(`${BASE_URL}/objects/people`);
    await firstVisible(this.driver, CREATE_PERSON_BUTTON, 30000);
  }

  async signInWithCredentials(email, password, options) {
    return this.signInFromWelcome(email, password, options);
  }

  async signInFresh() {
    if (!TWENTY_EMAIL || !TWENTY_PASSWORD) {
      throw new Error(
        'TWENTY_EMAIL / TWENTY_PASSWORD are missing in .env',
      );
    }
    await this.signInFromWelcome(TWENTY_EMAIL, TWENTY_PASSWORD);
  }

  async signIn() {
    if (await this.isSignedIn()) {
      return;
    }

    await this.signInFresh();
  }

  async isCreatePersonAvailable() {
    const buttons = await this.driver.findElements(CREATE_PERSON_BUTTON);
    for (const button of buttons) {
      if (await button.isDisplayed()) {
        return true;
      }
    }
    return false;
  }

  async signOut() {
    const logout = By.xpath(
      "//*[self::a or self::button][normalize-space()='Logout' or normalize-space()='Sign out' or contains(normalize-space(),'Log out')]",
    );
    await this.driver.get(`${BASE_URL}/settings`);
    await clickVisible(this.driver, logout, 15000);

    await this.driver.wait(async () => {
      const url = await this.driver.getCurrentUrl();
      return url.includes('/welcome');
    }, 20000);
  }
}

module.exports = { LoginForm, CREATE_PERSON_BUTTON };