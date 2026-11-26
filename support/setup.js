/**
 * Mocha "root hooks": they run before and after EVERY test of every file.
 *   - Before: open a new Chrome (clean: no cookies, no cache).
 *   - After: save a screenshot (OK-... or FALLO-...) and close Chrome.
 * Opening a new browser for each test keeps the tests independent. It also avoids the
 * site's "security verification" page, which showed up when the same browser
 * opened the site several times.
 */
const { createDriver, quitDriver, saveScreenshot } = require('../helpers/driver');

exports.mochaHooks = {
  async beforeEach() {
    await createDriver();
  },

  async afterEach() {
    const result = this.currentTest.state === 'passed' ? 'OK' : 'FALLO';
    const name = this.currentTest.title.replace(/[^a-z0-9]/gi, '_').slice(0, 80);
    await saveScreenshot(`${result}-${name}`);
    await quitDriver();
  },
};
