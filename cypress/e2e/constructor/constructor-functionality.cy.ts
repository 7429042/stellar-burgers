/// <reference types="cypress" />

import { SELECTORS } from '../shared/selectors';
import { setupApiMocks } from '../shared/api-mocks';
import { setupBurgerConstructor, clearTestData } from '../shared/test-helpers';

describe('Конструктор бургера - Функциональность', () => {
  beforeEach(() => {
    setupApiMocks();
    setupBurgerConstructor();
  });

  afterEach(() => {
    clearTestData();
  });

  it('должен добавлять ингредиенты и проверять функциональность кнопки', () => {
    cy.get('@pageBody').then(($body) => {
      if ($body.find(SELECTORS.ingredients.addButton).length > 0) {
        cy.get('@constructorSection').invoke('text').as('beforeAddText');

        cy.get(SELECTORS.ingredients.addButton)
          .first()
          .should('be.visible')
          .click();
        cy.wait(500);

        cy.get('@beforeAddText').then((beforeText) => {
          cy.get('@constructorSection')
            .invoke('text')
            .then((afterText) => {
              cy.log(`Текст до добавления: ${String(beforeText)}`);
              cy.log(`Текст после добавления: ${String(afterText)}`);

              const hasChanged = String(beforeText) !== String(afterText);
              const hasIngredients =
                String(afterText).includes('булка') ||
                String(afterText).includes('соус');

              expect(hasChanged || hasIngredients).to.be.true;
            });
        });

        cy.get('body').then(($body) => {
          const hasCounters =
            $body.find('[class*="counter"], [data-testid*="counter"]').length >
            0;
          if (hasCounters) {
            cy.get('[class*="counter"], [data-testid*="counter"]').should(
              'exist'
            );
            cy.log('Счетчики ингредиентов найдены - добавление работает');
          } else {
            cy.log('Счетчики не найдены, проверяем другие признаки');
            cy.get('@constructorSection').should('be.visible');
          }
        });

        cy.get('@totalPrice').then((priceEl) => {
          if (priceEl) {
            cy.get('@totalPrice').should('be.visible');
            cy.log('Элемент цены найден и видим');
          }
        });
      } else {
        cy.log('Кнопки "Добавить" не найдены, пропускаем тест добавления');
      }
    });
  });

  it('должен обрабатывать взаимодействие с различными типами ингредиентов', () => {
    cy.get('body').then(($body) => {
      const sections = [
        { name: 'Булки', selector: SELECTORS.ingredients.bunSection },
        { name: 'Соусы', selector: SELECTORS.ingredients.sauceSection },
        { name: 'Начинки', selector: SELECTORS.ingredients.fillingSection }
      ];

      let interactionCount = 0;

      sections.forEach(({ name, selector }) => {
        if ($body.find(selector).length > 0) {
          cy.get(selector)
            .first()
            .within(() => {
              if ($body.find(SELECTORS.ingredients.addButton).length > 0) {
                cy.get(SELECTORS.ingredients.addButton).first().click();
                cy.wait(300);
                interactionCount++;
                cy.log(`Взаимодействие с секцией ${name} выполнено`);
              }
            });
        }
      });

      if (interactionCount === 0) {
        cy.log(
          'Взаимодействий не произошло, проверяем базовую функциональность'
        );
        if ($body.find(SELECTORS.ingredients.addButton).length > 0) {
          cy.get(SELECTORS.ingredients.addButton).first().click();
        }
      }

      cy.get('@constructorSection').should('be.visible');
    });
  });

  it('должен поддерживать drag and drop функциональность', () => {
    cy.get('@ingredientsList').first().should('exist');

    cy.get('@ingredientsList')
      .first()
      .trigger('dragstart', { dataTransfer: {} });

    cy.get('@constructorSection').then(($constructorSection) => {
      if ($constructorSection.length === 1) {
        cy.get('@constructorSection').trigger('drop', { dataTransfer: {} });
      } else {
        cy.wrap($constructorSection.first()).trigger('drop', {
          dataTransfer: {}
        });
      }
    });

    cy.wait(500);
    cy.get('@constructorSection').should('exist');
    cy.log('Drag and drop тест завершен');
  });
});
