import { configureStore } from "@reduxjs/toolkit";
import UserSlice from "./userSlice";

const store = configureStore({
  reducer: {
    todo: UserSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;

