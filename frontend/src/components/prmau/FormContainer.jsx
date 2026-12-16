export const FormContainer = ({ children }) => {
  return (
    <div className="form-background w-full">
      <div className="form-wrapper w-full rounded-xl border border-line bg-surface p-6 shadow-xs">
        {children}
      </div>
    </div>
  );
};
