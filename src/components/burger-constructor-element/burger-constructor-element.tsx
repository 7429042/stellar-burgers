import { FC, memo } from 'react';
import { BurgerConstructorElementUI } from '@ui';
import { BurgerConstructorElementProps } from './type';
import { useDispatch } from '../../services/store';
import {
  moveIngredient,
  removeIngredient
} from '../../services/reducers/rootSlice';

export const BurgerConstructorElement: FC<BurgerConstructorElementProps> = memo(
  ({ ingredient, index, totalItems }) => {
    const dispatch = useDispatch();

    // Перемещение ингредиента вниз
    const handleMoveDown = () => {
      if (index < totalItems - 1) {
        dispatch(
          moveIngredient({
            dragIndex: index,
            hoverIndex: index + 1
          })
        );
      }
    };

    // Перемещение ингредиента вверх
    const handleMoveUp = () => {
      if (index > 0) {
        dispatch(
          moveIngredient({
            dragIndex: index,
            hoverIndex: index - 1
          })
        );
      }
    };

    // Удаление ингредиента из конструктора
    const handleClose = () => {
      dispatch(removeIngredient(ingredient.id));
    };

    return (
      <BurgerConstructorElementUI
        ingredient={ingredient}
        index={index}
        totalItems={totalItems}
        handleMoveUp={handleMoveUp}
        handleMoveDown={handleMoveDown}
        handleClose={handleClose}
      />
    );
  }
);
