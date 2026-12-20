"use client";

import clsx from "clsx";
import {
  type ChangeEventHandler,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
  useId,
  useState,
} from "react";

import FormControl from "@/shared-ui/components/Form/FormControl";
import FormHelperText from "@/shared-ui/components/Form/FormHelperText";
import FormLabel from "@/shared-ui/components/Form/FormLabel";

type Variant = "outlined" | "filled" | "custom";
type Size = "lg" | "md" | "sm";

interface Props
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  ref?: Ref<HTMLTextAreaElement>;
  label?: ReactNode;
  helperText?: string;
  variant?: Variant;
  size?: Size;
  error?: boolean | string;
  success?: boolean;
  maxLengthValue?: number;
  minLengthValue?: number;
  showCounter?: boolean;
}

const sizeMap: Record<Size, string> = {
  lg: "min-h-[120px] text-base px-4 py-3",
  md: "min-h-[100px] text-sm px-3 py-2.5",
  sm: "min-h-[80px] text-xs px-2 py-2",
};

const variantMap: Record<Variant, string> = {
  outlined: "border bg-white",
  filled: "bg-gray-100 border border-transparent",
  custom: "border rounded-xl bg-white",
};

function TextAreaField({
  ref,
  label,
  helperText,
  variant = "outlined",
  size = "md",
  error,
  success,
  disabled,
  className,
  maxLengthValue,
  minLengthValue,
  showCounter,
  onChange,
  value,
  id,
  ...props
}: Props) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const [internalError, setInternalError] = useState<string | null>(null);

  const handleChange: ChangeEventHandler<HTMLTextAreaElement> = (e) => {
    const newValue = e.target.value;

    if (maxLengthValue && newValue.length > maxLengthValue) {
      return;
    }

    if (minLengthValue && newValue.length < minLengthValue) {
      setInternalError(`Minimal ${minLengthValue} karakter`);
    } else {
      setInternalError(null);
    }

    onChange?.(e);
  };

  const externalErrorMessage = typeof error === "string" ? error : null;
  const externalErrorBoolean =
    typeof error === "boolean" ? error : !!externalErrorMessage;
  const finalError = externalErrorBoolean || !!internalError;
  const finalMessage = internalError ?? externalErrorMessage ?? null;

  return (
    <FormControl error={finalError} success={success} disabled={disabled}>
      {label && <FormLabel htmlFor={textareaId}>{label}</FormLabel>}

      <textarea
        ref={ref}
        id={textareaId}
        disabled={disabled}
        value={value}
        onChange={handleChange}
        maxLength={maxLengthValue}
        suppressHydrationWarning
        className={clsx(
          "w-full rounded-lg outline-none transition-all resize-y",
          "text-gray-800 placeholder:text-gray-600",
          sizeMap[size],
          variantMap[variant],
          finalError && "border-red-500 focus:ring-2 focus:ring-red-200",
          success &&
            !finalError &&
            "border-green-500 focus:ring-2 focus:ring-green-200",
          !finalError &&
            !success &&
            "border-gray-300 focus:border-ltmnu-800 focus:ring-2 focus:ring-ltmnu-100",
          disabled && "bg-gray-100 text-gray-400 cursor-not-allowed",
          className,
        )}
        {...props}
      />

      <div className="mt-1 space-y-1">
        {finalMessage && <FormHelperText error>{finalMessage}</FormHelperText>}

        {!finalMessage && helperText && (
          <FormHelperText success={success}>{helperText}</FormHelperText>
        )}

        {showCounter && maxLengthValue && (
          <div className="text-right text-xs text-gray-400">
            {String(value ?? "").length} / {maxLengthValue}
          </div>
        )}
      </div>
    </FormControl>
  );
}

export default TextAreaField;
