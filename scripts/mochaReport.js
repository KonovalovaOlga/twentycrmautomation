// Mocha reporter: keep Spec output in the terminal, then write reports/.

const Spec = require('mocha/lib/reporters/spec');
const { recordMochaRun } = require('./reportLib');
const { setCurrentRunnable } = require('../lib/screenshots');

class MochaReport extends Spec {
  constructor(runner, options) {
    const chunks = [];
    const origOut = process.stdout.write.bind(process.stdout);
    const origErr = process.stderr.write.bind(process.stderr);
    const capture = (original) =>
      function write(chunk, encoding, callback) {
        const text =
          typeof chunk === 'string' ? chunk : chunk.toString(encoding);
        chunks.push(text);
        return original(chunk, encoding, callback);
      };

    process.stdout.write = capture(origOut);
    process.stderr.write = capture(origErr);

    super(runner, options);

    const tests = [];
    runner.on('hook', (hook) => {
      setCurrentRunnable(hook);
    });
    runner.on('test', (test) => {
      setCurrentRunnable(test);
    });
    runner.on('pass', (test) => {
      tests.push({ state: 'passed', test });
    });
    runner.on('fail', (test, err) => {
      tests.push({ state: 'failed', test, err });
    });
    runner.on('pending', (test) => {
      tests.push({ state: 'pending', test });
    });

    runner.once('end', () => {
      process.stdout.write = origOut;
      process.stderr.write = origErr;
      try {
        recordMochaRun({
          stats: this.stats,
          tests,
          output: chunks.join(''),
        });
        origOut('Wrote reports/report.md and reports/report.log\n');
      } catch (error) {
        origErr(`Could not write the test report: ${error.message}\n`);
      }
    });
  }
}

module.exports = MochaReport;
