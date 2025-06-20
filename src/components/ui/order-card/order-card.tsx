import { FC, memo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FormattedDate } from '@zlden/react-developer-burger-ui-components';
import { OrderCardUIProps } from './type';
import { OrderStatus } from '@components';
import styles from './order-card.module.css';

export const OrderCardUI: FC<OrderCardUIProps> = memo(
  ({ orderInfo, maxIngredients, locationState }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleClick = () => {
      const isProfileOrders = location.pathname.includes('/profile/orders');
      const path = isProfileOrders
        ? `/profile/orders/${orderInfo.number}`
        : `/feed/${orderInfo.number}`;

      navigate(path, { state: locationState });
    };

    return (
      <li className={styles.card} onClick={handleClick}>
        <div className={styles.info}>
          <div className={styles.row}>
            <p className='text text_type_digits-default'>#{orderInfo.number}</p>
            <FormattedDate
              className='text text_type_main-default text_color_inactive'
              date={orderInfo.date}
            />
          </div>
          <h3 className='text text_type_main-medium mt-6'>{orderInfo.name}</h3>
        </div>
        <OrderStatus status={orderInfo.status} />
        <div className={styles.images}>
          <ul className={styles.list}>
            {orderInfo.ingredientsToShow.map((ingredient, index) => (
              <li className={styles.item} key={ingredient._id + index}>
                <img
                  className={styles.image}
                  src={ingredient.image}
                  alt={ingredient.name}
                />
              </li>
            ))}
            {orderInfo.remains > 0 && (
              <li className={styles.item}>
                <img
                  className={styles.image}
                  style={{ opacity: 0.5 }}
                  src={orderInfo.ingredientsToShow[maxIngredients - 1].image}
                  alt={orderInfo.ingredientsToShow[maxIngredients - 1].name}
                />
                <div className={styles.remain}>
                  <p className='text text_type_main-small'>
                    +{orderInfo.remains}
                  </p>
                </div>
              </li>
            )}
          </ul>
          <div className={styles.price}>
            <p className='text text_type_digits-default'>{orderInfo.total}</p>
            <div className={styles.currency} />
          </div>
        </div>
      </li>
    );
  }
);
