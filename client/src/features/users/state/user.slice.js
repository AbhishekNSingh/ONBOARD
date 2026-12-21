import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getUsers,
  getManagerList,
  updateUserRole,
  assignUserManager,
  setUserSalary,
  setUserLeaveQuota,
  
} from "../services/user.api";
import { logout } from "../../auth/state/auth.slice";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (params, { rejectWithValue }) => {
    try {
      const data = await getUsers(params);
      return { users: data.users, pagination: data.pagination };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

// the dropdown needs EVERY manager, whichever page of users is showing
export const fetchManagers = createAsyncThunk(
  "users/fetchManagers",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getManagerList();
      return data.managers;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

// every change does: call the server, reload the SAME page with the SAME filters, return the message
const makeUserAction = (name, request) =>
  createAsyncThunk(
    `users/${name}`,
    async (arg, { dispatch, getState, rejectWithValue }) => {
      try {
        const data = await request(arg);
        dispatch(fetchUsers(getState().users.query));
        dispatch(fetchManagers());
        return data.message;
      } catch (err) {
        return rejectWithValue(getErrorMessage(err));
      }
    },
  );

export const changeUserRole = makeUserAction("changeUserRole", ({ id, role }) =>
  updateUserRole(id, role),
);
export const assignManager = makeUserAction(
  "assignManager",
  ({ id, managerId }) => assignUserManager(id, managerId),
);
export const saveSalary = makeUserAction("saveSalary", ({ id, baseSalary }) =>
  setUserSalary(id, baseSalary),
);

export const saveLeaveQuota = makeUserAction(
  "saveLeaveQuota",
  ({ id, leaveQuota }) => setUserLeaveQuota(id, leaveQuota),
);

const initialState = {
  users: [],
  pagination: null,
  query: { page: 1, limit: 10, search: "", role: "" }, // the last request we made
  latestRequestId: null,
  managers: [],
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
      .addCase(fetchUsers.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.query = action.meta.arg; // remember what was asked
        state.latestRequestId = action.meta.requestId;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        // a slow reply to an OLD request must not overwrite a newer one
        if (state.latestRequestId !== action.meta.requestId) return;
        state.loading = false;
        state.users = action.payload.users;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        if (state.latestRequestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchManagers.fulfilled, (state, action) => {
        state.managers = action.payload;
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
    [saveSalary, saveLeaveQuota].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.updatingId = action.meta.arg.id;
        })
        .addCase(thunk.fulfilled, (state) => {
          state.updatingId = null;
        })
        .addCase(thunk.rejected, (state) => {
          state.updatingId = null;
        });
    });

    builder
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState);
  },
});

export const { clearActionError } = userSlice.actions;
export default userSlice.reducer;
