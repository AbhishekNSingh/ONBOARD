import { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { useLeaves } from "../hooks/useLeaves";
import { useListQuery } from "../../shared/hooks/useListQuery";
import LeaveForm from "../components/LeaveForm";
import PageHeader from "../../shared/components/PageHeader";
import Table from "../../shared/components/Table";
import Select from "../../shared/components/Select";
import Pagination from "../../shared/components/Pagination";
import Badge, { statusTone } from "../../shared/components/Badge";
import Button from "../../shared/components/Button";
import ErrorMessage from "../../shared/components/ErrorMessage";
import { formatDate, daysBetween } from "../../shared/utils/format";
import BalanceCard from "../components/BalanceCard";

const PAGE_SIZE = 10;

const columns = [
  {
    key: "dates",
    header: "Dates",
    render: (leave) => (
      <span className="whitespace-nowrap">
        {formatDate(leave.fromDate)}
        {leave.toDate !== leave.fromDate && ` – ${formatDate(leave.toDate)}`}
      </span>
    ),
  },
  {
    key: "days",
    header: "Days",
    render: (leave) => daysBetween(leave.fromDate, leave.toDate),
  },
  { key: "reason", header: "Reason", className: "min-w-[180px]" },
  {
    key: "status",
    header: "Status",
    render: (leave) => (
      <Badge tone={statusTone(leave.status)} className="capitalize">
        {leave.status}
      </Badge>
    ),
  },
  {
    key: "decidedBy",
    header: "Decided by",
    render: (leave) => leave.decidedBy?.name ?? "—",
  },
];

const LeavesPage = () => {
  const { myLeaves, myPagination, loading, error, loadMyLeaves,
    balance, balanceError, loadBalance, } = useLeaves();
  const { query, setPage, setFilter } = useListQuery({ status: "" }, myPagination);

  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadMyLeaves({ ...query, limit: PAGE_SIZE });
  }, [loadMyLeaves, query]);

  useEffect(() => {
  loadBalance();
}, [loadBalance]);

  const handleSuccess = () => {
    setShowForm(false);
    setNotice("Leave request sent. You'll see the decision here.");
    // show all statuses from page 1, so the new request appears at the top
    setFilter("status", "");
    loadBalance(); 
  };

  const openForm = () => {
    setNotice("");
    setShowForm(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Leaves"
        subtitle="Your leave requests and their status"
        action={
          !showForm && (
            <Button onClick={openForm} className="flex items-center justify-center gap-2">
              <CalendarPlus size={16} aria-hidden="true" />
              Request leave
            </Button>
          )
        }
      />

      {notice && (
        <p className="rounded-lg bg-ok-bg px-4 py-3 text-sm text-ok" role="status">
          {notice}
        </p>
      )}

      <BalanceCard balance={balance} error={balanceError} onRetry={loadBalance} />

      {showForm && <LeaveForm onSuccess={handleSuccess} onCancel={() => setShowForm(false)} />}

      <div className="sm:w-48">
        <Select
          aria-label="Filter by status"
          value={query.status}
          onChange={(e) => setFilter("status", e.target.value)}
        >
          <option value="">All Leaves</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => loadMyLeaves({ ...query, limit: PAGE_SIZE })}
        />
      )}

      <Table
        columns={columns}
        rows={myLeaves}
        loading={loading && myLeaves.length === 0}
        emptyMessage={query.status ? "No leaves with this status" : "No leave requests yet"}
      />

      <Pagination pagination={myPagination} onPageChange={setPage} loading={loading} />
    </div>
  );
};

export default LeavesPage;