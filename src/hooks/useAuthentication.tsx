'use client';

import { useLoginMutation } from '@/api';
import { useAuthContext } from '@/context/AuthContext';
import { clearToken, setToken } from '@/redux/userSlice';
// import authService from '@/services/auth';
import type {
  LoginPayload
} from '@/types';
import { BrowserPersistence } from '@/utils';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

interface AuthenticationReturnProps {
  handleLogin: (payload: LoginPayload) => Promise<boolean>;
  handleLogout: () => void;
  isLoginPending: boolean;
}

// const authServiceInstance = new authService();
const storage = new BrowserPersistence();

export const useAuthentication = (): AuthenticationReturnProps => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { setIsAuthenticated, setAutToken } =
    useAuthContext();
  const { mutateAsync: login, isPending: isLoginPending } = useLoginMutation();

  const handleLogin = async (payload: LoginPayload): Promise<boolean> => {
    if (isLoginPending) return false;


    try {
      const response = await login(payload);
      const { accessToken, refreshToken, expiresIn } = response.data;
      setAutToken(accessToken);
      dispatch(setToken({ access_token: accessToken, refresh_token: refreshToken }));
      setIsAuthenticated(true);
      // authServiceInstance.setTokens(accessToken, refreshToken, expiresIn);
      storage.setItem('email', payload.email);
      router.push('/dashboard');
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleLogout = (): void => {
    storage.clear();
    dispatch(clearToken());
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  return {
    handleLogin,
    isLoginPending,
    handleLogout
  };
};
