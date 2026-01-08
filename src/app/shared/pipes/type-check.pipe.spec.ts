import { TypeCheckPipe } from './type-check.pipe';

describe('TypeCheckPipe', () => {
  it('create an instance', () => {
    const pipe = new TypeCheckPipe();
    expect(pipe).toBeTruthy();
  });

  let pipe: TypeCheckPipe;

  beforeEach(() => {
    pipe = new TypeCheckPipe();
  });

  it('Checks array type', () => {
    expect(pipe.transform(["Test","Value","Array"])).toBe('array');
  });

  it('Checks string type', () => {
    expect(pipe.transform('Test string value')).toBe('string');
  });

  it('Checks number type', () => {
    expect(pipe.transform(2)).toBe('number');
  });
});
