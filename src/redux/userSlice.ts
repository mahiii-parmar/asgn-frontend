import { cookieStorageKey, localStorageKeys } from "@/lib/constants";
import { BrowserPersistence } from "@/utils";
import CookiePersistence from "@/utils/cookiePersistence";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
// import BrowserPersistence from "@/utils/simplePersistence";
// import { cookieStorageKey, localStorageKeys } from "@/utils/constant";
// import { CookiePersistence } from "@/utils";

const storage = new BrowserPersistence();
const localCookie = new CookiePersistence();
const access_token = storage.getItem(localStorageKeys.ACCESS_TOKEN);

interface UserState {
  currentUser: {
    email: string;
    firstname: string;
    lastname: string;
  };
  isSignedIn: boolean;
  access_token?: string;
  refresh_token?: string;
}

const initialState: UserState = {
  currentUser: { email: "", firstname: "", lastname: "" },
  isSignedIn: !!access_token,
};

const UserSlice = createSlice({
  name: "homepage",
  initialState,
  reducers: {
    setCurrentUser: (
      state,
      action: PayloadAction<{
        email: string;
        firstname: string;
        lastname: string;
      }>,
    ) => {
      return {
        ...state,
        currentUser: action.payload,
      };
    },

    setToken: (
      state,
      action: PayloadAction<{ access_token?: string; refresh_token?: string }>,
    ) => {
      if (action.payload.access_token) {
        storage.setItem(
          localStorageKeys.ACCESS_TOKEN,
          action.payload.access_token,
          86400000, // 1Day
        );
        if (action.payload.refresh_token) {
          storage.setItem(
            localStorageKeys.REFRESH_TOKEN,
            action.payload.refresh_token,
            86400000, // 1Day
          );
        }

        // storage.setItem(
        //   localStorageKeys.REFRESH_TOKEN,
        //   action.payload.refresh_token,
        //   86400000, // 1Day
        // );

        localCookie.setItem(
          cookieStorageKey.ACCESS_TOKEN,
          action.payload.access_token,
          86400000, // 1Day
        );

        return {
          ...state,
          access_token: action.payload.access_token,
          refresh_token: action.payload.refresh_token,
          isSignedIn: true,
        };
      }
    },

    clearToken: (state) => {
      storage.removeItem(localStorageKeys.ACCESS_TOKEN);
      storage.removeItem(localStorageKeys.REFRESH_TOKEN);
      localCookie.removeItem(cookieStorageKey.ACCESS_TOKEN);
      if (typeof document !== "undefined") {
        document.cookie =
          "PHPSESSID=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      }
      return {
        ...state,
        access_token: "",
        refresh_token: "",
        isSignedIn: false,
      };
    },
  },
});

export const { setCurrentUser, setToken, clearToken } = UserSlice.actions;
export default UserSlice.reducer;
