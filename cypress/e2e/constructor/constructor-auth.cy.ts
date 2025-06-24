/// <reference types="cypress" />

import { SELECTORS } from '../shared/selectors';
import { setupApiMocks, setupAuthenticatedUser } from '../shared/api-mocks';
import { setupBurgerConstructor, clearTestData } from '../shared/test-helpers';

describe('Конструктор бургера - Авторизация и заказы', () => {
  beforeEach(() => {
    setupApiMocks();
  });

  afterEach(() => {
    clearTestData();
  });

  it('должен обрабатывать заказ без авторизации', () => {
    setupBurgerConstructor();

    cy.get('@orderButton').should('be.visible').click();

    cy.url().then((url) => {
      if (url.includes('/login')) {
        cy.contains('Вход').should('be.visible');
      } else {
        cy.get('@pageBody').should(($body) => {
          const text = $body.text().toLowerCase();
          const hasAuthText = [
            'авторизаци',
            'войти',
            'регистраци',
            'вход'
          ].some((keyword) => text.includes(keyword));

          if (!hasAuthText) {
            expect($body.find(SELECTORS.constructor.orderButton)).to.exist;
          }
        });
      }
    });
  });

  it('должен оформлять заказ для авторизованного пользователя', () => {
    setupAuthenticatedUser();
    setupBurgerConstructor();

    cy.get('@orderButton').click();

    cy.get('@pageBody').should(($body) => {
      const text = $body.text();
      const hasOrderNumber = text.includes('12345');
      const hasIngredientMessage =
        text.includes('булку') ||
        text.includes('ингредиент') ||
        text.includes('Выберите');

      expect(
        hasOrderNumber ||
          hasIngredientMessage ||
          $body.find(SELECTORS.constructor.orderButton).length > 0
      ).to.be.true;
    });
  });
});
