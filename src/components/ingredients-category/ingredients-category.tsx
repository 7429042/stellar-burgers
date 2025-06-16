import { forwardRef, useMemo } from 'react';
import { TIngredientsCategoryProps } from './type';
import { TIngredient } from '@utils-types';
import { IngredientsCategoryUI } from '@ui';

export const IngredientsCategory = forwardRef<
  HTMLUListElement,
  TIngredientsCategoryProps
>(({ title, titleRef, ingredients }, ref) => {
  const ingredientsCounters = useMemo(() => {
    const counters: { [key: string]: number } = {};

    // Проверяем, что ingredients существует и является массивом
    if (!ingredients || !Array.isArray(ingredients)) {
      return counters;
    }

    ingredients.forEach((ingredient: TIngredient) => {
      if (!counters[ingredient._id]) counters[ingredient._id] = 0;
      counters[ingredient._id]++;
    });

    return counters;
  }, [ingredients]);

  return (
    <IngredientsCategoryUI
      title={title}
      titleRef={titleRef}
      ingredients={ingredients || []}
      ingredientsCounters={ingredientsCounters}
      ref={ref}
    />
  );
});
