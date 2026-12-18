import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "@/types/user";

type UsersState = {
  status: "loading" | "ready";
  currentUser: User | null;
  items: User[];
  directoryLoaded: boolean;
};

const initialState: UsersState = {
  status: "loading",
  currentUser: null,
  items: [],
  directoryLoaded: false,
};

function upsertUser(users: User[], user: User) {
  const index = users.findIndex((item) => item.id === user.id);
  if (index === -1) {
    users.push(user);
  } else {
    users[index] = user;
  }
}

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    restoreSession(state, action: PayloadAction<User | null>) {
      state.currentUser = action.payload;
      state.status = "ready";
      if (action.payload) upsertUser(state.items, action.payload);
    },
    signIn(state, action: PayloadAction<User>) {
      state.currentUser = action.payload;
      state.status = "ready";
      upsertUser(state.items, action.payload);
    },
    signOut(state) {
      state.currentUser = null;
      state.status = "ready";
      state.items = [];
      state.directoryLoaded = false;
    },
    restoreUsers(state, action: PayloadAction<User[]>) {
      state.items = action.payload;
      state.directoryLoaded = true;
    },
  },
});

export const { restoreSession, restoreUsers, signIn, signOut } =
  usersSlice.actions;
export default usersSlice.reducer;
