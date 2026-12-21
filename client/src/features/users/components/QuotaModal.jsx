import { useState } from "react";
import Modal from "../../shared/components/Modal";
import Input from "../../shared/components/Input";
import Button from "../../shared/components/Button";

const QuotaForm = ({ target, onSave, onClose }) => {
  const [value, setValue] = useState(String(target.leaveQuota ?? 12));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(value);

    if (value.trim() === "" || !Number.isInteger(amount) || amount < 0 || amount > 365) {
      setError("Enter a whole number from 0 to 365");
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
        Leave days a year for {target.name}. Lowering it below the days already used stops any new
        requests, but doesn't change leave that was already approved.
      </p>

      <Input
        id="quota-amount"
        label="Leave days per year"
        type="number"
        min="0"
        max="365"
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

const QuotaModal = ({ target, onSave, onClose }) => (
  <Modal open={Boolean(target)} onClose={onClose} title="Set leave quota">
    {target && <QuotaForm key={target._id} target={target} onSave={onSave} onClose={onClose} />}
  </Modal>
);

export default QuotaModal;