
import api from "./api";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);

  if (response.data.token) {
    localStorage.setItem("infrawatch_token", response.data.token);
    localStorage.setItem(
      "infrawatch_user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  if (response.data.token) {
    localStorage.setItem("infrawatch_token", response.data.token);
    localStorage.setItem(
      "infrawatch_user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("infrawatch_token");
  localStorage.removeItem("infrawatch_user");
};
