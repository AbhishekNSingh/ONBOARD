import { useEffect } from "react";
import { useAudit } from "../hooks/useAudit";
import { useListQuery } from "../../shared/hooks/useListQuery";
import ChangeDetails from "../components/ChangeDetails";
import { auditLabels } from "../utils/auditLabels";
import PageHeader from "../../shared/components/PageHeader";
import Table from "../../shared/components/Table";
import Badge from "../../shared/components/Badge";
import Input from "../../shared/components/Input";
import Select from "../../shared/components/Select";
import Button from "../../shared/components/Button";
import SearchBox from "../../shared/components/SearchBox";
import Pagination from "../../shared/components/Pagination";
import ErrorMessage from "../../shared/components/ErrorMessage";
import { formatDateTime, todayString } from "../../shared/utils/format";

const PAGE_SIZE = 15;

const columns = [
  {
    key: "createdAt",
    header: "When",
    render: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span>,
  },
  {
    key: "actor",
    header: "Who",
    render: (row) => (
      <div>
        <p className="font-medium text-ink">{row.actorName}</p>
        <p className="text-xs capitalize text-ink-muted">{row.actorRole}</p>
      </div>
    ),
  },
  {
    key: "action",
    header: "Action",
    render: (row) => {
      const info = auditLabels[row.action] ?? { label: row.action, tone: "neutral" };
      return (
        <Badge tone={info.tone} className="whitespace-nowrap">
          {info.label}
        </Badge>
      );
    },
  },
  { key: "summary", header: "What happened", className: "min-w-[240px]" },
  {
    key: "changes",
    header: "Details",
    className: "min-w-[180px]",
    render: (row) => <ChangeDetails before={row.before} after={row.after} />,
  },
];

const AuditLogPage = () => {
  const { logs, pagination, loading, error, loadLogs } = useAudit();
  const { query, searchText, setSearchText, setPage, setFilter } = useListQuery(
    { action: "", from: "", to: "" },
    pagination
  );

  const badRange = Boolean(query.from && query.to && query.from > query.to);

  useEffect(() => {
    if (badRange) return; // an impossible date range isn't worth a request
    loadLogs({ ...query, limit: PAGE_SIZE });
  }, [loadLogs, query, badRange]);

  const filtering = Boolean(query.search || query.action || query.from || query.to);

  const clearFilters = () => {
    setSearchText("");
    setFilter("action", "");
    setFilter("from", "");
    setFilter("to", "");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Audit log"
        subtitle="A permanent record of sensitive changes. Entries can't be edited or deleted."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <span className="text-sm font-medium text-ink">Search</span>
          <SearchBox
            value={searchText}
            onChange={setSearchText}
            placeholder="Search by name or description"
            label="Search the audit log"
          />
        </div>

        <Select
          id="audit-action"
          label="Action"
          value={query.action}
          onChange={(e) => setFilter("action", e.target.value)}
        >
          <option value="">All actions</option>
          {Object.entries(auditLabels).map(([value, info]) => (
            <option key={value} value={value}>
              {info.label}
            </option>
          ))}
        </Select>

        <Input
          id="audit-from"
          label="From"
          type="date"
          value={query.from}
          max={todayString()}
          onChange={(e) => setFilter("from", e.target.value)}
        />
        <Input
          id="audit-to"
          label="To"
          type="date"
          value={query.to}
          max={todayString()}
          onChange={(e) => setFilter("to", e.target.value)}
        />
      </div>

      {filtering && (
        <div className="sm:w-40">
          <Button variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      )}

      {badRange && (
        <p className="rounded-lg bg-warn-bg px-4 py-3 text-sm text-warn">
          The start date can't be after the end date.
        </p>
      )}

      {loading && logs.length > 0 && (
        <p className="text-sm text-ink-muted" role="status">
          Refreshing…
        </p>
      )}

      {error && (
        <ErrorMessage message={error} onRetry={() => loadLogs({ ...query, limit: PAGE_SIZE })} />
      )}

      <Table
        columns={columns}
        rows={logs}
        loading={loading && logs.length === 0}
        emptyMessage={
          filtering ? "No entries match your filters" : "Nothing has been recorded yet"
        }
      />

      <Pagination pagination={pagination} onPageChange={setPage} loading={loading} />
    </div>
  );
};

export default AuditLogPage;