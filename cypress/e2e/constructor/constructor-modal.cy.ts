/// <reference types="cypress" />

import { setupApiMocks } from '../shared/api-mocks';
import {
  setupBurgerConstructor,
  clearTestData,
  testIngredientDetails,
  clickIngredientAndOpenDetails,
  closeDetailsAndVerify,
  verifyIngredientData
} from '../shared/test-helpers';

describe('Конструктор бургера - Модальные окна', () => {
  beforeEach(() => {
    setupApiMocks();
    setupBurgerConstructor();
  });

  afterEach(() => {
    clearTestData();
  });

  it('должно открывать модальное окно с правильными данными при клике на ингредиент', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredient = ingredients.data[0];

      testIngredientDetails(testIngredient.name, {
        calories: testIngredient.calories,
        proteins: testIngredient.proteins,
        fat: testIngredient.fat,
        carbohydrates: testIngredient.carbohydrates
      });
    });
  });

  it('должно закрывать модальное окно по клавише Esc', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredient = ingredients.data[0];

      clickIngredientAndOpenDetails(testIngredient.name);
      closeDetailsAndVerify('esc');
    });
  });

  it('должно закрывать модальное окно по кнопке закрытия', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredient = ingredients.data[0];

      clickIngredientAndOpenDetails(testIngredient.name);
      closeDetailsAndVerify('button');
    });
  });

  it('должно закрывать модальное окно при клике на overlay', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredient = ingredients.data[0];

      clickIngredientAndOpenDetails(testIngredient.name);
      closeDetailsAndVerify('overlay');
    });
  });

  it('должно проверять соответствие данных ингредиента в модальном окне', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredients = ingredients.data.slice(0, 3);

      testIngredients.forEach((ingredient: any) => {
        clickIngredientAndOpenDetails(ingredient.name);

        verifyIngredientData({
          name: ingredient.name,
          calories: ingredient.calories,
          proteins: ingredient.proteins,
          fat: ingredient.fat,
          carbohydrates: ingredient.carbohydrates
        });

        closeDetailsAndVerify('esc');
      });
    });
  });

  it('должно корректно изменять URL при открытии модального окна', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const testIngredient = ingredients.data[0];

      clickIngredientAndOpenDetails(testIngredient.name);

      // Проверяем, что URL содержит ID ингредиента
      cy.url().should('include', '/ingredients/');
      cy.url().should('include', testIngredient._id);

      closeDetailsAndVerify('esc');
    });
  });

  it('должно тестировать модальные окна для разных типов ингредиентов', () => {
    cy.fixture('ingredients').then((ingredients) => {
      const bunIngredient = ingredients.data.find(
        (item: any) => item.type === 'bun'
      );
      const sauceIngredient = ingredients.data.find(
        (item: any) => item.type === 'sauce'
      );
      const mainIngredient = ingredients.data.find(
        (item: any) => item.type === 'main'
      );

      [bunIngredient, sauceIngredient, mainIngredient].forEach((ingredient) => {
        if (ingredient) {
          testIngredientDetails(ingredient.name, {
            calories: ingredient.calories,
            proteins: ingredient.proteins,
            fat: ingredient.fat,
            carbohydrates: ingredient.carbohydrates
          });
        }
      });
    });
  });
});
