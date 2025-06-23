import { forwardRef } from 'react';
import { TIngredientsCategoryProps } from './type';
import { IngredientsCategoryUI } from '@ui';

export const IngredientsCategory = forwardRef<
  HTMLUListElement,
  TIngredientsCategoryProps
>(({ title, titleRef, ingredients, ingredientCounts }, ref) => (
  <IngredientsCategoryUI
    title={title}
    titleRef={titleRef}
    ingredients={ingredients || []}
    ingredientsCounters={ingredientCounts}
    ref={ref}
  />
));
