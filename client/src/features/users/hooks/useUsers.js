import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  fetchManagers,
  changeUserRole,
  assignManager,
  saveSalary,
  clearActionError,
  saveLeaveQuota
} from "../state/user.slice";

export const useUsers = () => {
  const dispatch = useDispatch();
  const { users, pagination, managers, loading, error, updatingId, actionError } =
    useSelector((state) => state.users);

  const loadUsers = useCallback((params) => dispatch(fetchUsers(params)), [dispatch]);
  const loadManagers = useCallback(() => dispatch(fetchManagers()), [dispatch]);

  const changeRole = useCallback(
    (id, role) => dispatch(changeUserRole({ id, role })).unwrap(),
    [dispatch]
  );

  const setManager = useCallback(
    (id, managerId) => dispatch(assignManager({ id, managerId })).unwrap(),
    [dispatch]
  );

  const updateSalary = useCallback(
    (id, baseSalary) => dispatch(saveSalary({ id, baseSalary })).unwrap(),
    [dispatch]
  );

  const updateQuota = useCallback(
  (id, leaveQuota) => dispatch(saveLeaveQuota({ id, leaveQuota })).unwrap(),
  [dispatch]
);

  const resetActionError = useCallback(() => dispatch(clearActionError()), [dispatch]);

  return {
    users,
    pagination,
    managers,
    loading,
    error,
    updatingId,
    actionError,
    loadUsers,
    loadManagers,
    changeRole,
    setManager,
    updateSalary,
    resetActionError,
    updateQuota
  };
};