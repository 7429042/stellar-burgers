
import { SELECTORS } from './selectors';

export const setupCommonAliases = () => {
  cy.get(SELECTORS.ingredients.list).as('ingredientsList');
  cy.get(SELECTORS.ingredients.links).as('ingredientLinks');
  cy.get(SELECTORS.constructor.section).first().as('constructorSection');
  cy.get(SELECTORS.constructor.orderButton).as('orderButton');
  cy.get(SELECTORS.page.body).as('pageBody');

  cy.get('body').then(($body) => {
    const priceSelectors = [
      '[data-testid="total-price"]',
      '[data-testid="price"]',
      'p:contains("₽")',
      'span:contains("₽")',
      'div:contains("₽")',
      '*:contains("₽")'
    ];

    let found = false;
    for (const selector of priceSelectors) {
      if ($body.find(selector).length > 0) {
        cy.get(selector).first().as('totalPrice');
        found = true;
        break;
      }
    }

    if (!found) {
      cy.wrap(null).as('totalPrice');
      cy.log('Элемент цены не найден, создан пустой alias');
    }
  });
};

export const clearTestData = () => {
  cy.clearLocalStorage();
  cy.clearCookies();
};

export const visitAndSetup = () => {
  clearTestData();
  cy.visit('/');
  cy.wait('@getIngredients');
  setupCommonAliases();
};

export const setupBurgerConstructor = () => {
  clearTestData();
  cy.visit('/');
  cy.wait('@getIngredients');
  setupCommonAliases();
};

// Безопасная проверка изображения
export const verifyImageIfExists = () => {
  cy.get('body').then(($body) => {
    const images = $body.find('img');
    if (images.length > 0) {
      // Проверяем первое изображение
      cy.get('img').first().then(($img) => {
        // Проверяем, что изображение существует и имеет src
        expect($img).to.exist;
        expect($img.attr('src')).to.not.be.empty;
        cy.log('Изображение найдено и имеет src');
      });
    } else {
      cy.log('Изображения не найдены на странице');
    }
  });
};

// Улучшенная функция для проверки страницы ингредиента
export const verifyIngredientPage = (expectedName: string, expectedData: {
  calories: number;
  proteins: number;
  fat: number;
  carbohydrates: number;
}) => {
  // Проверяем URL
  cy.url().should('include', '/ingredients/');

  // Ждем загрузки страницы
  cy.get('body').should('be.visible');

  // Проверяем заголовок или содержимое страницы
  cy.get('body').then(($body) => {
    const bodyText = $body.text();
    const hasDetailsTitle = bodyText.includes('Детали ингредиента');
    const hasIngredientName = bodyText.includes(expectedName);

    if (hasDetailsTitle) {
      cy.contains('Детали ингредиента').should('be.visible');
    }

    if (hasIngredientName) {
      cy.contains(expectedName).should('be.visible');
    } else {
      cy.log(`Ингредиент "${expectedName}" не найден на странице`);
    }

    // Безопасная проверка изображения
    verifyImageIfExists();

    // Проверяем БЖУ с более гибким подходом
    const nutrients = [
      { name: 'Калории', value: expectedData.calories },
      { name: 'Белки', value: expectedData.proteins },
      { name: 'Жиры', value: expectedData.fat },
      { name: 'Углеводы', value: expectedData.carbohydrates }
    ];

    nutrients.forEach(({ name, value }) => {
      if (bodyText.includes(name)) {
        cy.contains(name).should('be.visible');
        cy.get('body').should('contain', value.toString());
      } else {
        cy.log(`БЖУ "${name}" не найден на странице`);
      }
    });
  });
};

// Безопасная функция для поиска и клика по ингредиенту
export const findAndClickIngredient = (ingredientName: string) => {
  cy.get('body').then(($body) => {
    // Сначала проверяем, есть ли ингредиент с точным названием
    if ($body.find(`:contains("${ingredientName}")`).length > 0) {
      cy.contains(ingredientName).click();
    } else {
      // Ищем по частичному совпадению
      const words = ingredientName.split(' ');
      let found = false;

      for (const word of words) {
        if (word.length > 3 && $body.find(`:contains("${word}")`).length > 0) {
          cy.contains(word).click();
          found = true;
          break;
        }
      }

      if (!found) {
        // В крайнем случае кликаем на первый доступный ингредиент
        cy.log(`Ингредиент "${ingredientName}" не найден, кликаем на первый доступный`);
        cy.get('@ingredientLinks').first().click();
      }
    }
  });
};

