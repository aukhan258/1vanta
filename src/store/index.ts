import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "@/store/usersSlice";

export const createAppStore = () =>
  configureStore({
    reducer: {
      users: usersReducer,
    },
  });

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
