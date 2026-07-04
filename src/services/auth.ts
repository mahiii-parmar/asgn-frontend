import { localStorageKeys } from "@/lib/constants";
import { BrowserPersistence } from "@/utils";
import { Client } from "./apiClient";

const client = new Client();
const storage = new BrowserPersistence();


export default class authService {
    getToken(): string | undefined {
        const token = storage.getItem(localStorageKeys.ACCESS_TOKEN);
        if (token) {
            return storage.getItem(localStorageKeys.ACCESS_TOKEN) as string;
        }
        return undefined;
    }

    private getAuthHeaders(): Record<string, string> {
        const token = this.getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    login(data: { email: string; password: string; remember?: boolean } | FormData) {
        return client.api({
            method: "post",
            url: "auth/login",
            headers: {
                "Content-Type": "application/json",
            },
            data,
        });
    }
}