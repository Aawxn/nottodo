/**
 * Navigation type definitions
 * Defines the param lists for each navigator to provide end-to-end type safety.
 */

/** Auth stack screens (shown when user is NOT authenticated) */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/** Main tab screens (shown when user IS authenticated) */
export type MainTabParamList = {
  Home: undefined;
  AddTodo: undefined;
  Settings: undefined;
};

/** Root stack — wraps auth and main flows. TodoDetail is a modal-style screen. */
export type RootStackParamList = {
  MainTabs: undefined;
  TodoDetail: {todoId: string};
  EditTodo: {todoId: string};
};