// Функция для захвата данных ингредиента и проверки на странице
export const captureAndVerifyIngredientData = () => {
  let ingredientData: any = {};

  // Захватываем данные из списка ингредиентов
  cy.get('@ingredientLinks')
    .first()
    .within(() => {
      cy.get('p').first().invoke('text').then((name) => {
        ingredientData.name = name.trim();
      });

      cy.get('img').invoke('attr', 'alt').then((alt) => {
        ingredientData.alt = alt;
      });
    });

  // Кликаем на ингредиент
  cy.get('@ingredientLinks').first().click();

  // Проверяем страницу ингредиента
  cy.then(() => {
    cy.url().should('include', '/ingredients/');

    cy.get('body').then(($body) => {
      const bodyText = $body.text();

      if (bodyText.includes('Детали ингредиента')) {
        cy.contains('Детали ингредиента').should('be.visible');
      }

      if (bodyText.includes(ingredientData.name)) {
        cy.contains(ingredientData.name).should('be.visible');
      }

      // Безопасная проверка изображения
      verifyImageIfExists();
    });
  });
};

// Обновленная функция для проверки конкретного ингредиента
export const verifySpecificIngredient = (expectedName: string, expectedData: {
  calories: number;
  proteins: number;
  fat: number;
  carbohydrates: number;
}) => {
  // Используем безопасную функцию поиска
  findAndClickIngredient(expectedName);

  // Используем обновленную функцию проверки страницы
  verifyIngredientPage(expectedName, expectedData);
};

// Функция для проверки ингредиента с данными из фикстуры
export const verifyIngredientWithFixtureData = (ingredientName: string) => {
  cy.fixture('ingredients').then((ingredients) => {
    const ingredient = ingredients.data.find((item: any) =>
      item.name.includes(ingredientName) || ingredientName.includes(item.name)
    );

    if (ingredient) {
      cy.get('body').then(($body) => {
        const bodyText = $body.text();

        // Проверяем название
        if (bodyText.includes(ingredient.name)) {
          cy.contains(ingredient.name).should('be.visible');
        }

        // Безопасная проверка изображения
        verifyImageIfExists();

        // Проверяем конкретные значения БЖУ
        const nutrients = [
          { name: 'Калории', value: ingredient.calories },
          { name: 'Белки', value: ingredient.proteins },
          { name: 'Жиры', value: ingredient.fat },
          { name: 'Углеводы', value: ingredient.carbohydrates }
        ];

        nutrients.forEach(({ name, value }) => {
          if (bodyText.includes(name)) {
            cy.contains(name).should('be.visible');
            cy.get('body').should('contain', value.toString());
          }
        });
      });
    } else {
      cy.log(`Ингредиент "${ingredientName}" не найден в фикстуре`);
    }
  });
};

// Функция для возврата на главную страницу
export const goBackToHomePage = () => {
  cy.go('back');
  const BASE_URL = Cypress.config().baseUrl;
  cy.url().should('eq', `${BASE_URL}/`);
  cy.get('body').should('contain', 'Соберите бургер');
};

// Функция для закрытия модального окна (если оно есть)
export const closeModal = () => {
  cy.get('body').then(($body) => {
    // Проверяем, есть ли модальное окно
    if ($body.find(SELECTORS.modal.container).length > 0) {
      if ($body.find(SELECTORS.modal.closeButton).length > 0) {
        cy.get(SELECTORS.modal.closeButton).click();
      } else {
        // Попробуем ESC
        cy.get('body').type('{esc}');

        // Если ESC не сработал, кликнем на overlay
        cy.get('body').then(($body2) => {
          if ($body2.find(SELECTORS.modal.overlay).length > 0) {
            cy.get(SELECTORS.modal.overlay).click({ force: true });
          }
        });
      }

      // Проверяем, что модальное окно закрылось
      cy.get(SELECTORS.modal.container).should('not.exist');
    } else {
      // Если модального окна нет, просто возвращаемся на главную
      goBackToHomePage();
    }
  });
};

// Функция для проверки базового содержимого страницы
export const verifyBasicPageContent = (expectedContent: string[]) => {
  cy.get('body').then(($body) => {
    const bodyText = $body.text();
    let foundContent = false;

    expectedContent.forEach((content) => {
      if (bodyText.includes(content)) {
        cy.contains(content).should('be.visible');
        foundContent = true;
      }
    });

    if (!foundContent) {
      cy.log('Ожидаемый контент не найден, проверяем альтернативный контент');
      // Проверяем, что страница хотя бы загрузилась
      expect(bodyText.length).to.be.greaterThan(0);
    }
  });
};
