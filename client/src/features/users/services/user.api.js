
import api from "../../shared/services/axiosInstance";

export const getUsers = async () => (await api.get("/users")).data;

export const updateUserRole = async (id, role) =>
  (await api.patch(`/users/${id}/role`, { role })).data;

export const assignUserManager = async (id, managerId) =>
  (await api.patch(`/users/${id}/manager`, { managerId })).data;

export const setUserSalary = async (id, baseSalary) =>
  (await api.patch(`/users/${id}/salary`, { baseSalary })).data;