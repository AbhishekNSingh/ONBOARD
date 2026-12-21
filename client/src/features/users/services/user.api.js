import api from "../../shared/services/axiosInstance";
import { cleanParams } from "../../shared/utils/params";

export const getUsers = async (params) =>
  (await api.get("/users", { params: cleanParams(params) })).data;

export const getManagerList = async () => (await api.get("/users/managers")).data;

export const updateUserRole = async (id, role) =>
  (await api.patch(`/users/${id}/role`, { role })).data;

export const assignUserManager = async (id, managerId) =>
  (await api.patch(`/users/${id}/manager`, { managerId })).data;

export const setUserSalary = async (id, baseSalary) =>
  (await api.patch(`/users/${id}/salary`, { baseSalary })).data;


export const setUserLeaveQuota = async (id, leaveQuota) =>
  (await api.patch(`/users/${id}/leave-quota`, { leaveQuota })).data;