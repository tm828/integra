(() => {
  const settings = document.getElementById('settings-form');
  const welcome = document.getElementById('welcome');
  const game = document.getElementById('game');
  const results = document.getElementById('results');
  const answerInput = document.getElementById('answer');
  const questionText = document.getElementById('question');
  const timeText = document.getElementById('time-left');
  const scoreText = document.getElementById('score');

  let score = 0, seconds = 120, timer = null, expected = 0, config = null;
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const value = (form, name) => Number(form.elements[name].value);

  function makeQuestion() {
    const enabled = ['add', 'sub', 'mul', 'div'].filter(op => settings.elements[op].checked);
    if (!enabled.length) {
      alert('Please select at least one operation.');
      return false;
    }
    const op = enabled[randomInt(0, enabled.length - 1)];
    let a, b, symbol;

    if (op === 'add') {
      a = randomInt(config.add_left_min, config.add_left_max);
      b = randomInt(config.add_right_min, config.add_right_max);
      expected = a + b; symbol = '+';
    } else if (op === 'sub') {
      a = randomInt(config.add_left_min, config.add_left_max);
      b = randomInt(config.add_right_min, config.add_right_max);
      if (b > a) [a, b] = [b, a];
      expected = a - b; symbol = '−';
    } else if (op === 'mul') {
      a = randomInt(config.mul_left_min, config.mul_left_max);
      b = randomInt(config.mul_right_min, config.mul_right_max);
      expected = a * b; symbol = '×';
    } else {
      a = randomInt(config.mul_left_min, config.mul_left_max);
      b = randomInt(config.mul_right_min, config.mul_right_max);
      const product = a * b;
      expected = a; a = product; // exact division generated from multiplication
      expected = b;
      symbol = '÷';
    }
    questionText.textContent = `${a} ${symbol} ${b} =`;
    answerInput.value = '';
    return true;
  }

  function finish() {
    clearInterval(timer);
    timer = null;
    game.hidden = true;
    results.hidden = false;
    document.getElementById('final-score').textContent = score;
  }

  settings.addEventListener('submit', event => {
    event.preventDefault();
    config = {
      add_left_min: value(settings, 'add_left_min'),
      add_left_max: value(settings, 'add_left_max'),
      add_right_min: value(settings, 'add_right_min'),
      add_right_max: value(settings, 'add_right_max'),
      mul_left_min: value(settings, 'mul_left_min'),
      mul_left_max: value(settings, 'mul_left_max'),
      mul_right_min: value(settings, 'mul_right_min'),
      mul_right_max: value(settings, 'mul_right_max')
    };
    for (const [key, n] of Object.entries(config)) {
      if (!Number.isFinite(n)) { alert('Please enter valid number ranges.'); return; }
    }
    if (config.add_left_min > config.add_left_max || config.add_right_min > config.add_right_max ||
        config.mul_left_min > config.mul_left_max || config.mul_right_min > config.mul_right_max) {
      alert('Each range minimum must be less than or equal to its maximum.');
      return;
    }
    score = 0;
    seconds = Number(settings.elements.duration.value);
    scoreText.textContent = score;
    timeText.textContent = seconds;
    if (!makeQuestion()) return;
    welcome.hidden = true;
    results.hidden = true;
    game.hidden = false;
    answerInput.focus();
    clearInterval(timer);
    timer = setInterval(() => {
      seconds -= 1;
      timeText.textContent = seconds;
      if (seconds <= 0) finish();
    }, 1000);
  });

  answerInput.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || game.hidden) return;
    event.preventDefault();
    if (answerInput.value.trim() !== '' && Number(answerInput.value) === expected) {
      score += 1;
      scoreText.textContent = score;
      makeQuestion();
    } else {
      answerInput.select();
    }
  });

  document.getElementById('back-button').addEventListener('click', () => {
    clearInterval(timer);
    results.hidden = true;
    welcome.hidden = false;
  });
  document.getElementById('retry-button').addEventListener('click', () => {
    results.hidden = true;
    welcome.hidden = false;
    settings.requestSubmit();
  });
})();
