import { cn } from "@/lib/utils";
import type { TeamMember } from "@/lib/types";

export function Avatar({ member, size = 28, className }: { member?: TeamMember; size?: number; className?: string }) {
  const initials = member
    ? member.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "—";
  return (
    <span
      className={cn("inline-flex items-center justify-center rounded-full text-[11px] font-semibold text-white", className)}
      style={{
        width: size,
        height: size,
        background: member?.avatarColor ?? "oklch(0.6 0.02 260)",
      }}
      title={member?.name}
    >
      {initials}
    </span>
  );
}
