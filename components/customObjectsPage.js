// QA Projects table: empty Next Steps cell → task picker → + Add New.

const { By, Key, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible, firstDisplayedWithText } = require('../lib/visible');
const { FORM_CREATE_BUTTON, fillName, submitCreateForm } = require('../lib/listActions');
const { parseObjectId, trackCreated } = require('../lib/createdRecords');

const TABLE_ROW = By.css('[data-testid^="row-id-"]');
const PICKER_SEARCH = By.css('input[placeholder="Search"]');
const PICKER_ADD_NEW = By.css('button[data-dropdown-item]');

class CustomObjectsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async openTable(path) {
    const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;
    await this.driver.get(url);
    await firstVisible(this.driver, TABLE_ROW, 20000);
  }

  async locateRelationCell(recordName, fieldLabel) {
    return this.driver.executeScript(
      `
      const recordName = arguments[0];
      const fieldLabel = arguments[1];
      const normalize = (value) =>
        String(value || '')
          .replace(/\\s+/g, ' ')
          .trim()
          .replace(/[.…]+$/g, '');
      const wanted = normalize(fieldLabel);
      const labelsMatch = (value) => {
        const text = normalize(value);
        if (!text) {
          return false;
        }
        return (
          text === wanted ||
          wanted.startsWith(text) ||
          text.startsWith(wanted)
        );
      };
      const headerCells = [...document.querySelectorAll('[class*="record-table-column-field-"]')].filter(
        (el) =>
          !el.closest('[data-testid^="row-id-"]') &&
          [...el.classList].some((name) => /^record-table-column-field-\\d+$/.test(name)),
      );
      const headerTexts = headerCells.map((el) =>
        (el.innerText || '').replace(/\\s+/g, ' ').trim(),
      );
      const headerCell = headerCells.find((el) => {
        const button = el.querySelector('button');
        return (
          labelsMatch(el.innerText) ||
          (button &&
            (labelsMatch(button.innerText) ||
              labelsMatch(button.getAttribute('aria-label')) ||
              labelsMatch(button.getAttribute('title'))))
        );
      });
      const rows = [...document.querySelectorAll('[data-testid^="row-id-"]')];
      const row = rows.find((candidate) =>
        (candidate.innerText || '').includes(recordName),
      );
      if (!row) {
        return { status: 'missing-row', headerTexts };
      }
      if (!headerCell) {
        return { status: 'missing-header', headerTexts };
      }
      const colClass = [...headerCell.classList].find((name) =>
        /^record-table-column-field-\\d+$/.test(name),
      );
      const fieldCell = colClass ? row.querySelector('.' + colClass) : null;
      if (!fieldCell) {
        return { status: 'missing-cell', headerTexts, colClass };
      }
      return {
        status: 'ok',
        headerTexts,
        colClass,
        cellText: (fieldCell.innerText || '').replace(/\\s+/g, ' ').trim(),
      };
      `,
      recordName,
      fieldLabel,
    );
  }

  async clickEmptyRelationCell(recordName, fieldLabel) {
    const located = await this.driver.wait(async () => {
      const result = await this.locateRelationCell(recordName, fieldLabel);
      return result && result.status !== 'missing-row' ? result : false;
    }, 15000);

    if (located.status === 'missing-header') {
      throw new Error(
        `Column "${fieldLabel}" is not in the table (headers: ${located.headerTexts.join(', ') || 'none'})`,
      );
    }
    if (located.status === 'missing-cell') {
      throw new Error(`Column "${fieldLabel}" is not in the "${recordName}" row`);
    }
    if (located.status !== 'ok') {
      throw new Error(`QA record "${recordName}" is not in the table`);
    }

    const cell = await this.driver.executeScript(
      `
      const recordName = arguments[0];
      const colClass = arguments[1];
      const rows = [...document.querySelectorAll('[data-testid^="row-id-"]')];
      const row = rows.find((candidate) =>
        (candidate.innerText || '').includes(recordName),
      );
      const fieldCell = row && row.querySelector('.' + colClass);
      return (
        fieldCell &&
        (fieldCell.querySelector('[data-testid="editable-cell-display-mode"]') ||
          fieldCell)
      );
      `,
      recordName,
      located.colClass,
    );
    if (!cell) {
      throw new Error(`Column "${fieldLabel}" is not in the "${recordName}" row`);
    }

    await this.driver.executeScript(
      'arguments[0].scrollIntoView({block: "center", inline: "center"});',
      cell,
    );
    await this.pointerClick(cell);
  }

  async pointerClick(element) {
    await this.driver.executeScript(
      `
      const target = arguments[0];
      const box = target.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const opts = {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: x,
        clientY: y,
        pointerId: 1,
        buttons: 1,
      };
      target.dispatchEvent(new PointerEvent('pointerdown', opts));
      target.dispatchEvent(new MouseEvent('mousedown', opts));
      target.dispatchEvent(new PointerEvent('pointerup', opts));
      target.dispatchEvent(new MouseEvent('mouseup', opts));
      target.dispatchEvent(new MouseEvent('click', opts));
      `,
      element,
    );
  }

  async taskPickerIsOpen() {
    try {
      await firstVisible(this.driver, PICKER_SEARCH, 8000);
      await firstDisplayedWithText(this.driver, PICKER_ADD_NEW, 'Add New', 5000);
      return true;
    } catch {
      return false;
    }
  }

  async clickAddNewInPicker() {
    const addNew = await firstDisplayedWithText(
      this.driver,
      PICKER_ADD_NEW,
      'Add New',
      10000,
    );
    await addNew.click();
  }

  async taskFormIsOpen() {
    try {
      await firstVisible(this.driver, FORM_CREATE_BUTTON, 8000);
      return true;
    } catch {
      return false;
    }
  }

  async createTaskFromForm(title) {
    await fillName(this.driver, title);
    await submitCreateForm(this.driver);
    const fromUrl = parseObjectId(await this.driver.getCurrentUrl(), 'task');
    if (fromUrl) {
      trackCreated('tasks', fromUrl);
      return fromUrl;
    }
    return '';
  }

  async relationShowsTask(recordName, fieldLabel, taskTitle) {
    const located = await this.locateRelationCell(recordName, fieldLabel);
    return String(located.cellText || '').includes(taskTitle);
  }

  async waitRelationShowsTask(recordName, fieldLabel, taskTitle, timeoutMs = 15000) {
    await this.driver.wait(
      async () => this.relationShowsTask(recordName, fieldLabel, taskTitle),
      timeoutMs,
    );
  }

  async reloadTable(path) {
    await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    await this.openTable(path);
    await this.driver.wait(until.elementLocated(TABLE_ROW), 20000);
  }
}

module.exports = { CustomObjectsPage };
