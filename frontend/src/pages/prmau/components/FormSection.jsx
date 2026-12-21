export const FormSection = ({ sectionName, id, sectionRef, children }) => {
  return (
    <section
      ref={sectionRef}
      id={id}
      className={`siroh-view ${sectionName ?? ""}`}
    >
      {children}
    </section>
  );
};
