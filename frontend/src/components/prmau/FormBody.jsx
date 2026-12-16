export const FormBody = ({ children, bodyRef }) => {
  return (
    <div ref={bodyRef} className="siroh-form relative">
      {children}
    </div>
  );
};
