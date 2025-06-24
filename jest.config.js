module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',

  moduleNameMapper: {
    '^@pages$': '<rootDir>/src/pages',
    '^@components$': '<rootDir>/src/components',
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@services$': '<rootDir>/src/services',
    '^@ui$': '<rootDir>/src/components/ui',
    '^@ui-pages$': '<rootDir>/src/components/ui/pages',
    '^@utils-types$': '<rootDir>/src/utils/types',
    '^@api$': '<rootDir>/src/utils/burger-api.ts',
    '^@slices$': '<rootDir>/src/services/slices',
    '^@selectors$': '<rootDir>/src/services/selectors',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy'
  },

  // Исключаем вспомогательные файлы из тестирования
  testPathIgnorePatterns: [
    '<rootDir>/cypress/',
    '<rootDir>/src/services/__tests__/helpers/'
  ],

  // Указываем паттерн для тестовых файлов
  testMatch: [
    '**/__tests__/**/*.test.(ts|tsx|js)',
    '**/*.(test|spec).(ts|tsx|js)'
  ],

  // Файлы настройки
  setupFilesAfterEnv: ['<rootDir>/src/services/__tests__/setup.ts'],

  // Очистка моков между тестами
  clearMocks: true,
  restoreMocks: true
};
