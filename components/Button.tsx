import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'text';
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className = '', ...props }) => {
  const baseStyle = "font-sans text-xs tracking-widest uppercase transition-all duration-300 ease-out focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed";
  
  const variants = {
    // Primary: Deep forest, clean
    primary: "bg-forest text-white border border-transparent px-8 py-4 rounded-sm hover:opacity-90 shadow-sm hover:shadow-md",
    
    // Secondary: Outlined, clean
    secondary: "bg-transparent border border-sand text-ink px-8 py-4 rounded-sm hover:border-forest hover:text-forest",
    
    // Ghost: Minimal hover effect
    ghost: "text-ink/60 hover:text-ink hover:bg-mist px-4 py-2 rounded-sm",
    
    // Text: Underlined link style
    text: "text-forest border-b border-forest/30 hover:border-forest pb-0.5"
  };

  const finalClassName = `${baseStyle} ${variants[variant]} ${className}`;

  return (
    <button 
      className={finalClassName}
      {...props}
    />
  );
};