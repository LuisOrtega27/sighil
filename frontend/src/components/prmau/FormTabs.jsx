const TAB_BASE =
  "cursor-pointer whitespace-nowrap rounded-t-[5px] px-3.5 py-2.5 text-[11px] font-bold uppercase transition-colors";
const TAB_ACTIVE = `${TAB_BASE} border-b-2 border-white bg-white text-primary`;
const TAB_INACTIVE = `${TAB_BASE} border-none bg-[#cbd5e1] text-[#475569] hover:bg-slate-300`;

export const FormTabs = ({ tabList, activeTab, onTabChange }) => {
  return (
    <nav
      aria-label="Secciones del formulario"
      className="mb-5 flex gap-1 overflow-x-auto rounded-t-md border-b-2 border-line bg-[#e2e8f0] px-1 pt-1"
    >
      {tabList.map((item) => {
        const key = item.key ?? item.path?.replace(/^#/, "") ?? item.name;
        const isActive = activeTab === key;

        return (
          <button
            key={key}
            type="button"
            onClick={() => onTabChange?.(key)}
            aria-pressed={isActive}
            className={isActive ? TAB_ACTIVE : TAB_INACTIVE}
          >
            {item.name}
          </button>
        );
      })}
    </nav>
  );
};
