export const FormBody = ({ children, bodyRef }) => {
  return (
    <div ref={bodyRef} className="siroh-form relative min-h-0 flex-1">
      {children}
    </div>
  );
};
