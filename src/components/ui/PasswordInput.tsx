import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { TextInput, type TextInputProps } from './TextInput';

type PasswordInputProps = Omit<
  TextInputProps,
  'type' | 'icon' | 'endAdornment'
>;

export function PasswordInput({ id, ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextInput
      {...props}
      id={id}
      type={isVisible ? 'text' : 'password'}
      icon={LockKeyhole}
      endAdornment={
        <button
          type="button"
          onClick={() => setIsVisible((currentValue) => !currentValue)}
          className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-brand-600"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
        >
          {isVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}