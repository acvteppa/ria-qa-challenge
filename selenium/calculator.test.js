/**
 * Ria Calculator tests.
 * Acceptance criteria: send 25000 CLP to Haiti (HTG) and validate the converted amount.
 *
 * Test 1 is DESIGNED TO FAIL: the page does not let you type letters in the field,
 * so the message never appears (README, Finding 1).
 */
const { expect } = require('chai');
const { getDriver } = require('../helpers/driver');
const { toNumber } = require('../helpers/format');
const CalculatorPage = require('../pages/CalculatorPage');

describe('Ria Calculator (25000 CLP -> Haiti / HTG)', function () {
  let calculator;

  // Before every test: open the calculator page.
  beforeEach(async function () {
    calculator = new CalculatorPage(getDriver());
    await calculator.open();
  });

  it('1) "Amount" shows "Please enter a valid amount" when letters are entered', async function () {
    await calculator.typeAmount('abc');

    const message = await calculator.getErrorMessage();
    expect(message, 'The error message never appeared').to.equal('Please enter a valid amount');
  });

  it('2) "Send to" dropdown lets the user select a country (Haiti / HTG)', async function () {
    await calculator.selectDestination('Haiti', 'HTG');

    expect(await calculator.getSelectedCurrency()).to.equal('HTG');
  });

  // The exchange rate changes every day, so we do not check a fixed amount.
  // We send 25000, then the double (50000), and check that "They receive" is also the double (or more).
  it('3) sends 25000 CLP to Haiti (HTG) and the conversion is recalculated when the amount is updated', async function () {
    await calculator.selectDestination('Haiti', 'HTG');

    // Send 25000 CLP.
    let before = await calculator.getReceivedAmount();
    await calculator.typeAmount('25000');
    const text25000 = await calculator.waitForReceivedAmountToChange(before); // e.g. "3,149.98"
    console.log(`    -> 25000 CLP = ${text25000} HTG`);

    // Send the double: 50000 CLP.
    before = text25000;
    await calculator.typeAmount('50000');
    const text50000 = await calculator.waitForReceivedAmountToChange(before);
    console.log(`    -> 50000 CLP = ${text50000} HTG`);

    const received25000 = toNumber(text25000); // "3,149.98" -> 3149.98
    const received50000 = toNumber(text50000);
    expect(received25000).to.be.above(0);
    // The double (or more). The 0.01 allows for cents rounding.
    expect(received50000).to.be.at.least(received25000 * 2 - 0.01);
  });
});
