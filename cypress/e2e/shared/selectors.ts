export const SELECTORS = {
  navigation: {
    tabs: 'nav ul',
    bunsTab: 'nav ul li:contains("Булки")',
    saucesTab: 'nav ul li:contains("Соусы")',
    fillingsTab: 'nav ul li:contains("Начинки")'
  },
  ingredients: {
    list: 'li',
    links: 'li a',
    addButton: 'button:contains("Добавить")',
    bunSection:
      '[data-testid="bun-section"], section:contains("Булки"), div:contains("Булки")',
    sauceSection:
      '[data-testid="sauce-section"], section:contains("Соусы"), div:contains("Соусы")',
    fillingSection:
      '[data-testid="filling-section"], section:contains("Начинки"), div:contains("Начинки")',
    name: 'p:first',
    image: 'img',
    price: 'p:contains("₽")'
  },
  constructor: {
    // Более специфичный селектор для конструктора бургера
    section: '[data-testid="constructor"], [class*="burger_constructor"], section[class*="constructor"]',
    bunTop: '[data-testid="bun-top"], .constructor__bun-top, div[class*="bun"]',
    bunBottom:
      '[data-testid="bun-bottom"], .constructor__bun-bottom, div[class*="bun"]',
    filling:
      '[data-testid="constructor-filling"], .constructor__filling, div[class*="filling"]',
    orderButton:
      '[data-testid="order-button"], button:contains("Оформить заказ")',
    price:
      '[data-testid="total-price"], [data-testid="price"], p:contains("₽"), span:contains("₽"), div:contains("₽"), *:contains("₽")',
    emptyBun: ':contains("Выберите булки")',
    emptyFilling: ':contains("Выберите начинку")',
    // Добавляем селекторы для элементов из BurgerConstructorUI
    elementDiv: '[class*="element"]',
    noBunsDiv: '[class*="noBuns"]',
    elementsUl: '[class*="elements"]'
  },
  modal: {
    container: '[data-testid="modal"], [role="dialog"], div[class*="modal"]',
    orderModal: '[data-testid="order-modal"]',
    ingredientModal: '[data-testid="ingredient-modal"]',
    closeButton:
      '[data-testid="close-modal"], button[aria-label="Закрыть"], [class*="close"]',
    overlay: '[data-testid="modal-overlay"], .modal-overlay',
    title: 'h1, h2, h3',
    ingredientName: 'h1, h2, h3, p:first',
    ingredientImage: 'img',
    nutrients: {
      calories: ':contains("Калории")',
      proteins: ':contains("Белки")',
      fat: ':contains("Жиры")',
      carbohydrates: ':contains("Углеводы")'
    }
  },
  // Селекторы для страницы деталей ингредиента (не модальное окно)
  ingredientPage: {
    container: 'main, [data-testid="ingredient-details"], .ingredient-details',
    title:
      'h1:contains("Детали ингредиента"), h2:contains("Детали ингредиента"), h3:contains("Детали ингредиента")',
    name: 'h1, h2, h3, p:first-of-type',
    image: 'img',
    nutrients: {
      section: '[data-testid="nutrition"], .nutrition, div:contains("Калории")',
      calories: ':contains("Калории")',
      proteins: ':contains("Белки")',
      fat: ':contains("Жиры")',
      carbohydrates: ':contains("Углеводы")'
    }
  },
  page: {
    main: 'main',
    body: 'body'
  }
} as const;
