#!/usr/bin/env node
const { run } = require('../src/cli');

run(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(`\n✖ ${error.message}`);
    process.exitCode = 1;
  }
);
