import { solveLinearEquation } from './solver.js';

const form = document.querySelector('#solver-form');
const input = document.querySelector('#equation');
const feedback = document.querySelector('#feedback');
const resultPanel = document.querySelector('#result');
const stepsList = document.querySelector('#steps');
const answer = document.querySelector('#answer');
const verification = document.querySelector('#verification');
const clearButton = document.querySelector('#clear-button');

function hideResult() {
  resultPanel.hidden = true;
  feedback.hidden = true;
  feedback.textContent = '';
}

function showError(message) {
  resultPanel.hidden = true;
  feedback.textContent = message;
  feedback.hidden = false;
}

function renderResult(result) {
  feedback.hidden = true;
  stepsList.replaceChildren();

  for (const step of result.steps) {
    const item = document.createElement('li');
    item.textContent = step;
    stepsList.append(item);
  }

  if (result.kind === 'one') {
    answer.className = 'answer';
    answer.replaceChildren();
    const label = document.createElement('span');
    label.textContent = 'Bulunan değer';
    const value = document.createElement('strong');
    value.textContent = result.message;
    answer.append(label, value);
    verification.textContent = result.verified
      ? `✓ Yerine koyma kontrolü geçti · iki taraf da ${formatNumber(result.leftAtSolution)}`
      : '⚠ Yerine koyma kontrolü başarısız oldu.';
    verification.hidden = false;
  } else {
    answer.className = 'answer is-special';
    answer.textContent = result.message;
    verification.hidden = true;
  }

  resultPanel.hidden = false;
}

function formatNumber(value) {
  if (Object.is(value, -0) || Math.abs(value) < 1e-12) return '0';
  return Number(value.toPrecision(10)).toString();
}

function solve() {
  try {
    const result = solveLinearEquation(input.value);
    renderResult(result);
  } catch (error) {
    showError(error instanceof Error ? error.message : 'Denklem çözülemedi.');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  solve();
});

for (const chip of document.querySelectorAll('[data-equation]')) {
  chip.addEventListener('click', () => {
    input.value = chip.dataset.equation;
    solve();
    input.focus();
  });
}

clearButton.addEventListener('click', () => {
  hideResult();
  input.focus();
});

input.addEventListener('input', () => {
  if (!resultPanel.hidden || !feedback.hidden) hideResult();
});
