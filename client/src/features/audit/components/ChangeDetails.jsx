import { formatCurrency } from "../../shared/utils/format";

const labels = {
  role: "Role",
  manager: "Manager",
  baseSalary: "Salary",
  leaveQuota: "Leave quota",
  status: "Status",
  fromDate: "From",
  toDate: "To",
  days: "Days",
  amount: "Amount",
  month: "Month",
  reason: "Reason",
  razorpayPaymentId: "Razorpay ID",
};

const moneyKeys = new Set(["baseSalary", "amount"]);

const show = (key, value) => {
  if (value === null || value === undefined || value === "") return "none";
  return moneyKeys.has(key) ? formatCurrency(value) : String(value);
};

// "Role: employee → manager" when there is a before and an after, or "Amount: ₹5,000" when there is only an after
const ChangeDetails = ({ before, after }) => {
  const keys = Object.keys(after ?? {});
  if (keys.length === 0) return <span className="text-ink-muted">—</span>;

  return (
    <ul className="flex flex-col gap-0.5 text-xs">
      {keys.map((key) => {
        const hasBefore = before && key in before;
        return (
          <li key={key} className="text-ink-muted">
            <span className="text-ink">{labels[key] ?? key}:</span>{" "}
            {hasBefore ? (
              <>
                {show(key, before[key])} <span aria-label="changed to">→</span> {show(key, after[key])}
              </>
            ) : (
              show(key, after[key])
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default ChangeDetails;