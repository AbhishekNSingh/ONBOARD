import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useUsers } from "../hooks/useUsers";
import PageHeader from "../../shared/components/PageHeader";
import Table from "../../shared/components/Table";
import Select from "../../shared/components/Select";
import Badge from "../../shared/components/Badge";
import ErrorMessage from "../../shared/components/ErrorMessage";
import SalaryModal from "../components/SalaryModal";
import { formatCurrency } from "../../shared/utils/format";

const roles = ["employee", "manager", "admin"];

const UsersPage = () => {
  const { user: me } = useAuth();
  const {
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
  } = useUsers();

  const [notice, setNotice] = useState("");
  const [salaryTarget, setSalaryTarget] = useState(null);

  useEffect(() => {
    resetActionError();
    loadUsers();
  }, [loadUsers, resetActionError]);

  const managers = users.filter((u) => u.role === "manager");

  // clear the old message, then reload, so the click visibly does something
  const retry = () => {
    resetActionError();
    loadUsers();
  };

  // runs an action, shows the server's sentence on success, and leaves errors to the red box
  const run = async (action) => {
    setNotice("");
    try {
      setNotice(await action());
    } catch {
      // the message is already in the store and shown in the red box
    }
  };

  const onRoleChange = (target, newRole) => {
    if (newRole === target.role) return;

    let warning = null;
    if (target.role === "manager") {
      warning = `${target.name} will no longer be a manager. Everyone on their team will be left without a manager. Continue?`;
    } else if (newRole === "admin") {
      warning = `Make ${target.name} an admin? Admins can manage every user.`;
    }
    if (warning && !window.confirm(warning)) return;

    run(() => changeRole(target._id, newRole));
  };

  const onManagerChange = (target, managerId) => {
    if (!managerId || managerId === target.manager?._id) return;

    // moving someone who already has a manager deserves a confirmation
    if (target.manager) {
      const newName = managers.find((m) => m._id === managerId)?.name;
      const ok = window.confirm(
        `Move ${target.name} from ${target.manager.name} to ${newName}? Their pending leave requests will go to the new manager.`
      );
      if (!ok) return;
    }

    run(() => setManager(target._id, managerId));
  };

  const onSalarySave = async (id, amount) => {
    setNotice(await updateSalary(id, amount));
  };

  const columns = [
    {
      key: "user",
      header: "User",
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.name}</p>
          <p className="text-xs text-ink-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) => {
        // the server refuses this too, so don't offer it
        if (row._id === me?.id) {
          return <Badge tone="info">Admin (you)</Badge>;
        }
        return (
          <div className="w-36">
            <Select
              aria-label={`Role of ${row.name}`}
              value={row.role}
              disabled={updatingId === row._id}
              onChange={(e) => onRoleChange(row, e.target.value)}
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </Select>
          </div>
        );
      },
    },
    {
      key: "manager",
      header: "Manager",
      render: (row) => {
        if (row.role !== "employee") {
          return <span className="text-ink-muted">—</span>;
        }
        return (
          <div className="w-40">
            <Select
              aria-label={`Manager of ${row.name}`}
              value={row.manager?._id ?? ""}
              disabled={updatingId === row._id || managers.length === 0}
              onChange={(e) => onManagerChange(row, e.target.value)}
            >
              <option value="" disabled>
                {managers.length === 0 ? "No managers yet" : "Select manager"}
              </option>
              {managers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </div>
        );
      },
    },
    {
      key: "baseSalary",
      header: "Salary",
      render: (row) => {
        if (row.role === "admin") {
          return <span className="text-ink-muted">—</span>;
        }
        return (
          <div className="flex items-center gap-2">
            {row.baseSalary > 0 ? (
              <span>{formatCurrency(row.baseSalary)}</span>
            ) : (
              <span className="text-ink-muted">Not set</span>
            )}
            <button
              type="button"
              onClick={() => setSalaryTarget(row)}
              disabled={updatingId === row._id}
              aria-label={`Edit salary of ${row.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Pencil size={14} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Users" subtitle="Manage roles, teams and salaries" />

      {notice && (
        <p className="rounded-lg bg-ok-bg px-4 py-3 text-sm text-ok" role="status">
          {notice}
        </p>
      )}

      {loading && users.length > 0 && (
        <p className="text-sm text-ink-muted" role="status">
          Refreshing…
        </p>
      )}

      {error && <ErrorMessage message={error} onRetry={loadUsers} />}
      {actionError && <ErrorMessage message={actionError} onRetry={retry} />}

      <Table
        columns={columns}
        rows={users}
        loading={loading && users.length === 0}
        emptyMessage="No users yet"
      />

      <SalaryModal
        target={salaryTarget}
        onSave={onSalarySave}
        onClose={() => setSalaryTarget(null)}
      />
    </div>
  );
};

export default UsersPage;