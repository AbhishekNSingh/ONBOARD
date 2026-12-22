import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUnreadCount,
  fetchRecent,
  fetchNotifications,
  markRead,
  markAllRead,
} from "../state/notification.slice";

export const useNotifications = () => {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.notifications);

  const loadUnreadCount = useCallback(() => dispatch(fetchUnreadCount()), [dispatch]);
  const loadRecent = useCallback(() => dispatch(fetchRecent()), [dispatch]);
  const loadNotifications = useCallback(
    (params) => dispatch(fetchNotifications(params)),
    [dispatch]
  );
  const readOne = useCallback((id) => dispatch(markRead(id)), [dispatch]);
  const readAll = useCallback(() => dispatch(markAllRead()), [dispatch]);

  return { ...state, loadUnreadCount, loadRecent, loadNotifications, readOne, readAll };
};``