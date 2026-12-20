"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import {
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  useId,
} from "react";
import FormControl from "@/shared-ui/components/Form/FormControl";
import FormHelperText from "@/shared-ui/components/Form/FormHelperText";
import FormLabel from "@/shared-ui/components/Form/FormLabel";

type Variant = "outlined" | "filled" | "custom";
type Size = "lg" | "md" | "sm";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

interface Props extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  ref?: Ref<HTMLSelectElement>;
  label?: ReactNode;
  helperText?: string;
  variant?: Variant;
  size?: Size;
  options?: readonly SelectOption[];
  placeholder?: string;
  error?: boolean | string;
  success?: boolean;
  className?: string;
  wrapperClassName?: string;
}

const sizeMap: Record<Size, string> = {
  lg: "h-12 px-4 text-base",
  md: "h-11 px-3 text-sm",
  sm: "h-9 px-2 text-xs",
};

const variantMap: Record<Variant, string> = {
  outlined: "border bg-white",
  filled: "border border-transparent bg-gray-100",
  custom: "rounded-xl border bg-white",
};

function SelectField({
  ref,
  label,
  helperText,
  variant = "outlined",
  size = "md",
  error,
  success,
  className,
  wrapperClassName,
  children,
  options,
  placeholder,
  disabled,
  name,
  id,
  ...props
}: Props) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const externalErrorMessage = typeof error === "string" ? error : null;
  const finalError =
    typeof error === "boolean" ? error : Boolean(externalErrorMessage);

  return (
    <FormControl
      error={finalError}
      success={success}
      disabled={disabled}
      className={wrapperClassName}
    >
      {label && <FormLabel htmlFor={selectId}>{label}</FormLabel>}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          suppressHydrationWarning
          name={name}
          data-field={name}
          disabled={disabled}
          className={clsx(
            "w-full appearance-none rounded-lg pr-9 text-gray-800 outline-none transition-all",
            sizeMap[size],
            variantMap[variant],
            finalError && "border-red-500 focus:ring-2 focus:ring-red-200",
            success &&
              !finalError &&
              "border-green-500 focus:ring-2 focus:ring-green-200",
            !finalError &&
              !success &&
              "border-gray-300 focus:border-ltmnu-800 focus:ring-2 focus:ring-ltmnu-100",
            disabled && "cursor-not-allowed bg-gray-100 text-gray-400",
            className,
          )}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </div>

      <div className="mt-1 space-y-1">
        {externalErrorMessage ? (
          <FormHelperText error>{externalErrorMessage}</FormHelperText>
        ) : helperText ? (
          <FormHelperText success={success}>{helperText}</FormHelperText>
        ) : null}
      </div>
    </FormControl>
  );
}

export default SelectField;
