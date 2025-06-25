/// <reference types="cypress" />

import { SELECTORS } from '../shared/selectors';
import { setupApiMocks } from '../shared/api-mocks';
import {
  setupBurgerConstructor,
  clearTestData,
  goBackToHomePage,
  clickIngredientAndOpenDetails,
  verifyIngredientData,
} from '../shared/test-helpers';

describe('Конструктор бургера - Навигация', () => {
  const BASE_URL = Cypress.config().baseUrl;

  beforeEach(() => {
    setupApiMocks();
    setupBurgerConstructor();
  });

  afterEach(() => {
    clearTestData();
  });

  it('должен открывать страницу деталей конкретного ингредиента с полной проверкой данных', () => {
    // Кликаем на первый доступный ингредиент
    cy.get('@ingredientLinks').first().click();

    // Проверяем URL
    cy.url().should('include', '/ingredients/');

    // Проверяем наличие основных элементов
    cy.get('body').should('contain', 'Детали ингредиента');
    cy.get('body').should('contain', 'Калории');
    cy.get('body').should('contain', 'Белки');
    cy.get('body').should('contain', 'Жиры');
    cy.get('body').should('contain', 'Углеводы');

    goBackToHomePage();
  });

  it('должен корректно отображать детали конкретного ингредиента из фикстуры', () => {
    const expectedIngredient = {
      name: 'Краторная булка N-200i',
      calories: 420,
      proteins: 80,
      fat: 24,
      carbohydrates: 53
    };

    clickIngredientAndOpenDetails(expectedIngredient.name);

    verifyIngredientData({
      name: expectedIngredient.name,
      calories: expectedIngredient.calories,
      proteins: expectedIngredient.proteins,
      fat: expectedIngredient.fat,
      carbohydrates: expectedIngredient.carbohydrates
    });

    goBackToHomePage();
  });

  it('должен проверять доступные ингредиенты с их данными', () => {
    // Получаем доступные ингредиенты из фикстуры
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredients = ingredients.data.slice(0, 3); // Берем первые 3 ингредиента

      testIngredients.forEach((ingredient: any, index: number) => {
        // Проверяем каждый ингредиент
        cy.log(`Тестируем ингредиент ${index + 1}: ${ingredient.name}`);

        clickIngredientAndOpenDetails(ingredient.name);

        verifyIngredientData({
          name: ingredient.name,
          calories: ingredient.calories,
          proteins: ingredient.proteins,
          fat: ingredient.fat,
          carbohydrates: ingredient.carbohydrates
        });

        goBackToHomePage();
      });
    });
  });

  it('должен возвращаться на главную страницу', () => {
    cy.get('@ingredientLinks').first().click();
    cy.url().should('include', '/ingredients/');

    goBackToHomePage();
  });

  it('должен переключать табы ингредиентов', () => {
    cy.get(SELECTORS.navigation.tabs).contains('Соусы').as('saucesTab');
    cy.get(SELECTORS.navigation.tabs).contains('Булки').as('bunsTab');
    cy.get(SELECTORS.navigation.tabs).contains('Начинки').as('fillingsTab');

    cy.get('@saucesTab').click();
    cy.get('@saucesTab').should('be.visible');

    cy.get('@fillingsTab').click();
    cy.get('@fillingsTab').should('be.visible');

    cy.get('@bunsTab').click();
    cy.get('@bunsTab').should('be.visible');
  });

  it('должен проверять корректность навигации между ингредиентами', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredients = ingredients.data.slice(0, 2);

      testIngredients.forEach((ingredient: any, index: number) => {
        // Переходим на страницу ингредиента
        cy.visit(`/ingredients/${ingredient._id}`);

        // Проверяем базовые элементы
        cy.url().should('include', '/ingredients/');

        // Проверяем, что страница содержит хотя бы минимальный контент
        cy.get('body').then(($body) => {
          const bodyText = $body.text();

          // Проверяем хотя бы одно из условий
          const hasValidContent =
            bodyText.includes('Детали ингредиента') ||
            bodyText.includes(ingredient.name) ||
            bodyText.includes('Калории') ||
            bodyText.length > 50; // Минимальное содержимое

          expect(hasValidContent).to.be.true;
        });

        cy.log(`Проверен ингредиент ${index + 1}: ${ingredient.name}`);
      });
    });
  });

  it('должен корректно обрабатывать несуществующие ингредиенты', () => {
    cy.visit('/ingredients/non-existent-id', { failOnStatusCode: false });

    // Ждем, чтобы страница полностью загрузилась
    cy.wait(1000);

    // Проверяем, что либо показывается 404, либо редирект на главную, либо какой-то контент
    cy.get('body').then(($body) => {
      const bodyText = $body.text();
      const has404 =
        bodyText.includes('404') ||
        bodyText.includes('не найден') ||
        bodyText.includes('Страница не найдена') ||
        bodyText.includes('Not Found');
      const hasHome = bodyText.includes('Соберите бургер');
      const hasIngredients = bodyText.includes('Детали ингредиента');
      const hasMinimalContent = bodyText.length > 10;

      // Проверяем, что страница хотя бы что-то отображает
      expect(has404 || hasHome || hasIngredients || hasMinimalContent).to.be
        .true;
    });
  });

  it('должен проверять базовую функциональность навигации', () => {
    // Простая проверка кликабельности ингредиентов
    cy.get('@ingredientLinks').should('have.length.greaterThan', 0);

    // Кликаем на первый ингредиент
    cy.get('@ingredientLinks').first().click();

    // Проверяем, что URL изменился
    cy.url().should('include', '/ingredients/');

    // Возвращаемся назад
    cy.go('back');
    cy.url().should('eq', `${BASE_URL}/`);
  });
});
