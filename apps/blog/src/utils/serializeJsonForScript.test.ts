import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { serializeJsonForScript } from './serializeJsonForScript';

// Random characters alone almost never form these sequences.
const scriptBreakingText = fc.constantFrom('</script>', '<script>', '<!--', '\\', String.raw`\u003c`);
const text = fc.array(fc.oneof(fc.string({ unit: 'binary' }), scriptBreakingText)).map((parts) => parts.join(''));

describe('serializeJsonForScript', () => {
  it('should output no "<" and parse back to the same value for any text', async () => {
    await fc.assert(
      fc.property(text, (headline) => {
        // Arrange
        const value = { headline };

        // Act
        const result = serializeJsonForScript(value);

        // Assert
        expect(result).not.toContain('<');
        expect(JSON.parse(result)).toEqual(value);
      }),
      { seed: 1 },
    );
  });
});
