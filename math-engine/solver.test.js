import test from 'node:test';
import assert from 'node:assert/strict';
import { solveLinearEquation } from './solver.js';

test('solves a basic linear equation and gives steps', () => {
  const result = solveLinearEquation('2x + 3 = 11');
  assert.equal(result.kind, 'one');
  assert.equal(result.value, 4);
  assert.match(result.steps.at(-2), /x = 8 \/ 2 = 4/);
  assert.equal(result.verified, true);
  assert.equal(result.leftAtSolution, result.rightAtSolution);
});

test('handles parentheses, implicit multiplication, and variables on both sides', () => {
  const result = solveLinearEquation('3(x - 2) = x + 4');
  assert.equal(result.value, 5);
});

test('handles negative values and decimal coefficients', () => {
  const result = solveLinearEquation('-0.5x + 1 = 0');
  assert.equal(result.value, 2);
});

test('reports an identity as infinitely many solutions', () => {
  assert.equal(solveLinearEquation('2x + 4 = 2(x + 2)').kind, 'infinite');
});

test('reports a contradiction as having no solution', () => {
  assert.equal(solveLinearEquation('2x + 1 = 2x + 3').kind, 'none');
});

test('rejects nonlinear expressions rather than guessing', () => {
  assert.throws(() => solveLinearEquation('x * x = 4'), /doğrusal denklemleri/);
});

test('rejects division by zero and multiple variables', () => {
  assert.throws(() => solveLinearEquation('x / 0 = 1'), /Sıfıra bölme/);
  assert.throws(() => solveLinearEquation('x + y = 2'), /tek değişken/);
});

test('validates equation structure and unsupported characters', () => {
  assert.throws(() => solveLinearEquation('x + 1'), /bir tane/);
  assert.throws(() => solveLinearEquation('x = @'), /Tanınmayan karakter/);
});
