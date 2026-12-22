import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getNotifications,
  getUnreadCount,
  readNotification,
  readAllNotifications,
} from "../services/notification.api";
import { logout } from "../../auth/state/auth.slice";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";

// the once-a-minute check. If it fails we say nothing: the next check will try again
export const fetchUnreadCount = createAsyncThunk(
  "notifications/fetchUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getUnreadCount();
      return data.unreadCount;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

// the latest few, for the bell's dropdown
export const fetchRecent = createAsyncThunk(
  "notifications/fetchRecent",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getNotifications({ limit: 8 });
      return { notifications: data.notifications, unreadCount: data.unreadCount };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

// a full page of the list, for the Notifications page
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (params, { rejectWithValue }) => {
    try {
      const data = await getNotifications(params);
      return {
        notifications: data.notifications,
        pagination: data.pagination,
        unreadCount: data.unreadCount,
      };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const markRead = createAsyncThunk(
  "notifications/markRead",
  async (id, { rejectWithValue }) => {
    try {
      const data = await readNotification(id);
      return { id, unreadCount: data.unreadCount };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const markAllRead = createAsyncThunk(
  "notifications/markAllRead",
  async (_, { rejectWithValue }) => {
    try {
      const data = await readAllNotifications();
      return data.unreadCount;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const initialState = {
  unreadCount: 0,

  recent: [],
  recentLoading: false,

  items: [],
  pagination: null,
  loading: false,
  error: null,
  latestId: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })

      .addCase(fetchRecent.pending, (state) => {
        state.recentLoading = true;
      })
      .addCase(fetchRecent.fulfilled, (state, action) => {
        state.recentLoading = false;
        state.recent = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(fetchRecent.rejected, (state) => {
        state.recentLoading = false;
      })

      .addCase(fetchNotifications.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.latestId = action.meta.requestId;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        if (state.latestId !== action.meta.requestId) return; // an old reply, ignore
        state.loading = false;
        state.items = action.payload.notifications;
        state.pagination = action.payload.pagination;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        if (state.latestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(markRead.fulfilled, (state, action) => {
        const { id, unreadCount } = action.payload;
        [state.recent, state.items].forEach((list) => {
          const found = list.find((n) => n._id === id);
          if (found) found.read = true;
        });
        state.unreadCount = unreadCount; // the server's number, never our own guess
      })

      .addCase(markAllRead.fulfilled, (state, action) => {
        [state.recent, state.items].forEach((list) => {
          list.forEach((n) => {
            n.read = true;
          });
        });
        state.unreadCount = action.payload;
      })

      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState);
  },
});

export default notificationSlice.reducer;