/**
 * Configuration of the tests.
 */
module.exports = {
  // Chilean version of the site, where "You send" is in CLP (README, Finding 2).
  // It can be changed without touching the code, e.g. in PowerShell:
  //   $env:BASE_URL="https://www.riamoneytransfer.com/en-us/"; npm test
  BASE_URL: process.env.BASE_URL || 'https://www.riamoneytransfer.com/en-cl/',

  // Maximum time (ms) to wait for an element to appear.
  TIMEOUT: 15000,
};
