export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    rightElement?: React.ReactNode;
    error?: string;
    options?: { label: string; value: string }[];
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'outline';
    icon?: React.ReactNode;
}