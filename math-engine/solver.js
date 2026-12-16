const TOKEN_PATTERN = /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z])|(\+|-|\*|\/|\(|\)|=))/y;

function tokenize(input) {
  const tokens = [];
  let offset = 0;

  while (offset < input.length) {
    if (/\s/.test(input[offset])) {
      offset += 1;
      continue;
    }
    TOKEN_PATTERN.lastIndex = offset;
    const match = TOKEN_PATTERN.exec(input);
    if (!match) {
      throw new Error(`Tanınmayan karakter: “${input[offset]}”`);
    }

    offset = TOKEN_PATTERN.lastIndex;
    if (match[1] !== undefined) {
      tokens.push({ type: 'number', value: Number(match[1]), text: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'variable', value: match[2].toLowerCase(), text: match[2] });
    } else {
      tokens.push({ type: match[3], value: match[3], text: match[3] });
    }
  }

  return tokens;
}

// Her ifade a*x + b biçiminde temsil edilir. Örneğin 2x + 3 -> { a: 2, b: 3 }.
function add(left, right) {
  return { a: left.a + right.a, b: left.b + right.b };
}

function subtract(left, right) {
  return { a: left.a - right.a, b: left.b - right.b };
}

function multiply(left, right) {
  if (left.a !== 0 && right.a !== 0) {
    throw new Error('Bu ilk sürüm yalnızca doğrusal denklemleri çözer; x ile x çarpılamaz.');
  }
  return {
    a: left.a * right.b + right.a * left.b,
    b: left.b * right.b,
  };
}

function divide(left, right) {
  if (right.a !== 0) {
    throw new Error('Değişken içeren bir ifadeye bölme bu ilk sürümde desteklenmiyor.');
  }
  if (right.b === 0) {
    throw new Error('Sıfıra bölme yapılamaz.');
  }
  return { a: left.a / right.b, b: left.b / right.b };
}

function parseExpression(tokens) {
  let cursor = 0;

  function peek() {
    return tokens[cursor];
  }

  function parsePrimary() {
    const token = peek();
    if (!token) throw new Error('İfade bekleniyordu.');

    if (token.type === '+') {
      cursor += 1;
      return parsePrimary();
    }
    if (token.type === '-') {
      cursor += 1;
      const value = parsePrimary();
      return { a: -value.a, b: -value.b };
    }
    if (token.type === 'number') {
      cursor += 1;
      return { a: 0, b: token.value };
    }
    if (token.type === 'variable') {
      cursor += 1;
      return { a: 1, b: 0 };
    }
    if (token.type === '(') {
      cursor += 1;
      const value = parseSum();
      if (peek()?.type !== ')') throw new Error('Kapanmayan parantez var.');
      cursor += 1;
      return value;
    }
    throw new Error(`İfade bekleniyordu; “${token.text}” bulundu.`);
  }

  function startsPrimary(token) {
    return token && ['number', 'variable', '('].includes(token.type);
  }

  function parseProduct() {
    let value = parsePrimary();

    while (peek()) {
      const operator = peek();
      if (operator.type === '*' || operator.type === '/') {
        cursor += 1;
        const next = parsePrimary();
        value = operator.type === '*' ? multiply(value, next) : divide(value, next);
      } else if (startsPrimary(operator)) {
        // 2x ve 3(x + 1) gibi örtük çarpımları destekle.
        value = multiply(value, parsePrimary());
      } else {
        break;
      }
    }
    return value;
  }

  function parseSum() {
    let value = parseProduct();
    while (peek()?.type === '+' || peek()?.type === '-') {
      const operator = peek().type;
      cursor += 1;
      const next = parseProduct();
      value = operator === '+' ? add(value, next) : subtract(value, next);
    }
    return value;
  }

  const result = parseSum();
  if (cursor < tokens.length) {
    throw new Error(`Beklenmeyen ifade: “${tokens[cursor].text}”.`);
  }
  return result;
}

function formatNumber(value) {
  if (Object.is(value, -0) || Math.abs(value) < 1e-12) return '0';
  return Number(value.toPrecision(10)).toString();
}

