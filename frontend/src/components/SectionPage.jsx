/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   SectionPage.jsx
   Envoltorio de las paginas de seccion de SIROH y PRMAU.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

export const SectionPage = ({ id, children }) => (
  <div id={id} className="page-active h-full min-h-0">
    {children}
  </div>
);

export default SectionPage;
