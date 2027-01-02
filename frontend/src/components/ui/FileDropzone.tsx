"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import clsx from "clsx";
import { AlertCircleIcon, FileTextIcon, TrashIcon, UploadCloudIcon } from "./icons";
import type { VariantProp } from "./types";

export interface FileDropzoneProps extends VariantProp {
  label?: string;
  helperText?: string;
  /** Comma-separated MIME types or file extensions, e.g. "application/pdf,.pdf". */
  accept?: string;
  /** Maximum allowed file size in bytes. Defaults to 10 MB (backend PDF upload limit). */
  maxSizeBytes?: number;
  /** Controlled selected file. */
  value?: File | null;
  /** Fired with the validated file when selected or dropped. */
  onFileSelect?: (file: File) => void;
  /** Fired when the user removes the selected file. */
  onFileRemove?: () => void;
  /** External/server error message. Takes precedence over internal validation errors. */
  error?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  className?: string;
}

const DEFAULT_MAX_BYTES = 10 * 1024 * 1024;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const rules = accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith(".")) {
      return fileName.endsWith(rule);
    }
    if (rule.endsWith("/*")) {
      const prefix = rule.slice(0, -1);
      return fileType.startsWith(prefix);
    }
    return fileType === rule;
  });
}

export function FileDropzone({
  variant = "default",
  label,
  helperText = "Drag and drop a file here, or click to browse.",
  accept,
  maxSizeBytes = DEFAULT_MAX_BYTES,
  value,
  onFileSelect,
  onFileRemove,
  error,
  disabled = false,
  required = false,
  id,
  name,
  className,
}: FileDropzoneProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const inputRef = useRef<HTMLInputElement>(null);
  const [internalFile, setInternalFile] = useState<File | null>(null);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const selectedFile = value !== undefined ? value : internalFile;
  const displayedError = error ?? internalError;

  function openPicker() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleCandidateFile(file: File | undefined) {
    if (!file || disabled) return;

    if (!matchesAccept(file, accept)) {
      setInternalError(`Invalid file type. Allowed: ${accept}.`);
      return;
    }

    if (file.size > maxSizeBytes) {
      setInternalError(
        `File is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(maxSizeBytes)}.`,
      );
      return;
    }

    setInternalError(null);
    if (value === undefined) {
      setInternalFile(file);
    }
    onFileSelect?.(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    handleCandidateFile(file);
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    handleCandidateFile(file);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  }

  function handleRemove() {
    if (disabled) return;
    setInternalError(null);
    if (value === undefined) {
      setInternalFile(null);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onFileRemove?.();
  }

  const describedBy = [displayedError ? errorId : null, helperText ? helperId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-variant={variant} className={clsx("flex w-full flex-col gap-[var(--sb-space-2)]", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text)]"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ml-1 text-[var(--sb-danger)]">
              *
            </span>
          )}
        </label>
      )}

      <input
        ref={inputRef}
        id={inputId}
        name={name}
        type="file"
        accept={accept}
        disabled={disabled}
        required={required && !selectedFile}
        onChange={handleInputChange}
        className="sr-only"
      />

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-describedby={describedBy || undefined}
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={clsx(
          "sb-focus-ring flex w-full cursor-pointer flex-col items-center justify-center gap-[var(--sb-space-2)]",
          "border-[length:var(--sb-border-w)] border-dashed px-[var(--sb-space-4)] py-[var(--sb-space-6)] text-center",
          "transition-colors duration-150",
          variant === "kid"
            ? "rounded-[var(--sb-radius-xl)]"
            : "rounded-[var(--sb-radius-lg)]",
          disabled && "cursor-not-allowed opacity-60",
          displayedError
            ? "border-[var(--sb-danger)] bg-[var(--sb-danger-soft)]"
            : isDragging
              ? "border-[var(--sb-primary)] bg-[var(--sb-primary-soft)]"
              : "border-[var(--sb-border-strong)] bg-[var(--sb-surface)] hover:border-[var(--sb-primary)] hover:bg-[var(--sb-surface-muted)]",
        )}
      >
        <div
          aria-hidden="true"
          className={clsx(
            "flex h-11 w-11 items-center justify-center",
            variant === "kid" ? "rounded-[var(--sb-radius-lg)]" : "rounded-full",
            isDragging
              ? "bg-[var(--sb-primary)] text-[var(--sb-primary-fg)]"
              : "bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]",
          )}
        >
          <UploadCloudIcon width={22} height={22} />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text)]">
            {isDragging ? "Drop file to upload" : "Click to choose a file or drag and drop"}
          </p>
          <p id={helperId} className="text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-muted)]">
            {helperText}
            {accept ? ` (${accept})` : ""} Max {formatFileSize(maxSizeBytes)}.
          </p>
        </div>
      </div>

      {selectedFile && (
        <div
          className={clsx(
            "flex items-center justify-between gap-[var(--sb-space-3)]",
            "border-[length:var(--sb-border-w)] border-[var(--sb-border)] bg-[var(--sb-surface)] px-[var(--sb-space-3)] py-[var(--sb-space-2)]",
            variant === "kid"
              ? "rounded-[var(--sb-radius-lg)]"
              : "rounded-[var(--sb-radius-md)]",
          )}
        >
          <div className="flex min-w-0 items-center gap-[var(--sb-space-3)]">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--sb-radius-sm)] bg-[var(--sb-primary-soft)] text-[var(--sb-primary-soft-fg)]"
            >
              <FileTextIcon width={18} height={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[length:var(--sb-font-size-sm)] font-semibold text-[var(--sb-text)]">
                {selectedFile.name}
              </p>
              <p className="text-[length:var(--sb-font-size-xs)] text-[var(--sb-text-muted)]">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={handleRemove}
            aria-label={`Remove ${selectedFile.name}`}
            className={clsx(
              "sb-focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--sb-radius-sm)]",
              "text-[var(--sb-text-muted)] transition-colors",
              "hover:bg-[var(--sb-danger-soft)] hover:text-[var(--sb-danger)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            <TrashIcon width={16} height={16} />
          </button>
        </div>
      )}

      {displayedError && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-[length:var(--sb-font-size-xs)] font-medium text-[var(--sb-danger)]"
        >
          <AlertCircleIcon width={14} height={14} className="shrink-0" />
          <span>{displayedError}</span>
        </p>
      )}
    </div>
  );
}
