import { useState } from "react";
import Modal from "../../shared/components/Modal";
import Input from "../../shared/components/Input";
import Button from "../../shared/components/Button";

const SalaryForm = ({ target, onSave, onClose }) => {
  const [value, setValue] = useState(target.baseSalary > 0 ? String(target.baseSalary) : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(value);

    if (value.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter an amount above 0");
      return;
    }

    setSaving(true);
    try {
      await onSave(target._id, amount);
      onClose();
    } catch (message) {
      setError(message); // the thunk rejected with the server's sentence
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <p className="text-sm text-ink-muted">
        Monthly salary for {target.name}. Months that already have a salary record keep their old amount.
      </p>

      <Input
        id="salary-amount"
        label="Monthly salary (₹)"
        type="number"
        min="1"
        step="1"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError("");
        }}
        error={error}
        autoFocus
        required
      />

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          Save
        </Button>
      </div>
    </form>
  );
};

const SalaryModal = ({ target, onSave, onClose }) => (
  <Modal open={Boolean(target)} onClose={onClose} title="Set salary">
    {target && <SalaryForm key={target._id} target={target} onSave={onSave} onClose={onClose} />}
  </Modal>
);

export default SalaryModal;