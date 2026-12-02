const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { openPage, firstVisible } = require('../lib/visible');
const { searchAnyField, firstHrefContaining } = require('../lib/listActions');

const CREATE_TASK_BUTTON = By.css(
  'button[aria-label="Create Task"], button[aria-label="Add Task"]',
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

  async taskRecordShowsLinkedPerson(personFullName) {
    const widget = By.css('[data-testid="record-fields-widget"]');
    await this.driver.wait(async () => {
      const links = await this.driver.findElements(
        By.css('a[href*="/object/person/"]'),
      );
      for (const link of links) {
        try {
          if (!(await link.isDisplayed())) {
            continue;
          }
          const text = (await link.getText()).replace(/\s+/g, ' ').trim();
          if (text && personFullName.includes(text)) {
            return true;
          }
          if (text === personFullName || personFullName.includes(text)) {
            return true;
          }
        } catch {
          continue;
        }
      }
      try {
        const fieldWidget = await this.driver.findElement(widget);
        return (await fieldWidget.getText()).includes(personFullName);
      } catch {
        return false;
      }
    }, 20000);
    return this.taskRecordShowsLinkedPersonSync(personFullName);
  }

  async taskRecordShowsLinkedPersonSync(personFullName) {
    const links = await this.driver.findElements(
      By.css('a[href*="/object/person/"]'),
    );
    for (const link of links) {
      try {
        if (!(await link.isDisplayed())) {
          continue;
        }
        const text = (await link.getText()).replace(/\s+/g, ' ').trim();
        if (text && (text === personFullName || personFullName.includes(text))) {
          return true;
        }
      } catch {
        continue;
      }
    }
    const widget = await this.driver.findElement(
      By.css('[data-testid="record-fields-widget"]'),
    );
    return (await widget.getText()).includes(personFullName);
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

  async linkedRecordsShow(...names) {
    const widget = await this.driver.findElements(
      By.css('[data-testid="record-fields-widget"]'),
    );
    let text = '';
    for (const block of widget) {
      if (await block.isDisplayed()) {
        text += `\n${await block.getText()}`;
      }
    }
    if (!text) {
      text = await this.driver.findElement(By.css('body')).getText();
    }
    return names.every((name) => text.includes(name));
  }
}

module.exports = { TasksPage };