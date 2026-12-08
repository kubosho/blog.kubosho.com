import type { Config } from '@jest/types';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig: Config.InitialOptions = {
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/components/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!**/node_modules/**',
  ],
  coverageProvider: 'v8',
  coverageReporters: [['lcov', { projectRoot: '../..' }]],
  // see: https://jestjs.io/docs/next/configuration#extensionstotreatasesm-arraystring
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
};

export default createJestConfig(customJestConfig);
