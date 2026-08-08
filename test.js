// node test.js
const assert = require('assert');
const { createCalc } = require('./calc.js');

// Feed a key sequence into a fresh calculator, return what the display reads.
function run(keys) {
  const c = createCalc();
  let out = '0';
  for (const k of keys) out = c.press(k);
  return out;
}

const cases = [
  ['add', ['2', '+', '3', '='], '5'],
  ['subtract', ['9', '-', '4', '='], '5'],
  ['multiply', ['6', '*', '7', '='], '42'],
  ['divide', ['8', '/', '2', '='], '4'],
  ['divide by zero', ['5', '/', '0', '='], 'Error'],
  ['chained ops show running total', ['2', '+', '3', '+'], '5'],
  ['chained ops finish', ['2', '+', '3', '+', '4', '='], '9'],
  ['float noise', ['0', '.', '1', '+', '0', '.', '2', '='], '0.3'],
  ['one decimal point only', ['1', '.', '2', '.', '3'], '1.23'],
  ['leading dot becomes 0.', ['.', '5'], '0.5'],
  ['C resets', ['7', '+', '8', 'C'], '0'],
  ['works after error', ['5', '/', '0', '=', 'C', '1', '+', '1', '='], '2'],
  ['works after error without C', ['5', '/', '0', '=', '3', '*', '3', '='], '9'],
  ['sign flip', ['5', '+/-'], '-5'],
  ['negative arithmetic', ['5', '+/-', '+', '2', '='], '-3'],
  ['result feeds next op', ['2', '+', '3', '=', '*', '4', '='], '20'],
  ['no leading zero pileup', ['0', '0', '7'], '7'],
  // last operator pressed wins, it does not fold the displayed value into itself
  ['operator replaces pending operator', ['2', '+', '*', '3', '='], '6'],
  ['same operator twice', ['2', '+', '+', '3', '='], '5'],
  ['minus then times', ['5', '-', '*', '2', '='], '10'],
  ['third operator also wins', ['9', '+', '-', '/', '3', '='], '3'],
  ['swap does not disturb running total', ['2', '+', '3', '+', '*', '4', '='], '20'],
  ['swap after = still starts fresh', ['2', '+', '3', '=', '-', '*', '2', '='], '10'],
  // dispatchtest-29: % divides the shown number by 100
  ['percent divides by a hundred', ['5', '0', '%'], '0.5'],
  ['percent of a pending operand', ['2', '0', '0', '+', '1', '0', '%', '='], '200.1'],
  ['percent twice', ['5', '0', '%', '%'], '0.005'],
  ['percent after error stays error', ['5', '/', '0', '=', '%'], 'Error'],
  // dispatchtest-30: backspace edits the number being typed, nothing else
  ['backspace drops last digit', ['1', '2', '3', 'back'], '12'],
  ['backspace to empty shows zero', ['1', 'back'], '0'],
  ['backspace then typing starts fresh', ['1', 'back', '5'], '5'],
  ['backspace leaves a result alone', ['2', '+', '3', '=', 'back'], '5'],
  ['backspace clears a lone minus too', ['5', '+/-', 'back'], '0'],
  ['backspace after error stays error', ['5', '/', '0', '=', 'back'], 'Error'],
];

// dispatchtest-31: these read the history line, not the display
function runLast(keys) {
  const c = createCalc();
  for (const k of keys) c.press(k);
  return c.last;
}

const historyCases = [
  ['history after a sum', ['2', '+', '3', '='], '2 + 3 = 5'],
  ['nothing in history before =', ['2', '+', '3'], ''],
  ['C clears history', ['2', '+', '3', '=', 'C'], ''],
  ['history keeps the latest only', ['2', '+', '3', '=', '4', '*', '5', '='], '4 * 5 = 20'],
  ['a bare = writes no history', ['9', '='], ''],
  ['an error writes no history', ['5', '/', '0', '='], ''],
];

let failed = 0;
for (const [name, keys, want] of cases) {
  const got = run(keys);
  try {
    assert.strictEqual(got, want);
    console.log(`ok   ${name}  [${keys.join(' ')}] -> ${got}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}  [${keys.join(' ')}] -> ${got} (want ${want})`);
  }
}

for (const [name, keys, want] of historyCases) {
  const got = runLast(keys);
  try {
    assert.strictEqual(got, want);
    console.log(`ok   ${name}  [${keys.join(' ')}] -> history "${got}"`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}  [${keys.join(' ')}] -> history "${got}" (want "${want}")`);
  }
}

const total = cases.length + historyCases.length;
if (failed) {
  console.log(`\n${failed} of ${total} failed`);
  process.exit(1);
}
console.log(`\nok - ${total} passed`);
