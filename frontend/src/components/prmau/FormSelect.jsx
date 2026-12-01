export const FormSelect = ({
    inputName,
    label,
    optionList = [],
    value = "",
    onChange,
    disabled = false,
    required = false,
    ...rest
}) => {

    const items = Array.isArray(optionList) ? optionList : []

    return (
    <div className="flex flex-col">
        
        <label className="
            text-xs 
            font-medium 
            mb-1 
            text-vul-label 
            uppercase            
            " htmlFor={inputName}> {label} </label> 
    
        <select className="
            py-2 px-3 
            border-2 rounded-xs border-siroh-border-muted 
            text-xs
            bg-white
            disabled:cursor-not-allowed disabled:opacity-50
        " name={inputName} id={inputName} value={value} onChange={onChange} disabled={disabled} required={required} {...rest}>

            <option value="">--{label}--</option>

            {items.map(item => (
                <option key={item.id} value={item.id}>{item.nombre}</option>
            ))}
            
        </select>

    </div>
  )
}
