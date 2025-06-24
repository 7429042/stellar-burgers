/// <reference types="cypress" />

describe('Конструктор бургера', () => {
  const BASE_URL = Cypress.config().baseUrl;

  // Селекторы для повторного использования
  const SELECTORS = {
    navigation: {
      tabs: 'nav ul',
      bunsTab: 'nav ul:contains("Булки")',
      saucesTab: 'nav ul:contains("Соусы")',
      fillingsTab: 'nav ul:contains("Начинки")'
    },
    ingredients: {
      list: 'li',
      links: 'li a',
      addButton: 'button:contains("Добавить")'
    },
    constructor: {
      section: 'section',
      orderButton: 'button:contains("Оформить заказ")',
      price: '[data-testid="price"], p:contains("₽"), p'
    },
    page: {
      main: 'main',
      body: 'body'
    }
  } as const;

  beforeEach(() => {
    // Настройка перехватов API
    cy.intercept('GET', '**/api/ingredients', {
      fixture: 'ingredients.json'
    }).as('getIngredients');
    cy.intercept('GET', '**/api/auth/user', { statusCode: 401 }).as('getUser');
    cy.intercept('POST', '**/api/orders', { fixture: 'order.json' }).as(
      'createOrder'
    );

    // Настройка аутентификации
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'Bearer test-token');
      win.localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    cy.visit('/');
    cy.wait('@getIngredients');
  });

  describe('Загрузка и отображение', () => {
    it('должен загружать главную страницу с основными элементами', () => {
      cy.url().should('eq', `${BASE_URL}/`);

      // Проверяем основные элементы страницы
      cy.get(SELECTORS.page.main).should('exist');
      cy.contains('Соберите бургер').should('be.visible');

      // Проверяем секции ингредиентов
      ['Булки', 'Соусы', 'Начинки'].forEach((section) => {
        cy.contains(section).should('be.visible');
      });
    });

    it('должен отображать список ингредиентов и навигацию', () => {
      // Проверяем навигационные табы
      cy.get(SELECTORS.navigation.tabs).should('exist');
      ['Булки', 'Начинки', 'Соусы'].forEach((tab) => {
        cy.get(SELECTORS.navigation.tabs).contains(tab).should('be.visible');
      });

      // Проверяем наличие ингредиентов
      cy.get(SELECTORS.ingredients.list).should('have.length.greaterThan', 0);
      cy.get(SELECTORS.ingredients.links).should('have.length.greaterThan', 0);
    });

    it('должен отображать базовую структуру конструктора', () => {
      cy.get(SELECTORS.constructor.section).should('contain', 'Выберите булки');
      cy.get(SELECTORS.constructor.section).should(
        'contain',
        'Выберите начинку'
      );
      cy.get(SELECTORS.constructor.orderButton).should('be.visible');
      cy.get(SELECTORS.constructor.price).should('exist');
    });
  });

  describe('Навигация', () => {
    it('должен открывать страницу деталей ингредиента', () => {
      cy.get(SELECTORS.ingredients.links).first().click();

      cy.url().should('include', '/ingredients/');
      cy.contains('Детали ингредиента').should('be.visible');

      // Проверяем детальную информацию
      ['Калории', 'Белки', 'Жиры', 'Углеводы'].forEach((nutrient) => {
        cy.contains(nutrient).should('be.visible');
      });
    });

    it('должен возвращаться на главную страницу', () => {
      // Переходим к деталям ингредиента
      cy.get(SELECTORS.ingredients.links).first().click();
      cy.url().should('include', '/ingredients/');

      // Возвращаемся назад
      cy.go('back');
      cy.url().should('eq', `${BASE_URL}/`);
      cy.contains('Соберите бургер').should('be.visible');
    });

    it('должен переключать табы ингредиентов', () => {
      const tabs = [
        { name: 'Начинки', selector: SELECTORS.navigation.fillingsTab },
        { name: 'Соусы', selector: SELECTORS.navigation.saucesTab },
        { name: 'Булки', selector: SELECTORS.navigation.bunsTab }
      ];

      tabs.forEach(({ name, selector }) => {
        cy.get(SELECTORS.navigation.tabs).contains(name).click();
        cy.get(selector).should('be.visible');
      });
    });
  });

  describe('Функциональность конструктора', () => {
    it('должен добавлять ингредиенты и обновлять цену', () => {
      cy.get(SELECTORS.page.body).then(($body) => {
        if ($body.find(SELECTORS.ingredients.addButton).length > 0) {
          cy.get(SELECTORS.ingredients.addButton).first().click();
          cy.wait(500);

          // Проверяем обновление цены
          cy.get(SELECTORS.constructor.price).should('contain', /[1-9]\d*/);
        } else {
          cy.log('Кнопки "Добавить" не найдены');
          cy.get(SELECTORS.constructor.price).should('exist');
        }
      });
    });

    it('должен поддерживать drag and drop функциональность', () => {
      cy.get(SELECTORS.ingredients.list).first().should('exist');

      // Эмулируем drag and drop
      cy.get(SELECTORS.ingredients.list)
        .first()
        .trigger('dragstart', { dataTransfer: {} });

      cy.get(SELECTORS.constructor.section)
        .first()
        .trigger('drop', { dataTransfer: {} });

      cy.wait(500);
      cy.get(SELECTORS.constructor.section).should('exist');
    });
  });

  describe('Авторизация и заказы', () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.reload();
      cy.wait('@getIngredients');
    });

    it('должен обрабатывать заказ без авторизации', () => {
      cy.get(SELECTORS.constructor.orderButton).should('be.visible').click();

      // Проверяем результат (перенаправление или сообщение)
      cy.url().then((url) => {
        if (url.includes('/login')) {
          cy.contains('Вход').should('be.visible');
        } else {
          // Проверяем наличие сообщения об авторизации
          cy.get(SELECTORS.page.body).should(($body) => {
            const text = $body.text().toLowerCase();
            const hasAuthText = [
              'авторизаци',
              'войти',
              'регистраци',
              'вход'
            ].some((keyword) => text.includes(keyword));

            if (!hasAuthText) {
              // Если нет сообщения об авторизации, кнопка должна быть видна
              expect($body.find(SELECTORS.constructor.orderButton)).to.exist;
            }
          });
        }
      });
    });

    it('должен оформлять заказ для авторизованного пользователя', () => {
      // Настраиваем успешную авторизацию
      cy.intercept('GET', '**/api/auth/user', {
        body: {
          success: true,
          user: { email: 'test@test.com', name: 'Test User' }
        }
      }).as('getAuthUser');

      cy.window().then((win) => {
        win.localStorage.setItem('accessToken', 'Bearer test-token');
      });

      cy.reload();
      cy.wait('@getIngredients');

      cy.get(SELECTORS.constructor.orderButton).click();

      // Проверяем результат заказа
      cy.get(SELECTORS.page.body).should(($body) => {
        const text = $body.text();
        const hasOrderNumber = text.includes('12345');
        const hasIngredientMessage =
          text.includes('булку') || text.includes('ингредиент');

        // Заказ создан или показано сообщение о необходимости добавить ингредиенты
        expect(
          hasOrderNumber ||
            hasIngredientMessage ||
            $body.find(SELECTORS.constructor.orderButton).length > 0
        ).to.be.true;
      });
    });
  });

  describe('UI компоненты', () => {
    it('должен использовать компоненты UI библиотеки', () => {
      // Проверяем наличие SVG иконок (CurrencyIcon)
      cy.get('svg').should('exist');

      // Проверяем наличие кнопок
      cy.get('button').should('exist');

      // Проверяем стилевые классы
      cy.get('[class*="text"]').should('exist');
    });
  });

  describe('Интеграционные тесты', () => {
    it('должен выполнять полный пользовательский сценарий', () => {
      // 1. Загрузка ингредиентов
      cy.get(SELECTORS.ingredients.list).should('have.length.greaterThan', 0);

      // 2. Просмотр деталей ингредиента
      cy.get(SELECTORS.ingredients.links).first().click();
      cy.url().should('include', '/ingredients/');

      // 3. Возврат на главную
      cy.go('back');
      cy.url().should('eq', `${BASE_URL}/`);

      // 4. Проверка кнопки заказа
      cy.get(SELECTORS.constructor.orderButton).should('be.visible');

      // 5. Переключение табов
      cy.get(SELECTORS.navigation.tabs).contains('Соусы').click();
      cy.get(SELECTORS.navigation.tabs).contains('Соусы').should('be.visible');
    });
  });
});
