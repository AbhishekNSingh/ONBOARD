import api from "../../shared/services/axiosInstance";
import { cleanParams } from "../../shared/utils/params";

export const getAuditLogs = async (params) =>
  (await api.get("/audit-logs", { params: cleanParams(params) })).data;