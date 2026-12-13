import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  changeUserRole,
  assignManager,
  saveSalary,
  clearActionError,
} from "../state/user.slice";

export const useUsers = () => {
  const dispatch = useDispatch();
  const { users, loading, error, updatingId, actionError } = useSelector(
    (state) => state.users
  );

  const loadUsers = useCallback(() => dispatch(fetchUsers()), [dispatch]);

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

  const resetActionError = useCallback(
    () => dispatch(clearActionError()),
    [dispatch]
  );

  return {
    users,
    loading,
    error,
    updatingId,
    actionError,
    loadUsers,
    changeRole,
    setManager,
    updateSalary,
    resetActionError,
  };
};