// Welcome screen: Continue → email → password → Sign in.

const { By, until } = require('selenium-webdriver');
const { BASE_URL, TWENTY_EMAIL, TWENTY_PASSWORD } = require('../config');
const { firstVisible } = require('../lib/visible');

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

  async fillPasswordAndSignIn(password) {
    const passwordInput = await this.driver.wait(
      until.elementLocated(PASSWORD_INPUT),
      15000,
    );
    await passwordInput.clear();
    await passwordInput.sendKeys(password);

    const signInButton = await this.driver.wait(
      until.elementLocated(SIGN_IN_BUTTON),
      15000,
    );
    await signInButton.click();
  }

  async signIn() {
    if (await this.isSignedIn()) {
      return;
    }

    if (!TWENTY_EMAIL || !TWENTY_PASSWORD) {
      throw new Error(
        'TWENTY_EMAIL / TWENTY_PASSWORD are missing in .env',
      );
    }

    await this.driver.manage().deleteAllCookies();
    await this.driver.get(`${BASE_URL}/welcome`);
    await this.driver.wait(async () => {
      const buttons = await this.driver.findElements(By.css('button'));
      return buttons.length > 0;
    }, 30000);

    await this.clickContinue();
    await this.fillEmailAndContinue(TWENTY_EMAIL);
    await this.fillPasswordAndSignIn(TWENTY_PASSWORD);

    await this.driver.wait(async () => {
      const url = await this.driver.getCurrentUrl();
      return !url.includes('/welcome');
    }, 30000);

    await this.driver.get(`${BASE_URL}/objects/people`);
    await firstVisible(this.driver, CREATE_PERSON_BUTTON, 30000);
  }
}

module.exports = { LoginForm };