function formatLinear(a, b, variable) {
  const parts = [];
  if (a !== 0) {
    const absCoefficient = Math.abs(a);
    const coefficient = absCoefficient === 1 ? '' : formatNumber(absCoefficient);
    parts.push(`${a < 0 ? '-' : ''}${coefficient}${variable}`);
  }
  if (b !== 0 || parts.length === 0) {
    const constant = formatNumber(Math.abs(b));
    if (parts.length === 0) parts.push(`${b < 0 ? '-' : ''}${constant}`);
    else parts.push(`${b < 0 ? '-' : '+'} ${constant}`);
  }
  return parts.join(' ');
}

/** Solve a one-variable linear equation without eval, AI, or third-party libraries. */
export function solveLinearEquation(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new Error('Çözmek için bir denklem yaz. Örnek: 2x + 3 = 11');
  }

  const tokens = tokenize(input.trim());
  const variables = [...new Set(tokens.filter((token) => token.type === 'variable').map((token) => token.value))];
  if (variables.length > 1) {
    throw new Error('Bu ilk sürüm bir seferde yalnızca tek değişken çözer.');
  }

  const equalityIndexes = tokens
    .map((token, index) => token.type === '=' ? index : -1)
    .filter((index) => index !== -1);

  if (equalityIndexes.length !== 1) {
    throw new Error('Denklemde tam olarak bir tane “=” işareti olmalı.');
  }

  const equalityIndex = equalityIndexes[0];
  const leftTokens = tokens.slice(0, equalityIndex);
  const rightTokens = tokens.slice(equalityIndex + 1);
  if (!leftTokens.length || !rightTokens.length) {
    throw new Error('“=” işaretinin iki tarafına da ifade yazılmalı.');
  }

  const left = parseExpression(leftTokens);
  const right = parseExpression(rightTokens);
  const coefficient = left.a - right.a;
  const constant = right.b - left.b;
  const variableToken = tokens.find((token) => token.type === 'variable');
  const variable = variableToken?.value ?? 'x';
  const steps = [
    `Denklem: ${input.trim()}`,
    `Sol taraf: ${formatLinear(left.a, left.b, variable)}`,
    `Sağ taraf: ${formatLinear(right.a, right.b, variable)}`,
    `${formatLinear(coefficient, 0, variable)} = ${formatNumber(constant)}  (sabitleri sağa, değişkenli terimleri sola al)`,
  ];

  if (Math.abs(coefficient) < 1e-12) {
    if (Math.abs(constant) < 1e-12) {
      return { kind: 'infinite', variable, steps, message: 'Bu eşitlik her değer için doğru; sonsuz çözüm var.' };
    }
    return { kind: 'none', variable, steps, message: 'Bu eşitlik mümkün değil; çözüm yok.' };
  }

  const solution = constant / coefficient;
  steps.push(`${variable} = ${formatNumber(constant)} / ${formatNumber(coefficient)} = ${formatNumber(solution)}`);
  const leftAtSolution = left.a * solution + left.b;
  const rightAtSolution = right.a * solution + right.b;
  const verified = Math.abs(leftAtSolution - rightAtSolution) <= 1e-9 * Math.max(1, Math.abs(leftAtSolution), Math.abs(rightAtSolution));
  steps.push(`Kontrol: sol taraf ${formatNumber(leftAtSolution)}, sağ taraf ${formatNumber(rightAtSolution)} — ${verified ? 'eşit, sonuç doğrulandı.' : 'eşit değil.'}`);
  return {
    kind: 'one',
    variable,
    value: solution,
    leftAtSolution,
    rightAtSolution,
    verified,
    steps,
    message: `${variable} = ${formatNumber(solution)}`,
  };
}

if (typeof process !== 'undefined' && process.argv?.[1] && import.meta.url === `file://${process.argv[1]}`) {
  const input = process.argv.slice(2).join(' ');
  try {
    const result = solveLinearEquation(input);
    console.log(result.steps.join('\n'));
    console.log(`Sonuç: ${result.message}`);
  } catch (error) {
    console.error(`Hata: ${error.message}`);
    process.exitCode = 1;
  }
}
