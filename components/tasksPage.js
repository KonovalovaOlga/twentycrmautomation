const { By, until } = require('selenium-webdriver');
const { openPage, firstVisible, clickVisible } = require('../lib/visible');
const { searchAnyField, firstHrefContaining } = require('../lib/listActions');

const CREATE_TASK_BUTTON = By.css(
  'button[aria-label="Create Task"], button[aria-label="Add Task"]',
);
const RELATIONS_FIELD = By.css(
  '[data-testid="record-fields-widget"] [id$="-taskTargets"]',
);
const RELATIONS_LINKS = By.css(
  '[data-testid="record-fields-widget"] [id$="-taskTargets"] a[href*="/object/"]',
);

class TasksPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/tasks', CREATE_TASK_BUTTON);
  }

  async openTaskByTitle(title) {
    await this.open();
    await searchAnyField(this.driver, title, '/object/task/');
    const href = await this.driver.wait(async () => {
      return firstHrefContaining(this.driver, '/object/task/', title);
    }, 15000);
    await this.driver.get(href);
    await this.driver.wait(until.urlContains('/object/task/'), 15000);
  }

  async refreshRelations() {
    await this.driver.navigate().refresh();
    await this.driver.wait(until.urlContains('/object/task/'), 15000);
    await firstVisible(
      this.driver,
      By.css('[data-testid="record-fields-widget"]'),
      15000,
    );
  }

  async openRelationsList() {
    try {
      await clickVisible(this.driver, RELATIONS_FIELD, 15000);
    } catch (error) {
      throw new Error(`Relations list did not open — ${error.message}`);
    }
    try {
      await this.waitUntilRelationsLoaded();
    } catch (error) {
      throw new Error(`Relations list did not load — ${error.message}`);
    }
  }

  async relationsListDidOpen() {
    try {
      await firstVisible(this.driver, RELATIONS_FIELD, 5000);
      return true;
    } catch {
      return false;
    }
  }

  async waitUntilRelationsLoaded() {
    await firstVisible(this.driver, RELATIONS_FIELD, 15000);
    let lastCount = -1;
    let lastChangedAt = Date.now();
    await this.driver.wait(async () => {
      const links = await this.readRelationsLinks();
      if (links.length !== lastCount) {
        lastCount = links.length;
        lastChangedAt = Date.now();
        return false;
      }
      return Date.now() - lastChangedAt >= 400;
    }, 15000);
  }

  async readRelationsLinks() {
    const anchors = await this.driver.findElements(RELATIONS_LINKS);
    const links = [];
    for (const anchor of anchors) {
      try {
        if (!(await anchor.isDisplayed())) {
          continue;
        }
        const href = (await anchor.getAttribute('href')) || '';
        const text = (await anchor.getText()).replace(/\s+/g, ' ').trim();
        links.push({ href, text });
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
      }
    }
    return links;
  }

  relationsMatch(link, { recordId, name, objectType }) {
    const href = String(link.href || '').toLowerCase();
    const text = String(link.text || '').replace(/\s+/g, ' ').trim();
    if (recordId && href.includes(String(recordId).toLowerCase())) {
      if (objectType && !href.includes(`/object/${objectType}/`)) {
        return false;
      }
      return true;
    }
    if (name && text.includes(name)) {
      if (objectType && !href.includes(`/object/${objectType}/`)) {
        return false;
      }
      return true;
    }
    return false;
  }

  async relationsInclude(expected) {
    const links = await this.readRelationsLinks();
    return this.linksInclude(links, expected);
  }

  linksInclude(links, expected) {
    return links.some((link) => this.relationsMatch(link, expected));
  }

  formatRelationsLinks(links) {
    if (!links.length) {
      return 'none';
    }
    const seen = new Set();
    const parts = [];
    for (const link of links) {
      const href = String(link.href || '');
      const key = href.toLowerCase() || String(link.text || '');
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      const type = href.match(/\/object\/([^/]+)\//)?.[1] || 'record';
      const label = link.text || href;
      parts.push(`${type}:${label}`);
    }
    return parts.join(', ') || 'none';
  }

  async openDueDatePicker() {
    const field = await firstVisible(
      this.driver,
      By.css('[data-testid="record-fields-widget"] [id$="-dueAt"]'),
      15000,
    );
    await this.driver.executeScript(
      'arguments[0].scrollIntoView({block: "center"});',
      field,
    );
    await field.click();
    const overlay = await this.driver.wait(async () => {
      const children = await field.findElements(By.css('div, button, input'));
      if (children.length === 0) {
        return false;
      }
      const last = children[children.length - 1];
      try {
        return (await last.isDisplayed()) ? last : false;
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
        return false;
      }
    }, 8000);
    await this.driver.actions().move({ origin: overlay }).click().perform();
    await this.waitForCalendar();
  }

  async waitForCalendar() {
    await this.driver.wait(async () => {
      const header = await this.calendarHeaderText();
      return Boolean(header);
    }, 10000);
  }

  async calendarHeaderText() {
    return this.driver.executeScript(`
      const nodes = [...document.querySelectorAll('div, section, aside')];
      const matches = nodes.filter((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width < 80 || rect.height < 80) {
          return false;
        }
        const text = node.innerText || '';
        return (
          /\\bMo\\b/.test(text) &&
          /\\bSu\\b/.test(text) &&
          /Clear/i.test(text) &&
          text.length < 1500
        );
      });
      if (!matches.length) {
        return '';
      }
      matches.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length);
      return (matches[0].innerText || '').replace(/\\s+/g, ' ').trim();
    `);
  }

  async clickNextMonth() {
    const clicked = await this.driver.executeScript(`
      const nodes = [...document.querySelectorAll('div, section, aside')];
      const matches = nodes.filter((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width < 80 || rect.height < 80) {
          return false;
        }
        const text = node.innerText || '';
        return (
          /\\bMo\\b/.test(text) &&
          /\\bSu\\b/.test(text) &&
          /Clear/i.test(text) &&
          text.length < 1500
        );
      });
      if (!matches.length) {
        return false;
      }
      matches.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length);
      const calendar = matches[0];
      const headerRow = [...calendar.querySelectorAll('div')].find((row) => {
        const text = row.innerText || '';
        return /AM|PM/.test(text) && row.querySelectorAll('button').length >= 2;
      });
      const rowButtons = headerRow
        ? [...headerRow.querySelectorAll('button')]
        : [...calendar.querySelectorAll('button')];
      const labeled = rowButtons.find((button) =>
        /next|increase month/i.test(
          (button.getAttribute('aria-label') || '') +
            (button.getAttribute('title') || ''),
        ),
      );
      const target = labeled || rowButtons[rowButtons.length - 1];
      if (!target) {
        return false;
      }
      target.click();
      return true;
    `);
    if (!clicked) {
      throw new Error('Next-month control is missing from the calendar');
    }
  }

  async waitForCalendarHeader(expected) {
    await this.driver.wait(async () => {
      const header = await this.calendarHeaderText();
      return header.includes(expected);
    }, 8000);
  }
}

module.exports = { TasksPage };
