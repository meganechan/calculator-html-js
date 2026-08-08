// Pocket-calculator logic. No DOM, no eval. Loadable in browser and node.

// ponytail: 12 significant digits kills float noise (0.1+0.2 -> 0.3) and is
// what a real pocket calculator shows. Raise if someone needs more precision.
function format(n) {
  if (!isFinite(n)) return 'Error';
  return String(Number(n.toPrecision(12)));
}

function apply(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? NaN : a / b;
  }
}

function createCalc() {
  var display = '0';
  var acc = null;      // left-hand value
  var op = null;       // pending operator
  var entering = false; // user is typing the current number
  var error = false;
  var last = '';       // the last completed calculation, as text

  function reset() {
    display = '0'; acc = null; op = null; entering = false; error = false; last = '';
  }

  function fold() {
    var cur = Number(display);
    if (op !== null && acc !== null) {
      var r = apply(acc, op, cur);
      if (!isFinite(r)) { display = 'Error'; error = true; acc = null; op = null; entering = false; return; }
      acc = r;
      display = format(r);
    } else {
      acc = cur;
    }
  }

  function press(key) {
    // After an error only C or a fresh digit gets you out.
    if (error) {
      if (key === 'C') { reset(); return display; }
      if (/^[0-9.]$/.test(key)) reset();
      else return display;
    }

    if (/^[0-9]$/.test(key)) {
      if (!entering || display === '0') display = key;
      else display += key;
      entering = true;
    } else if (key === '.') {
      if (!entering) { display = '0.'; entering = true; }
      else if (display.indexOf('.') === -1) display += '.';
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      // ponytail: op pending and nothing typed since = the previous key was an
      // operator, so the last one pressed wins (pocket-calculator rule).
      // op is null after = and C, so those still fold normally.
      if (op !== null && !entering) { op = key; return display; }
      fold();
      if (!error) { op = key; entering = false; }
    } else if (key === '=') {
      // Read the operands before fold() overwrites them; a bare = with nothing
      // pending is not a calculation, so it leaves the history line alone.
      var a = acc, o = op, b = display;
      fold();
      if (!error) {
        if (o !== null && a !== null) last = format(a) + ' ' + o + ' ' + b + ' = ' + display;
        op = null; entering = false; acc = null;
      }
    } else if (key === 'C') {
      reset();
    } else if (key === 'back') {
      // ponytail: edits only the number being typed — a folded result is not a
      // draft, so backspace after = deliberately does nothing.
      if (entering) {
        display = display.slice(0, -1);
        if (display === '' || display === '-') { display = '0'; entering = false; }
      }
    } else if (key === '%') {
      // ponytail: same idiom as +/- — transform the shown number in place and
      // keep `entering` as it was, so `200 + 10 %` still folds to 200.1.
      display = format(Number(display) / 100);
      if (!entering) acc = Number(display);
    } else if (key === '+/-') {
      if (display !== '0' && display !== 'Error') {
        display = display[0] === '-' ? display.slice(1) : '-' + display;
        if (!entering) acc = Number(display);
      }
    }
    return display;
  }

  return {
    press: press,
    get display() { return display; },
    get error() { return error; },
    get last() { return last; }
  };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { createCalc: createCalc, format: format };
