import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

const config: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/.next/'],
  clearMocks: true,
};

// next/jest ignores all of node_modules, but these packages only ship ESM.
const ESM_PACKAGES = [
  'next-intl',
  'use-intl',
  'intl-messageformat',
  '@formatjs',
];

const createConfig = async (): Promise<Config> => ({
  ...(await createJestConfig(config)()),
  transformIgnorePatterns: [
    `/node_modules/(?!(${ESM_PACKAGES.join('|')})/)`,
    '^.+\\.module\\.(css|sass|scss)$',
  ],
});

export default createConfig;
