/**
 * LoginPage: secure.riamoneytransfer.com ("Log in or register") and the
 * country-selection page that "Register" opens.
 * The site gives its fields an `analytics-name` attribute; we use it as selector
 * because it does not change with the language of the page.
 */
const { By, until } = require('selenium-webdriver');
const BasePage = require('./BasePage');
const config = require('../config/config');

const EMAIL_OR_PHONE = By.css('input[analytics-name="login-email-input"]');
const PASSWORD = By.css('input[analytics-name="login-password"]');
const REGISTER = By.css('a[analytics-name="login-register"]');
const COUNTRY_PICKER = By.css('[analytics-name="register-country-input"]');
const CONTINUE_BUTTON = By.css('button[analytics-name="register-country-submit"]');

class LoginPage extends BasePage {
  /** Waits until we are on secure.riamoneytransfer.com and the form is shown. */
  async waitUntilLoaded() {
    await this.driver.wait(until.urlContains('secure.riamoneytransfer.com'), config.TIMEOUT);
    await this.acceptCookies();
    await this.find(EMAIL_OR_PHONE);
  }

  async isEmailOrPhoneVisible() {
    return this.isVisible(EMAIL_OR_PHONE);
  }

  async isPasswordVisible() {
    return this.isVisible(PASSWORD);
  }

  async getPasswordType() {
    return (await this.find(PASSWORD)).getAttribute('type');
  }

  async isRegisterVisible() {
    return this.isVisible(REGISTER);
  }

  async clickRegister() {
    await this.acceptCookies();
    await this.click(REGISTER);
    await this.driver.wait(until.urlContains('/registration'), config.TIMEOUT);
  }

  /** The country-selection page shows a country picker and a Continue button. */
  async isCountrySelectionVisible() {
    return (await this.isVisible(COUNTRY_PICKER)) && (await this.isVisible(CONTINUE_BUTTON));
  }
}

module.exports = LoginPage;
