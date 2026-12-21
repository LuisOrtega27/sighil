export const FormContainer = ({ children }) => {
  return (
    <div className="form-background h-full min-h-0 w-full">
      <div className="form-wrapper flex h-full min-h-0 w-full flex-col rounded-xl border border-line bg-surface p-6 shadow-xs">
        {children}
      </div>
    </div>
  );
};
