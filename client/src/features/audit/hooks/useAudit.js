import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAuditLogs } from "../state/audit.slice";

export const useAudit = () => {
  const dispatch = useDispatch();
  const { logs, pagination, loading, error } = useSelector((state) => state.audit);

  const loadLogs = useCallback((params) => dispatch(fetchAuditLogs(params)), [dispatch]);

  return { logs, pagination, loading, error, loadLogs };
};