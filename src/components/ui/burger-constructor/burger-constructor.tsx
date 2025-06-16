import React, { FC } from 'react';
import {
  Button,
  ConstructorElement,
  CurrencyIcon
} from '@zlden/react-developer-burger-ui-components';
import styles from './burger-constructor.module.css';
import { BurgerConstructorUIProps } from './type';
import { TConstructorIngredient } from '@utils-types';
import { BurgerConstructorElement, Modal } from '@components';
import { Preloader, OrderDetailsUI } from '@ui';

export const BurgerConstructorUI: FC<BurgerConstructorUIProps> = ({
  constructorItems,
  orderRequest,
  price,
  orderModalData,
  onOrderClick,
  closeOrderModal
}) => {
  // ОТЛАДКА: Проверяем данные конструктора
  console.log('🏗️ BurgerConstructorUI - состояние конструктора:', {
    bunExists: !!constructorItems.bun,
    bunData: constructorItems.bun
      ? {
          id: constructorItems.bun._id,
          name: constructorItems.bun.name
        }
      : null,
    ingredientsCount: constructorItems.ingredients.length,
    ingredientsData: constructorItems.ingredients.map(
      (item: TConstructorIngredient, index: number) => ({
        index,
        id: item.id,
        originalId: item._id,
        name: item.name,
        type: item.type
      })
    )
  });

  // ОТЛАДКА: Проверяем на дубликаты в ингредиентах конструктора
  const ingredientIds = constructorItems.ingredients.map(
    (item: TConstructorIngredient) => item.id
  );
  const uniqueIngredientIds = Array.from(new Set(ingredientIds));
  if (ingredientIds.length !== uniqueIngredientIds.length) {
    console.error('❌ ДУБЛИКАТЫ В КОНСТРУКТОРЕ:', {
      totalItems: ingredientIds.length,
      uniqueItems: uniqueIngredientIds.length,
      allIds: ingredientIds,
      duplicateIds: ingredientIds.filter(
        (id: string, index: number) => ingredientIds.indexOf(id) !== index
      )
    });
  }

  return (
    <section className={styles.burger_constructor}>
      {constructorItems.bun ? (
        <div className={`${styles.element} mb-4 mr-4`}>
          <ConstructorElement
            type='top'
            isLocked
            text={`${constructorItems.bun.name} (верх)`}
            price={constructorItems.bun.price}
            thumbnail={constructorItems.bun.image}
          />
        </div>
      ) : (
        <div
          className={`${styles.noBuns} ${styles.noBunsTop} ml-8 mb-4 mr-5 text text_type_main-default`}
        >
          Выберите булки
        </div>
      )}
      <ul className={styles.elements}>
        {constructorItems.ingredients.length > 0 ? (
          constructorItems.ingredients.map(
            (item: TConstructorIngredient, index: number) => {
              // ОТЛАДКА: Логируем каждый элемент конструктора
              console.log(`🍔 Рендерим элемент конструктора:`, {
                index,
                id: item.id,
                originalId: item._id,
                name: item.name,
                type: item.type
              });

              return (
                <BurgerConstructorElement
                  ingredient={item}
                  index={index}
                  totalItems={constructorItems.ingredients.length}
                  key={item.id}
                />
              );
            }
          )
        ) : (
          <div
            className={`${styles.noBuns} ml-8 mb-4 mr-5 text text_type_main-default`}
          >
            Выберите начинку
          </div>
        )}
      </ul>
      {constructorItems.bun ? (
        <div className={`${styles.element} mt-4 mr-4`}>
          <ConstructorElement
            type='bottom'
            isLocked
            text={`${constructorItems.bun.name} (низ)`}
            price={constructorItems.bun.price}
            thumbnail={constructorItems.bun.image}
          />
        </div>
      ) : (
        <div
          className={`${styles.noBuns} ${styles.noBunsBottom} ml-8 mb-4 mr-5 text text_type_main-default`}
        >
          Выберите соусы
        </div>
      )}
      <div className={`${styles.total} mt-10 mr-4`}>
        <div className={`${styles.cost} mr-10`}>
          <p className={`text ${styles.text} mr-2`}>{price}</p>
          <CurrencyIcon type='primary' />
        </div>
        <Button
          htmlType='button'
          type='primary'
          size='large'
          children='Оформить заказ'
          onClick={onOrderClick}
        />
      </div>

      {orderRequest && (
        <Modal onClose={closeOrderModal} title={'Оформляем заказ...'}>
          <Preloader />
        </Modal>
      )}

      {orderModalData && (
        <Modal
          onClose={closeOrderModal}
          title={orderRequest ? 'Оформляем заказ...' : ''}
        >
          <OrderDetailsUI orderNumber={orderModalData.number} />
        </Modal>
      )}
    </section>
  );
};
