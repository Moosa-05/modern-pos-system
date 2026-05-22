import React from 'react';

export default function GlassInput({
  icon: Icon,
  placeholder,
  value,
  onChange,
  type = 'text',
  required = false,
  className = '',
  min,
  max,
  step,
  name,
  disabled = false,
  ...props
}) {
  return (
    <div className={`relative group ${className}`}>
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 flex items-center justify-center pointer-events-none transition-colors duration-200">
          <Icon size={18} className="group-focus-within:text-accent transition-colors duration-200" />
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
        step={step}
        name={name}
        disabled={disabled}
        className={`w-full premium-input py-3.5 ${
          Icon ? 'pl-12' : 'px-4.5'
        } pr-4.5 text-sm text-slate-100 placeholder-slate-500 disabled:opacity-40 disabled:cursor-not-allowed`}
        {...props}
      />
    </div>
  );
}
