export const FormActions = ({ disabled = false, submitDisabled = disabled }) => {
  return (
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
      <input
        className="cursor-pointer rounded-lg border border-line bg-slate-100 px-8 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
        type="reset"
        disabled={disabled}
      />
      <input
        className="cursor-pointer rounded-lg bg-success px-8 py-2.5 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        type="submit"
        disabled={submitDisabled}
      />
    </footer>
  );
};
