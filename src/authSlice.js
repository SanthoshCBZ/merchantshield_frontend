import { createSlice } from "@reduxjs/toolkit";

const stored = (() => {
  try {
    return JSON.parse(localStorage.getItem("wrm-accuracy-auth") || "null");
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: stored?.token || "",
    user: stored?.user || null,
  },
  reducers: {
    signedIn(state, action) {
      state.token = action.payload.access_token;
      state.user = action.payload.user;
      localStorage.setItem(
        "wrm-accuracy-auth",
        JSON.stringify({ token: state.token, user: state.user }),
      );
    },
    signedOut(state) {
      state.token = "";
      state.user = null;
      localStorage.removeItem("wrm-accuracy-auth");
    },
  },
});

export const { signedIn, signedOut } = authSlice.actions;
export default authSlice.reducer;
