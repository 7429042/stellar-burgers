export const setupApiMocks = () => {
  cy.intercept('GET', '**/api/ingredients', {
    fixture: 'ingredients.json'
  }).as('getIngredients');

  cy.intercept('GET', '**/api/auth/user', { statusCode: 401 }).as('getUser');

  cy.intercept('POST', '**/api/orders', { fixture: 'order.json' }).as(
    'createOrder'
  );
};

export const setupAuthenticatedUser = () => {
  cy.intercept('GET', '**/api/auth/user', {
    body: {
      success: true,
      user: { email: 'test@test.com', name: 'Test User' }
    }
  }).as('getAuthUser');

  cy.intercept('POST', '**/api/orders', {
    body: {
      success: true,
      order: {
        number: 12345,
        name: 'Тестовый бургер'
      }
    }
  }).as('createOrderWithNumber');

  cy.window().then((win) => {
    win.localStorage.setItem('accessToken', 'Bearer test-token');
    win.localStorage.setItem('refreshToken', 'test-refresh-token');
  });
};
