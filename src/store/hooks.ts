/**
 * Redux Store — Typed Hooks
 *
 * Provides pre-typed versions of useDispatch and useSelector
 * so every component gets full type inference without manual typing.
 */

import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import type {RootState, AppDispatch} from './index';

/** Pre-typed dispatch hook — use this instead of plain useDispatch */
export const useAppDispatch: () => AppDispatch = useDispatch;

/** Pre-typed selector hook — use this instead of plain useSelector */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
