import { FullNamePipe } from './full-name-pipe';

describe('FullNamePipe', () => {
  let pipe: FullNamePipe;

  beforeEach(() => {
    pipe = new FullNamePipe();
  });

  it('should combine first and last name', () => {
    const result = pipe.transform({ name: 'John', lastName: 'Doe' });
    expect(result).toBe('John Doe');
  });

  it('should trim spaces', () => {
    const result = pipe.transform({
      name: '  Jane',
      lastName: 'Smith  ',
    });
    expect(result).toBe('Jane Smith');
  });

  it('should return only first name when last name is null', () => {
    const result = pipe.transform({ name: 'Alice', lastName: null });
    expect(result).toBe('Alice');
  });

  it('should return only last name when first name is null', () => {
    const result = pipe.transform({ name: null, lastName: 'Brown' });
    expect(result).toBe('Brown');
  });

  it('should return null when both names are empty strings', () => {
    const result = pipe.transform({ name: '', lastName: '' });
    expect(result).toBeNull();
  });

  it('should return null when both names are null', () => {
    const result = pipe.transform({ name: null, lastName: null });
    expect(result).toBeNull();
  });
});
