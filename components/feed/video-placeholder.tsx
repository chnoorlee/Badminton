interface VideoPlaceholderProps {
  emoji: string;
  title: string;
  subtitle: string;
  username: string;
  likes: string;
  comments: string;
}

export function VideoPlaceholder({
  emoji,
  title,
  subtitle,
  username,
  likes,
  comments,
}: VideoPlaceholderProps) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end pb-24 px-5">
      {/* Right side action buttons */}
      <div className="absolute right-3 bottom-32 flex flex-col items-center gap-5">
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-xl">
            ❤️
          </div>
          <span className="text-xs text-white/80">{likes}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-xl">
            💬
          </div>
          <span className="text-xs text-white/80">{comments}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-xl">
            ⭐
          </div>
          <span className="text-xs text-white/80">收藏</span>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-xl">
          ↗️
        </div>
      </div>

      {/* Bottom info */}
      <div className="mr-14">
        <p className="text-base font-bold text-white">@{username}</p>
        <p className="mt-1 text-sm text-white/90">{title}</p>
        <p className="mt-1 text-sm text-white/70">{subtitle}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xl">🎵</span>
          <p className="text-xs text-white/60">原声 - {username}</p>
        </div>
      </div>
    </div>
  );
}
