"use client";

import { localStorageKeys, Tab } from "@/lib/constants";
import { BrowserPersistence } from "@/utils";
import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";
// import { AccountTab, localStorageKeys } from "@/utils/constant";
// import BrowserPersistence from "@/utils/simplePersistence";
// import { Tab } from "@/utils/constant";

interface AuthContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  isCurrentAuthTab: Tab;
  // myAccountTab: AccountTab;
  setCurrentAuthTab: (tab: Tab) => void;
  // setMyAccountTab: (tab: AccountTab) => void;
  authToken: string;
  setAutToken: (token: string) => void;
  // inquiryModal: boolean;
  // setInquiryModal: (value: boolean) => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  setIsAuthenticated: () => {},
  isCurrentAuthTab: "login",
  // myAccountTab: "current",
  setCurrentAuthTab: () => {},
  // setMyAccountTab: () => {},
  authToken: "",
  setAutToken: () => {},
  // inquiryModal: false,
  // setInquiryModal: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const getInitialAuthTab = (): Tab => {
    if (typeof window === "undefined") return "login";
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    return tabParam === "signup" ? "signup" : "login";
  };

  const storage = new BrowserPersistence();
  const initialToken = storage.getItem(localStorageKeys.ACCESS_TOKEN) as
    | string
    | undefined;
  const [isAuthenticated, setIsAuthenticated] = useState(!!initialToken);
  const [authToken, setAutToken] = useState(initialToken || "");
  const [isCurrentAuthTab, setCurrentAuthTab] = useState<Tab>(getInitialAuthTab);
  // const [myAccountTab, setMyAccountTab] = useState<AccountTab>("current");
  // const [inquiryModal, setInquiryModal] = useState(false);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        isCurrentAuthTab,
        setCurrentAuthTab,
        // myAccountTab,
        // setMyAccountTab,
        authToken,
        setAutToken,
        // inquiryModal,
        // setInquiryModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
