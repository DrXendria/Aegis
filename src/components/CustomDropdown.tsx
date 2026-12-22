export interface DropdownOption {
  value: string;
  label: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  width?: string;
  label?: string;
}

// Native keyboard navigation, locale-aware search and platform touch picker.
export function CustomDropdown({ options, value, onChange, width = '150px', label }: CustomDropdownProps) {
  return (
    <select style={{width}} value={value} aria-label={label ?? options.find(o => o.value === value)?.label}
      onChange={event => onChange(event.target.value)}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}
