import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getUsers,
  updateUserRole,
  assignUserManager,
  setUserSalary,
} from "../services/user.api";
import { logout } from "../../auth/state/auth.slice";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getUsers();
      return data.users;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

// every change below does the same three things: call the server, reload the list, return the message
const makeUserAction = (name, request) =>
  createAsyncThunk(`users/${name}`, async (arg, { dispatch, rejectWithValue }) => {
    try {
      const data = await request(arg);
      dispatch(fetchUsers());
      return data.message;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  });

export const changeUserRole = makeUserAction("changeUserRole", ({ id, role }) =>
  updateUserRole(id, role)
);
export const assignManager = makeUserAction("assignManager", ({ id, managerId }) =>
  assignUserManager(id, managerId)
);
export const saveSalary = makeUserAction("saveSalary", ({ id, baseSalary }) =>
  setUserSalary(id, baseSalary)
);

const initialState = {
  users: [],
  loading: false,
  error: null,
  updatingId: null,
  actionError: null,
};

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    clearActionError: (state) => {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // role and manager changes share one page-level error box
    [changeUserRole, assignManager].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.updatingId = action.meta.arg.id;
          state.actionError = null;
        })
        .addCase(thunk.fulfilled, (state) => {
          state.updatingId = null;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.updatingId = null;
          state.actionError = action.payload;
        });
    });

    // salary has its own pop-up, which shows its own error, so no actionError here
    builder
      .addCase(saveSalary.pending, (state, action) => {
        state.updatingId = action.meta.arg.id;
      })
      .addCase(saveSalary.fulfilled, (state) => {
        state.updatingId = null;
      })
      .addCase(saveSalary.rejected, (state) => {
        state.updatingId = null;
      });

    builder
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState);
  },
});

export const { clearActionError } = userSlice.actions;
export default userSlice.reducer;