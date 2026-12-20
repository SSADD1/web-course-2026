// Логика игры «Быки и коровы» (из лабораторной №4), вынесенная в чистые функции.

/** Генерирует случайное число из 4 неповторяющихся цифр (строкой, может начинаться с 0). */
export function generateSecret(random = Math.random) {
  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  let secret = '';
  for (let i = 0; i < 4; i++) {
    const index = Math.floor(random() * digits.length);
    secret += digits.splice(index, 1)[0];
  }
  return secret;
}

/**
 * Проверяет ввод игрока: ровно 4 цифры, все разные.
 * @returns {{valid: boolean, error?: string}}
 */
export function validateGuess(guess) {
  if (typeof guess !== 'string' || !/^\d+$/.test(guess)) {
    return { valid: false, error: 'Введите только цифры' };
  }
  if (guess.length !== 4) {
    return { valid: false, error: 'Нужно ровно 4 цифры' };
  }
  if (new Set(guess).size !== 4) {
    return { valid: false, error: 'Цифры не должны повторяться' };
  }
  return { valid: true };
}

/**
 * Считает быков (цифра на своём месте) и коров (цифра есть, но на другом месте).
 * Предполагается, что secret и guess уже прошли валидацию.
 */
export function countBullsAndCows(secret, guess) {
  let bulls = 0;
  let cows = 0;
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === secret[i]) {
      bulls++;
    } else if (secret.includes(guess[i])) {
      cows++;
    }
  }
  return { bulls, cows };
}
