/**
 * CalculatorPage: the Ria calculator on riamoneytransfer.com.
 * All the selectors of the calculator live here. If the site changes,
 * inspect the element (F12) and fix the selector in this file only.
 */
const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');
const config = require('../config/config');

const AMOUNT_SEND = By.id('amount-from'); // "You send"
const AMOUNT_RECEIVE = By.id('amount-to'); // "They receive"
const AMOUNT_ERROR = By.id('amount-error'); // error message under "You send"
const DESTINATION_BUTTON = By.css('[aria-label="Select Destination"]'); // opens the "They receive" dropdown
const DESTINATION_SEARCH = By.css('[data-slot="dialog-content"] input[type="search"]');
// Exchange rate row, e.g. "1 CLP = 0.125962 HTG". The last part shows the selected currency.
const RATE = By.xpath("//*[@id='rate-title']/following-sibling::div/span[last()]");
// In the brief this button is called "Get Started".
const START_TRANSFER = By.xpath("//a[normalize-space(.)='Start your transfer']");

/** An option of the dropdown, by its text (a country like "Haiti" or a currency like "HTG"). */
function option(text) {
  return By.xpath(`//button[@role='option'][.//*[normalize-space(text())='${text}']]`);
}

class CalculatorPage extends BasePage {
  async open() {
    await this.driver.get(config.BASE_URL);
    await this.acceptCookies();
    await this.find(AMOUNT_SEND);
  }

  async typeAmount(amount) {
    await this.type(AMOUNT_SEND, amount);
  }

  /** Text of the error message under "You send", or null if no message appears. */
  async getErrorMessage() {
    if (await this.isVisible(AMOUNT_ERROR, 5000)) {
      return this.getText(AMOUNT_ERROR);
    }
    return null;
  }

  async getReceivedAmount() {
    return this.getValue(AMOUNT_RECEIVE);
  }

  /** "They receive" is recalculated after a moment: wait until it changes and return it. */
  async waitForReceivedAmountToChange(previousValue) {
    await this.driver.wait(
      async () => {
        const value = await this.getReceivedAmount();
        return value !== '' && value !== previousValue;
      },
      config.TIMEOUT,
      `"They receive" never changed from "${previousValue}"`
    );
    return this.getReceivedAmount();
  }

  /** Currency shown in the exchange rate, e.g. "HTG". */
  async getSelectedCurrency() {
    const rateText = await this.getText(RATE); // e.g. "0.125962 HTG"
    return rateText.split(' ').pop();
  }

  /** Opens "They receive", searches the country and selects it with its currency. */
  async selectDestination(country, currency) {
    const receivedBefore = await this.getReceivedAmount();
    await this.click(DESTINATION_BUTTON);

    // If the country is not in the list, fail and show which countries ARE listed.
    const listedCountries = await this.getListedCountries();
    await this.type(DESTINATION_SEARCH, country);
    if (!(await this.isVisible(option(country), 5000))) {
      throw new Error(`"${country}" is not in the list. Countries listed: ${listedCountries.join(', ')}`);
    }
    await this.click(option(country));

    // Some countries (like Haiti) then ask for the currency; others close the dropdown directly.
    if (await this.isVisible(option(currency))) {
      await this.click(option(currency)).catch(() => {}); // it may have closed on its own already
    }

    // Wait until the page shows the new currency and recalculates "They receive".
    await this.driver.wait(async () => (await this.getSelectedCurrency()) === currency, config.TIMEOUT);
    await this.waitForReceivedAmountToChange(receivedBefore);
  }

  /** Country names currently shown in the dropdown (read in one go, because the list re-renders). */
  async getListedCountries() {
    await this.find(By.css('[data-slot="dialog-content"] button[role="option"]'));
    return this.driver.executeScript(
      `return [...document.querySelectorAll('[data-slot="dialog-content"] button[role="option"]')]
         .map((button) => button.innerText.split('\\n')[0]);`
    );
  }

  async clickStartTransfer() {
    await this.click(START_TRANSFER);
  }
}

module.exports = CalculatorPage;
