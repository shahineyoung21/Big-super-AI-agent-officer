import { Stethoscope } from "lucide-react";
import { useState } from "react";

interface DoctorAvatarProps {
  src: string;
  name: string;
  className?: string;
}

export function DoctorAvatar({
  src,
  name,
  className = "h-20 w-20 rounded-xl",
}: DoctorAvatarProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex shrink-0 flex-col items-center justify-center bg-[#E0F2FE] text-[#0284C7] border border-sky-200 ${className}`}
        aria-label={name}
      >
        <Stethoscope className="h-7 w-7" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`shrink-0 object-cover bg-slate-100 ${className}`}
    />
  );
}
