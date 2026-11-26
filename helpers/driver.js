/**
 * Opens and closes Chrome, and takes screenshots.
 * A new Chrome is opened before EVERY test and closed after it (see support/setup.js).
 */
const { Builder } = require('selenium-webdriver');
const fs = require('fs');
const path = require('path');

const SCREENSHOTS_FOLDER = path.join(__dirname, '..', 'screenshots');
let driver = null;

async function createDriver() {
  driver = await new Builder().forBrowser('chrome').build();
  await driver.manage().window().setRect({ width: 1280, height: 1000 });
}

function getDriver() {
  return driver;
}

async function quitDriver() {
  if (driver) {
    await driver.quit();
    driver = null;
  }
}

/** Saves a screenshot in /screenshots, e.g. "OK-1__test_name-2026-11-26T10-00-00-000Z.png". */
async function saveScreenshot(name) {
  fs.mkdirSync(SCREENSHOTS_FOLDER, { recursive: true });
  const date = new Date().toISOString().replace(/[:.]/g, '-');
  const image = await driver.takeScreenshot();
  fs.writeFileSync(path.join(SCREENSHOTS_FOLDER, `${name}-${date}.png`), image, 'base64');
}

module.exports = { createDriver, getDriver, quitDriver, saveScreenshot };
