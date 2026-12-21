import api from "../../shared/services/axiosInstance";
import { cleanParams } from "../../shared/utils/params";

export const getMyLeaves = async (params) =>
  (await api.get("/leaves/my", { params: cleanParams(params) })).data;

export const createLeave = async (leaveData) =>
  (await api.post("/leaves", leaveData)).data;

export const getPendingLeaves = async (params) =>
  (await api.get("/leaves/pending", { params: cleanParams(params) })).data;

export const decideLeaveRequest = async (id, status) =>
  (await api.patch(`/leaves/${id}/decision`, { status })).data;



export const getLeaveBalance = async (year) =>
  (await api.get("/leaves/balance", { params: cleanParams({ year }) })).data;