import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { AppDispatch, RootState } from './store';

/** Pre-typed `useDispatch` so thunks get correct typing at call sites. */
export const useAppDispatch: () => AppDispatch = useDispatch;

/** Pre-typed `useSelector` so state slices are inferred automatically. */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
