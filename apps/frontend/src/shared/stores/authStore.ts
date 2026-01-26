import { create } from "zustand";

type AuthState = {
  token: string | null;
  setToken: (token: string | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("gamespace_token"),
  setToken: (token) => {
    if (token) {
      localStorage.setItem("gamespace_token", token);
    } else {
      localStorage.removeItem("gamespace_token");
    }
    set({ token });
  }
}));
