import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyLeaves,
  submitLeave,
  clearSubmitError,
  fetchPendingLeaves,
  decideLeave,
  clearDecideError,
  fetchLeaveBalance,
} from "../state/leave.slice";

export const useLeaves = () => {
  const dispatch = useDispatch();
  const {
    myLeaves,
    myPagination,
    loading,
    error,
    submitting,
    submitError,
    pendingLeaves,
    pendingPagination,
    pendingLoading,
    pendingError,
    decidingId,
    decideError,
    balance,
    balanceLoading,
    balanceError,
  } = useSelector((state) => state.leaves);

  const loadMyLeaves = useCallback(
    (params) => dispatch(fetchMyLeaves(params)),
    [dispatch],
  );

  const requestLeave = useCallback(
    (leaveData) => dispatch(submitLeave(leaveData)).unwrap(),
    [dispatch],
  );

  const loadPendingLeaves = useCallback(
    (params) => dispatch(fetchPendingLeaves(params)),
    [dispatch],
  );

  const decide = useCallback(
    (id, status) => dispatch(decideLeave({ id, status })),
    [dispatch],
  );

  const loadBalance = useCallback(
    (year) => dispatch(fetchLeaveBalance(year)),
    [dispatch],
  );

  const resetSubmitError = useCallback(
    () => dispatch(clearSubmitError()),
    [dispatch],
  );
  const resetDecideError = useCallback(
    () => dispatch(clearDecideError()),
    [dispatch],
  );

  return {
    myLeaves,
    myPagination,
    loading,
    error,
    submitting,
    submitError,
    pendingLeaves,
    pendingPagination,
    pendingLoading,
    pendingError,
    decidingId,
    decideError,
    loadMyLeaves,
    requestLeave,
    loadPendingLeaves,
    decide,
    resetSubmitError,
    resetDecideError,
    balance,
    balanceLoading,
    balanceError,
    loadBalance,
  };
};
