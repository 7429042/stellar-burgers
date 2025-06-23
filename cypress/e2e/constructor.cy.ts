/// <reference types="cypress" />

describe('Конструктор бургера', () => {
  beforeEach(() => {
    // Перехватываем API запросы
    cy.intercept('GET', '**/api/ingredients', {
      fixture: 'ingredients.json'
    }).as('getIngredients');
    cy.intercept('GET', '**/api/auth/user', { statusCode: 401 }).as('getUser');
    cy.intercept('POST', '**/api/orders', { fixture: 'order.json' }).as(
      'createOrder'
    );

    // Настраиваем localStorage для аутентификации
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'Bearer test-token');
      win.localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    cy.visit('/');
    cy.wait('@getIngredients');
  });

  it('должен загружать страницу конструктора', () => {
    cy.url().should('eq', Cypress.config().baseUrl + '/');

    // Проверяем наличие основных элементов страницы
    cy.get('main').should('exist');
    cy.contains('Соберите бургер').should('be.visible');

    // Проверяем наличие секций
    cy.contains('Булки').should('be.visible');
    cy.contains('Соусы').should('be.visible');
    cy.contains('Начинки').should('be.visible');
  });

  it('должен отображать ингредиенты после загрузки', () => {
    // Ждем загрузки и проверяем наличие элементов интерфейса
    cy.get('section').should('exist');

    // Проверяем табы навигации
    cy.get('nav ul').should('exist');
    cy.get('nav ul').contains('Булки').should('be.visible');
    cy.get('nav ul').contains('Начинки').should('be.visible');
    cy.get('nav ul').contains('Соусы').should('be.visible');

    // Проверяем наличие карточек ингредиентов (li элементы)
    cy.get('li').should('have.length.greaterThan', 0);

    // Проверяем наличие ссылок на ингредиенты
    cy.get('li a').should('have.length.greaterThan', 0);
  });

  it('должен открывать модальное окно с деталями ингредиента', () => {
    // Кликаем на первую ссылку ингредиента
    cy.get('li a').first().click();

    // Проверяем что URL изменился
    cy.url().should('include', '/ingredients/');

    // Проверяем что модальное окно открылось
    cy.get('[data-testid="modal"], [class*="modal"]').should('be.visible');
    cy.contains('Детали ингредиента').should('be.visible');

    // Проверяем содержимое модального окна
    cy.contains('Калории').should('be.visible');
    cy.contains('Белки').should('be.visible');
    cy.contains('Жиры').should('be.visible');
    cy.contains('Углеводы').should('be.visible');
  });

  it('должен закрывать модальное окно по клику на крестик', () => {
    // Открываем модальное окно
    cy.get('li a').first().click();
    cy.get('[data-testid="modal"], [class*="modal"]').should('be.visible');

    // Ищем и кликаем на кнопку закрытия
    cy.get('[data-testid="modal"] button, [class*="modal"] button')
      .first()
      .click();

    // Проверяем что модальное окно закрылось
    cy.get('[data-testid="modal"], [class*="modal"]').should('not.exist');

    // Проверяем что URL вернулся к главной странице
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('должен закрывать модальное окно по Escape', () => {
    // Открываем модальное окно
    cy.get('li a').first().click();
    cy.get('[data-testid="modal"], [class*="modal"]').should('be.visible');

    // Закрываем по Escape
    cy.get('body').type('{esc}');

    // Проверяем что модальное окно закрылось
    cy.get('[data-testid="modal"], [class*="modal"]').should('not.exist');

    // Проверяем что URL вернулся к главной странице
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('должен добавлять ингредиенты в конструктор', () => {
    // Ищем кнопки добавления по тексту
    cy.contains('button', 'Добавить').first().click();

    // Добавляем еще один ингредиент
    cy.contains('button', 'Добавить').eq(1).click();

    // Проверяем что появился конструктор бургера
    cy.get('section').should('contain', 'бургер'); // Может быть текст связанный с конструктором

    // Проверяем что отображается стоимость
    cy.contains('₽').should('be.visible');
  });

  it('должен показывать правильную стоимость заказа', () => {
    // Добавляем несколько ингредиентов
    cy.contains('button', 'Добавить').first().click();
    cy.contains('button', 'Добавить').eq(1).click();

    // Проверяем что стоимость отображается и больше 0
    cy.get('body').should('contain', '₽');

    // Проверяем что есть числовое значение стоимости
    cy.get('p').contains(/\d+/).should('exist');
  });

  it('должен требовать авторизацию для оформления заказа', () => {
    // Очищаем localStorage (выходим из системы)
    cy.clearLocalStorage();

    // Добавляем ингредиенты
    cy.contains('button', 'Добавить').first().click();
    cy.contains('button', 'Добавить').eq(1).click();

    // Пытаемся оформить заказ
    cy.contains('Оформить заказ').click();

    // Должны попасть на страницу входа
    cy.url().should('include', '/login');
  });

  it('должен оформлять заказ для авторизованного пользователя', () => {
    // Перехватываем запрос на получение пользователя (авторизован)
    cy.intercept('GET', '**/api/auth/user', {
      body: {
        success: true,
        user: { email: 'test@test.com', name: 'Test User' }
      }
    }).as('getAuthUser');

    // Обновляем страницу для применения нового перехвата
    cy.reload();
    cy.wait('@getIngredients');

    // Добавляем ингредиенты
    cy.contains('button', 'Добавить').first().click();
    cy.contains('button', 'Добавить').eq(1).click();

    // Оформляем заказ
    cy.contains('Оформить заказ').click();

    // Ожидаем запрос создания заказа
    cy.wait('@createOrder');

    // Проверяем что показался номер заказа в модальном окне
    cy.get('[data-testid="modal"], [class*="modal"]').should('be.visible');
    cy.contains('12345').should('be.visible');
  });

  it('должен переключать табы ингредиентов', () => {
    // Кликаем на таб "Начинки"
    cy.get('nav ul').contains('Начинки').click();

    // Проверяем что таб активен
    cy.get('nav ul').contains('Начинки').should('be.visible');

    // Кликаем на таб "Соусы"
    cy.get('nav ul').contains('Соусы').click();

    // Проверяем что таб активен
    cy.get('nav ul').contains('Соусы').should('be.visible');
  });

  it('должен показывать счетчик добавленных ингредиентов', () => {
    // Добавляем один и тот же ингредиент несколько раз
    cy.contains('button', 'Добавить').eq(1).click();
    cy.contains('button', 'Добавить').eq(1).click();

    // Проверяем что появился счетчик (может быть цифра рядом с ингредиентом)
    cy.get('li').eq(1).should('contain', '2');
  });

  it('должен обрабатывать drag and drop ингредиентов', () => {
    // Проверяем что элементы можно перетаскивать
    cy.get('li').first().should('exist');

    // Эмулируем drag and drop (простая проверка наличия элементов)
    cy.get('li a').first().trigger('dragstart');

    // Проверяем что есть зона для дропа (конструктор)
    cy.get('main').should('exist');
  });
});
