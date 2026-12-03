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
}

module.exports = { TasksPage };
