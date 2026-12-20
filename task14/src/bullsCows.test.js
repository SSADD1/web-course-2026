import { describe, it, expect } from 'vitest';
import { countBullsAndCows, generateSecret, validateGuess } from './bullsCows';

describe('countBullsAndCows', () => {
  it('обычный случай: 1 бык и 2 коровы', () => {
    // секрет 1234, догадка 1325: 1 — бык; 3 и 2 есть, но не на своих местах; 5 нет
    expect(countBullsAndCows('1234', '1325')).toEqual({ bulls: 1, cows: 2 });
  });

  it('краевой случай: полное совпадение — 4 быка, 0 коров', () => {
    expect(countBullsAndCows('0123', '0123')).toEqual({ bulls: 4, cows: 0 });
  });

  it('краевой случай: все цифры угаданы, но все не на местах — 0 быков, 4 коровы', () => {
    expect(countBullsAndCows('1234', '4321')).toEqual({ bulls: 0, cows: 4 });
  });

  it('нет совпадений: 0 быков, 0 коров', () => {
    expect(countBullsAndCows('1234', '5678')).toEqual({ bulls: 0, cows: 0 });
  });

  it('ноль в начале числа считается обычной цифрой', () => {
    expect(countBullsAndCows('0987', '9087')).toEqual({ bulls: 2, cows: 2 });
  });
});

describe('validateGuess', () => {
  it('принимает корректный ввод', () => {
    expect(validateGuess('1234')).toEqual({ valid: true });
    expect(validateGuess('0123')).toEqual({ valid: true });
  });

  it('отклоняет ввод с буквами и символами', () => {
    expect(validateGuess('12a4').valid).toBe(false);
    expect(validateGuess('12 4').valid).toBe(false);
    expect(validateGuess('').valid).toBe(false);
  });

  it('отклоняет неверную длину', () => {
    expect(validateGuess('123').valid).toBe(false);
    expect(validateGuess('12345').valid).toBe(false);
  });

  it('отклоняет повторяющиеся цифры', () => {
    const result = validateGuess('1123');
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/повторя/);
  });

  it('отклоняет не строку (например, число или null)', () => {
    expect(validateGuess(1234).valid).toBe(false);
    expect(validateGuess(null).valid).toBe(false);
  });
});

describe('generateSecret', () => {
  it('всегда возвращает 4 разные цифры (проверка на 200 запусках)', () => {
    for (let i = 0; i < 200; i++) {
      expect(validateGuess(generateSecret()).valid).toBe(true);
    }
  });

  it('использует переданный генератор случайных чисел (детерминированно)', () => {
    // random() = 0 всегда берёт первую из оставшихся цифр: 0,1,2,3
    expect(generateSecret(() => 0)).toBe('0123');
  });
});
