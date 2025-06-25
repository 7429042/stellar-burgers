/// <reference types="cypress" />

import { SELECTORS } from '../shared/selectors';
import { setupApiMocks } from '../shared/api-mocks';
import { setupBurgerConstructor, clearTestData } from '../shared/test-helpers';

describe('Конструктор бургера - Интеграционные тесты', () => {
  const BASE_URL = Cypress.config().baseUrl;

  beforeEach(() => {
    setupApiMocks();
    setupBurgerConstructor();
  });

  afterEach(() => {
    clearTestData();
  });

  it('должен выполнять полный пользовательский сценарий', () => {
    cy.get(SELECTORS.navigation.tabs).contains('Соусы').as('saucesTab');

    // 1. Загрузка ингредиентов
    cy.get('@ingredientsList').should('have.length.greaterThan', 0);

    // 2. Просмотр деталей ингредиента
    cy.get('@ingredientLinks').first().click();
    cy.url().should('include', '/ingredients/');

    // 3. Возврат на главную
    cy.go('back');
    cy.url().should('eq', `${BASE_URL}/`);

    // 4. Проверка кнопки заказа
    cy.get('@orderButton').should('be.visible');

    // 5. Переключение табов
    cy.get('@saucesTab').click();
    cy.get('@saucesTab').should('be.visible');
  });
});
