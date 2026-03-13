import axios from "axios";
import API_BASE_URL from "../api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

let unauthorizedHandler = null;

function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
}

function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export { setAuthToken, setUnauthorizedHandler };
export default apiClient;
