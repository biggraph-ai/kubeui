import { FrequencyPipe } from './frequency.pipe';

describe('FrequencyPipe', () => {
  let pipe: FrequencyPipe;
  beforeEach(()=> {
    pipe = new FrequencyPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return Monthly for M', () => {
    expect(pipe.transform('M')).toBe('Monthly');
  })


  it('should return Daily for D', () => {
    expect(pipe.transform('D')).toBe('Daily');
  })

  it('should return Weekly for W', () => {
    expect(pipe.transform('W')).toBe('Weekly');
  })


  it('should return Yearly for Y', () => {
    expect(pipe.transform('Y')).toBe('Yearly');
  })
});
