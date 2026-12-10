type NoticeBarV1Props = {
  message: string;
  background: string;
  text: string;
  speed: string;
};

const DURATION: Record<string, string> = {
  slow: "40s",
  normal: "24s",
  fast: "12s",
};

export function NoticeBarV1({ message, background, text, speed }: NoticeBarV1Props) {
  const duration = DURATION[speed] ?? DURATION.normal;

  return (
    <div
      className="overflow-hidden text-sm font-medium"
      style={{ backgroundColor: background, color: text }}
      role="region"
      aria-label="Announcement"
    >
      <div className="college-marquee-track py-2" style={{ animationDuration: duration }}>
        <span className="px-8">{message}</span>
        <span className="px-8" aria-hidden>
          {message}
        </span>
      </div>
    </div>
  );
}
