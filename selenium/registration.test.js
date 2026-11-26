/**
 * Registration flow tests (riamoneytransfer.com -> secure.riamoneytransfer.com).
 *   1) "Get Started" lands on secure.riamoneytransfer.com with Register, phone/email and password.
 *   2) Clicking Register redirects the user to the country-selection page.
 *
 * In the page, "Get Started" is now called "Start your transfer" (README, Finding 3).
 */
const { expect } = require('chai');
const { getDriver } = require('../helpers/driver');
const CalculatorPage = require('../pages/CalculatorPage');
const LoginPage = require('../pages/LoginPage');

describe('Registration flow ("Get Started" -> secure.riamoneytransfer.com)', function () {
  let calculator;
  let login;

  // Before every test: open the calculator and click "Start your transfer".
  beforeEach(async function () {
    calculator = new CalculatorPage(getDriver());
    login = new LoginPage(getDriver());
    await calculator.open();
    await calculator.clickStartTransfer();
    await login.waitUntilLoaded();
  });

  it('1) "Get Started" lands on secure.riamoneytransfer.com with Register, phone/email and password', async function () {
    expect(await login.currentUrl()).to.include('secure.riamoneytransfer.com');
    expect(await login.isRegisterVisible(), 'Register should be visible').to.equal(true);
    expect(await login.isEmailOrPhoneVisible(), 'Phone/email field should be visible').to.equal(true);
    expect(await login.isPasswordVisible(), 'Password field should be visible').to.equal(true);
    expect(await login.getPasswordType(), 'Password should be hidden while typing').to.equal('password');
  });

  it('2) clicking Register redirects the user to the country-selection page', async function () {
    await login.clickRegister();

    expect(await login.currentUrl()).to.include('/registration');
    expect(await login.isCountrySelectionVisible(), 'Country picker and Continue button should be visible').to.equal(true);
  });
});
