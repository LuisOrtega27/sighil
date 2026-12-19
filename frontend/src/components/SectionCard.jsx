/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   SectionCard.jsx
   Panel visual comun de las secciones de SIROH: tarjeta con borde superior
   azul, titulo principal y subtitulo.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

const SectionCard = ({ title, subtitle, children }) => (
  <div className="mb-6 rounded-lg border-t-4 border-secondary bg-white p-[30px] shadow-[0_4px_6px_rgba(0,0,0,0.05)]">
    <h2 className="mb-1 text-xl font-bold uppercase text-primary">{title}</h2>
    <div className="mb-6 text-[12.5px] font-semibold uppercase tracking-[0.5px] text-[#64748b]">
      {subtitle}
    </div>
    {children}
  </div>
);

export default SectionCard;
