// Mocha configuration, so `npm test` needs no extra options.
module.exports = {
  require: ['./support/setup.js'], // opens/closes Chrome and takes a screenshot for every test
  timeout: 60000, // max time per test (ms): the live site can be slow
  reporter: 'spec',
};
