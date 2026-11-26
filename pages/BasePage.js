/**
 * BasePage: helpers shared by every page (wait, click, type, accept cookies).
 * The other pages extend this class, so they do not repeat this code.
 */
const { By, Key, until } = require('selenium-webdriver');
const config = require('../config/config');

class BasePage {
  constructor(driver) {
    this.driver = driver;
  }

  /** Waits until the element exists and is visible, and returns it. */
  async find(locator, timeout = config.TIMEOUT) {
    const element = await this.driver.wait(until.elementLocated(locator), timeout);
    await this.driver.wait(until.elementIsVisible(element), timeout);
    return element;
  }

  /** true if the element becomes visible within `timeout` ms, false if not. */
  async isVisible(locator, timeout = 3000) {
    try {
      await this.find(locator, timeout);
      return true;
    } catch (error) {
      return false;
    }
  }

  /** Scrolls the element to the middle of the screen and clicks it. */
  async click(locator) {
    const element = await this.find(locator);
    await this.driver.executeScript('arguments[0].scrollIntoView({ block: "center" });', element);
    try {
      await element.click();
    } catch (error) {
      // If something covers the element (e.g. a banner), click it with JavaScript instead.
      if (error.name !== 'ElementClickInterceptedError') throw error;
      await this.driver.executeScript('arguments[0].click();', element);
    }
  }

  /** Clears the field (Ctrl+A / Cmd+A, then Backspace) and types the text. */
  async type(locator, text) {
    await this.click(locator);
    const element = await this.find(locator);
    const ctrlOrCmd = process.platform === 'darwin' ? Key.COMMAND : Key.CONTROL;
    await element.sendKeys(Key.chord(ctrlOrCmd, 'a'), Key.BACK_SPACE, text);
  }

  async getText(locator) {
    return (await this.find(locator)).getText();
  }

  async getValue(locator) {
    return (await this.find(locator)).getAttribute('value');
  }

  async currentUrl() {
    return this.driver.getCurrentUrl();
  }

  /**
   * Clicks "Accept All" on the cookie banner if it shows up (it can cover other elements).
   * Does nothing when there is no banner.
   */
  async acceptCookies() {
    const acceptButton = By.xpath(
      "//button[normalize-space(.)='Accept All' or @analytics-name='consent-manager-allow-all-cookies']"
    );
    if (!(await this.isVisible(acceptButton))) return;

    await this.click(acceptButton);
    // Wait until the banner is gone, so it does not block the next click.
    await this.driver.wait(async () => !(await this.isVisible(acceptButton, 500)), config.TIMEOUT);
  }
}

module.exports = BasePage;
