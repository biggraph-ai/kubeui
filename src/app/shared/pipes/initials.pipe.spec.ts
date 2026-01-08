import { InitialsPipe } from './initials.pipe';

describe('InitialsPipe', () => {
  let pipe: InitialsPipe;

  beforeEach(() => {
    pipe = new InitialsPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return initials for full name', () => {
    expect(pipe.transform('John Doe')).toBe('JD');
  });

  it('should handle extra spaces', () => {
    expect(pipe.transform('   Alice   Bob   ')).toBe('AB');
  });

  it('should handle single name', () => {
    expect(pipe.transform('Madonna')).toBe('M');
  });

  it('should return empty string for null or undefined', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return empty string for empty string', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform('   ')).toBe('');
  });

  it('should capitalize lowercase names', () => {
    expect(pipe.transform('john doe')).toBe('JD');
  });

  it('should handle hyphenated names correctly (optional)', () => {
    expect(pipe.transform('Jean-Luc Picard')).toBe('JP');
  });
});
