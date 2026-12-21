import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useUsers } from "../hooks/useUsers";
import { useListQuery } from "../../shared/hooks/useListQuery";
import PageHeader from "../../shared/components/PageHeader";
import Table from "../../shared/components/Table";
import Select from "../../shared/components/Select";
import Badge from "../../shared/components/Badge";
import SearchBox from "../../shared/components/SearchBox";
import Pagination from "../../shared/components/Pagination";
import ErrorMessage from "../../shared/components/ErrorMessage";
import SalaryModal from "../components/SalaryModal";
import { formatCurrency } from "../../shared/utils/format";
import QuotaModal from "../components/QuotaModal";

const roles = ["employee", "manager", "admin"];
const PAGE_SIZE = 10;

const UsersPage = () => {
  const { user: me } = useAuth();
  const {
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
  } = useUsers();

  const { query, searchText, setSearchText, setPage, setFilter } = useListQuery(
    { role: "" },
    pagination
  );

  const [notice, setNotice] = useState("");
  const [salaryTarget, setSalaryTarget] = useState(null);
  const [quotaTarget, setQuotaTarget] = useState(null);

  useEffect(() => {
    resetActionError();
    loadManagers();
  }, [resetActionError, loadManagers]);

  // one request whenever the page, search or filter changes
  useEffect(() => {
    loadUsers({ ...query, limit: PAGE_SIZE });
  }, [loadUsers, query]);

  // clear the old message, then reload, so the click visibly does something
  const retry = () => {
    resetActionError();
    loadUsers({ ...query, limit: PAGE_SIZE });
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

  const onQuotaSave = async (id, amount) => {
    setNotice(await updateQuota(id, amount));
  };

  const filtering = Boolean(query.search || query.role);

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
    {
      key: "leaveQuota",
      header: "Leave days / year",
      render: (row) => {
        if (row.role === "admin") {
          return <span className="text-ink-muted">—</span>;
        }
        return (
          <div className="flex items-center gap-2">
            <span>{row.leaveQuota ?? 12}</span>
            <button
              type="button"
              onClick={() => setQuotaTarget(row)}
              disabled={updatingId === row._id}
              aria-label={`Edit leave quota of ${row.name}`}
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBox
          className="sm:max-w-sm sm:flex-1"
          value={searchText}
          onChange={setSearchText}
          placeholder="Search by name or email"
          label="Search users"
        />
        <div className="sm:w-44">
          <Select
            aria-label="Filter by role"
            value={query.role}
            onChange={(e) => setFilter("role", e.target.value)}
          >
            <option value="">All roles</option>
            <option value="employee">Employees</option>
            <option value="manager">Managers</option>
            <option value="admin">Admins</option>
          </Select>
        </div>
      </div>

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

      {error && <ErrorMessage message={error} onRetry={retry} />}
      {actionError && <ErrorMessage message={actionError} onRetry={retry} />}

      <Table
        columns={columns}
        rows={users}
        loading={loading && users.length === 0}
        emptyMessage={filtering ? "No users match your search" : "No users yet"}
      />

      <Pagination pagination={pagination} onPageChange={setPage} loading={loading} />

      <SalaryModal
        target={salaryTarget}
        onSave={onSalarySave}
        onClose={() => setSalaryTarget(null)}
      />
      <QuotaModal
        target={quotaTarget}
        onSave={onQuotaSave}
        onClose={() => setQuotaTarget(null)}
      />
    </div>
  );
};

export default UsersPage;