import { Heart, MessageCircle, Share, Music } from "lucide-react";
import type { FeedVideo } from "@/lib/mock-data";

type VideoPlaceholderProps = Omit<FeedVideo, "id"> & { compact?: boolean };

export function VideoPlaceholder({
  emoji,
  title,
  subtitle,
  username,
  likes,
  comments,
  palette,
  compact = false,
}: VideoPlaceholderProps) {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(circle at 25% 20%, ${palette[0]} 0%, ${palette[1]} 48%, ${palette[2]} 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(0,0,0,.78)_100%)]" />
      <div className="absolute inset-x-6 top-[24%] flex flex-col items-center gap-3 text-center">
        <span className="text-6xl drop-shadow-2xl">{emoji}</span>
        <p className="text-[28px] font-black tracking-tight text-white">{title}</p>
        <p className="text-xs tracking-[0.28em] text-white/45">向上滑动继续</p>
      </div>

      {!compact && <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end px-5 pb-20">
      {/* Right side action buttons */}
      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <div className="flex size-10 items-center justify-center rounded-full bg-white/15">
            <Heart className="size-5 text-white" />
          </div>
          <span className="text-[10px] text-white/80">{likes}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex size-10 items-center justify-center rounded-full bg-white/15">
            <MessageCircle className="size-5 text-white" />
          </div>
          <span className="text-[10px] text-white/80">{comments}</span>
        </div>
        <div className="flex size-10 items-center justify-center rounded-full bg-white/15">
          <Share className="size-5 text-white" />
        </div>
      </div>

      {/* Bottom info */}
      <div className="mr-14">
        <p className="text-sm font-bold text-white">@{username}</p>
        <p className="mt-1 text-[13px] text-white/90">{title}</p>
        <p className="mt-1 text-[13px] text-white/70">{subtitle}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <Music className="size-3 shrink-0 text-white/70" />
          <p className="text-[11px] text-white/60">原声 - {username}</p>
        </div>
      </div>
      </div>}
    </div>
  );
}
