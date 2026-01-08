import { formatDecimal } from './formatting';

describe('formatDecimal', () => {
  it('should return "0" for null input', () => {
    expect(formatDecimal(null)).toBe('0');
  });

  it('should return "0" for undefined input', () => {
    expect(formatDecimal(undefined)).toBe('0');
  });

  it('should return "0" for NaN input', () => {
    expect(formatDecimal(NaN)).toBe('0');
  });

  it('should return integer as string if value is integer', () => {
    expect(formatDecimal(5)).toBe('5');
    expect(formatDecimal(0)).toBe('0');
    expect(formatDecimal(-5)).toBe('-5');
  });

  it('should return number with two decimals if value is float', () => {
    expect(formatDecimal(3.14159)).toBe('3.14');
    expect(formatDecimal(1.5)).toBe('1.50');
  });

  it('should handle very small decimal numbers', () => {
    expect(formatDecimal(0.004)).toBe('0.00');
    expect(formatDecimal(0.005)).toBe('0.01');
  });

  it('should handle very large numbers', () => {
    expect(formatDecimal(123456789.98765)).toBe('123456789.99');
  });
});
