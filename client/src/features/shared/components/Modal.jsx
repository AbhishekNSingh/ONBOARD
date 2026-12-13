import { useEffect, useRef } from "react";

const Modal = ({ open, onClose, title, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        // a click on the dark area (the dialog itself, not its content) closes it
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-full max-w-md rounded-xl border border-line bg-card p-0 text-ink backdrop:bg-black/40"
    >
      {open && (
        <div className="p-6">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <div className="mt-4">{children}</div>
        </div>
      )}
    </dialog>
  );
};

export default Modal;