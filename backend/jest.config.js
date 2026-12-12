module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  setupFiles: ['<rootDir>/tests/setup.js'],
  maxWorkers: 1,
  testTimeout: 30000,
  collectCoverageFrom: ['src/**/*.js', '!server.js'],
  coverageDirectory: './coverage',
  coverageReporters: ['text', 'lcov', 'html'],
};
