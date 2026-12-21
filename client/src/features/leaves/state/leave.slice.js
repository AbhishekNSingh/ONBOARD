import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getMyLeaves,
  createLeave,
  getPendingLeaves,
  decideLeaveRequest,
  getLeaveBalance,
} from "../services/leave.api";
import { logout } from "../../auth/state/auth.slice";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";

/* ---------- thunks ---------- */

export const fetchMyLeaves = createAsyncThunk(
  "leaves/fetchMyLeaves",
  async (params, { rejectWithValue }) => {
    try {
      const data = await getMyLeaves(params);
      return { leaves: data.leaves, pagination: data.pagination };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const submitLeave = createAsyncThunk(
  "leaves/submitLeave",
  async (leaveData, { rejectWithValue }) => {
    try {
      const data = await createLeave(leaveData);
      return data.leave;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const fetchPendingLeaves = createAsyncThunk(
  "leaves/fetchPendingLeaves",
  async (params, { rejectWithValue }) => {
    try {
      const data = await getPendingLeaves(params);
      return { leaves: data.leaves, pagination: data.pagination };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const decideLeave = createAsyncThunk(
  "leaves/decideLeave",
  async ({ id, status }, { dispatch, getState, rejectWithValue }) => {
    try {
      await decideLeaveRequest(id, status);
      // reload the page being viewed, so the totals and the next row are right
      dispatch(fetchPendingLeaves(getState().leaves.pendingQuery));
      return id;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const fetchLeaveBalance = createAsyncThunk(
  "leaves/fetchLeaveBalance",
  async (year, { rejectWithValue }) => {
    try {
      const data = await getLeaveBalance(year);
      return data.balance;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

/* ---------- slice ---------- */

const initialState = {
  myLeaves: [],
  myPagination: null,
  myLatestId: null,
  loading: false,
  error: null,
  submitting: false,
  submitError: null,
  balance: null,
  balanceLoading: false,
  balanceError: null,

  pendingLeaves: [],
  pendingPagination: null,
  pendingQuery: { page: 1, limit: 10 },
  pendingLatestId: null,
  pendingLoading: false,
  pendingError: null,
  decidingId: null,
  decideError: null,
};

const leaveSlice = createSlice({
  name: "leaves",
  initialState,
  reducers: {
    clearSubmitError: (state) => {
      state.submitError = null;
    },
    clearDecideError: (state) => {
      state.decideError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* --- my leaves --- */
      .addCase(fetchMyLeaves.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.myLatestId = action.meta.requestId;
      })
      .addCase(fetchMyLeaves.fulfilled, (state, action) => {
        if (state.myLatestId !== action.meta.requestId) return; // an old reply, ignore
        state.loading = false;
        state.myLeaves = action.payload.leaves;
        state.myPagination = action.payload.pagination;
      })
      .addCase(fetchMyLeaves.rejected, (state, action) => {
        if (state.myLatestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload;
      })

      /* --- sending a request (the page reloads the list itself) --- */
      .addCase(submitLeave.pending, (state) => {
        state.submitting = true;
        state.submitError = null;
      })
      .addCase(submitLeave.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(submitLeave.rejected, (state, action) => {
        state.submitting = false;
        state.submitError = action.payload;
      })

      /* --- the inbox --- */
      .addCase(fetchPendingLeaves.pending, (state, action) => {
        state.pendingLoading = true;
        state.pendingError = null;
        state.pendingQuery = action.meta.arg;
        state.pendingLatestId = action.meta.requestId;
      })
      .addCase(fetchPendingLeaves.fulfilled, (state, action) => {
        if (state.pendingLatestId !== action.meta.requestId) return;
        state.pendingLoading = false;
        state.pendingLeaves = action.payload.leaves;
        state.pendingPagination = action.payload.pagination;
      })
      .addCase(fetchPendingLeaves.rejected, (state, action) => {
        if (state.pendingLatestId !== action.meta.requestId) return;
        state.pendingLoading = false;
        state.pendingError = action.payload;
      })

      /* --- deciding one request --- */
      .addCase(decideLeave.pending, (state, action) => {
        state.decidingId = action.meta.arg.id; // which row is busy
        state.decideError = null;
      })
      .addCase(decideLeave.fulfilled, (state, action) => {
        state.decidingId = null;
        // hide the row at once, the reload then fills the page properly
        state.pendingLeaves = state.pendingLeaves.filter(
          (leave) => leave._id !== action.payload,
        );
      })
      .addCase(decideLeave.rejected, (state, action) => {
        state.decidingId = null;
        state.decideError = action.payload;
      })
      /* --- the yearly balance --- */
      .addCase(fetchLeaveBalance.pending, (state) => {
        state.balanceLoading = true;
        state.balanceError = null;
      })
      .addCase(fetchLeaveBalance.fulfilled, (state, action) => {
        state.balanceLoading = false;
        state.balance = action.payload;
      })
      .addCase(fetchLeaveBalance.rejected, (state, action) => {
        state.balanceLoading = false;
        state.balanceError = action.payload;
      })

      /* --- wipe everything when someone logs out --- */
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState);
  },
});

export const { clearSubmitError, clearDecideError } = leaveSlice.actions;
export default leaveSlice.reducer;
