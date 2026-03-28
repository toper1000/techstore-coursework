import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './index';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export const useCart = () =>
  useAppSelector((state) => state.cart);

export const useCartItemCount = () =>
  useAppSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0)
  );

export const useCartTotal = () =>
  useAppSelector((state) =>
    state.cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    )
  );
