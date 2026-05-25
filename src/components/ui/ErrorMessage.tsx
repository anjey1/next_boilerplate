interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200">
        {message}
      </div>
    </div>
  );
}
