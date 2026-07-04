import { handleLoutUser } from "@/utils";
import axios, { AxiosInstance, AxiosError } from "axios";


const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;

export class Client {
  api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: baseURL,
      xsrfHeaderName: "X-CSRFToken",
      responseType: "json",
    });

    // Global 401 handler
    this.api.interceptors.response.use(
      (response) => {
        if (response.status === 401) {
          console.log("401 detected — logging out");
          handleLoutUser();
        }
        return response;
      },
      (error: AxiosError) => {
        console.log("Interceptor hit");
        console.log("Status:", error.response?.status);
        console.log("Full error:", error);

        if (error.response?.status === 401) {
          console.log("401 detected — logging out");
          handleLoutUser();
        }

        return Promise.reject(error);
      },
    );
  }
}
