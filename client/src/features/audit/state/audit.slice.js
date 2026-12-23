import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAuditLogs } from "../services/audit.api";
import { logout } from "../../auth/state/auth.slice";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";

export const fetchAuditLogs = createAsyncThunk(
  "audit/fetchAuditLogs",
  async (params, { rejectWithValue }) => {
    try {
      const data = await getAuditLogs(params);
      return { logs: data.logs, pagination: data.pagination };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const initialState = {
  logs: [],
  pagination: null,
  loading: false,
  error: null,
  latestId: null,
};

const auditSlice = createSlice({
  name: "audit",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuditLogs.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.latestId = action.meta.requestId;
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        if (state.latestId !== action.meta.requestId) return; // an old reply, ignore
        state.loading = false;
        state.logs = action.payload.logs;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        if (state.latestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState);
  },
});

export default auditSlice.reducer;