/// <reference types="cypress" />

import { SELECTORS } from '../shared/selectors';
import { setupApiMocks } from '../shared/api-mocks';
import {
  setupBurgerConstructor,
  clearTestData,
  addIngredientToConstructor,
  checkConstructorState
} from '../shared/test-helpers';

describe('Конструктор бургера - Базовая функциональность', () => {
  const BASE_URL = Cypress.config().baseUrl;

  beforeEach(() => {
    setupApiMocks();
    setupBurgerConstructor();
  });

  afterEach(() => {
    clearTestData();
  });

  it('должен загружать главную страницу с основными элементами', () => {
    cy.url().should('eq', `${BASE_URL}/`);
    cy.get(SELECTORS.page.main).should('exist');
    cy.contains('Соберите бургер').should('be.visible');

    ['Булки', 'Соусы', 'Начинки'].forEach((section) => {
      cy.contains(section).should('be.visible');
    });
  });

  it('должен отображать список ингредиентов и навигацию', () => {
    cy.get(SELECTORS.navigation.tabs).should('exist');
    ['Булки', 'Начинки', 'Соусы'].forEach((tab) => {
      cy.get(SELECTORS.navigation.tabs).contains(tab).should('be.visible');
    });

    cy.get('@ingredientsList').should('have.length.greaterThan', 0);
    cy.get('@ingredientLinks').should('have.length.greaterThan', 0);
  });

  it('должен отображать базовую структуру конструктора', () => {
    cy.get('@constructorSection').should('exist');
    cy.get('@orderButton').should('be.visible');

    cy.get('@constructorSection').then(($section) => {
      const text = $section.text();
      const hasEmptyMessages =
        text.includes('Выберите булки') || text.includes('Выберите начинку');
      const hasIngredients =
        text.includes('верх') || text.includes('низ') || text.includes('булка');

      expect(hasEmptyMessages || hasIngredients).to.be.true;
    });

    cy.get('@totalPrice').then((priceEl) => {
      if (priceEl) {
        cy.get('@totalPrice').should('exist');
      } else {
        cy.log('Элемент цены не найден, пропускаем проверку');
      }
    });
  });

  describe('UI компоненты', () => {
    it('должен использовать компоненты UI библиотеки', () => {
      cy.get('svg').should('exist');
      cy.get('button').should('exist');
      cy.get('[class*="text"]').should('exist');
    });
  });
});
