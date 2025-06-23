/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      getByCy(value: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add('getByCy', (value: string) => {
  return cy.get(`[data-cy=${value}]`);
});

// Добавляем пустой экспорт для того, чтобы файл был модулем
export {};
