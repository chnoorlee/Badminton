import { Heart, MessageCircle, Bookmark, Share, Music } from "lucide-react";

interface VideoPlaceholderProps {
  emoji: string;
  title: string;
  subtitle: string;
  username: string;
  likes: string;
  comments: string;
}

export function VideoPlaceholder({
  title,
  subtitle,
  username,
  likes,
  comments,
}: VideoPlaceholderProps) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end pb-20 px-5">
      {/* Right side action buttons */}
      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Heart size={20} className="text-white" />
          </div>
          <span className="text-[10px] text-white/80">{likes}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <MessageCircle size={20} className="text-white" />
          </div>
          <span className="text-[10px] text-white/80">{comments}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Bookmark size={20} className="text-white" />
          </div>
          <span className="text-[10px] text-white/80">收藏</span>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
          <Share size={20} className="text-white" />
        </div>
      </div>

      {/* Bottom info */}
      <div className="mr-14">
        <p className="text-sm font-bold text-white">@{username}</p>
        <p className="mt-1 text-[13px] text-white/90">{title}</p>
        <p className="mt-1 text-[13px] text-white/70">{subtitle}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <Music size={12} className="text-white/70 shrink-0" />
          <p className="text-[11px] text-white/60">原声 - {username}</p>
        </div>
      </div>
    </div>
  );
}
