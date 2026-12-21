import Card from "../../shared/components/Card";
import Skeleton from "../../shared/components/Skeleton";
import ErrorMessage from "../../shared/components/ErrorMessage";

const BalanceCard = ({ balance, error, onRetry }) => {
  if (error && !balance) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (!balance) {
    return (
      <Card>
        <Skeleton className="h-20 w-full" />
      </Card>
    );
  }

  const { year, quota, approved, pending, available } = balance;
  const percent = (days) => (quota > 0 ? Math.min(100, (days / quota) * 100) : 0);

  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-ink-muted">Leave balance for {year}</p>
          <p className="mt-1 text-3xl font-semibold text-ink">
            {available} <span className="text-base font-normal text-ink-muted">days available</span>
          </p>
        </div>
        <p className="text-sm text-ink-muted">Yearly quota: {quota} days</p>
      </div>

      <div
        className="mt-4 flex h-2 overflow-hidden rounded-full bg-soft"
        role="img"
        aria-label={`${approved} approved and ${pending} pending out of ${quota} days`}
      >
        <div className="bg-primary" style={{ width: `${percent(approved)}%` }} />
        <div className="bg-warn" style={{ width: `${percent(pending)}%` }} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
          {approved} approved
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-warn" aria-hidden="true" />
          {pending} pending
        </span>
      </div>
    </Card>
  );
};

export default BalanceCard;