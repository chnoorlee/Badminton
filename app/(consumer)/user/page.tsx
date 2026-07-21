import Link from "next/link";
import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { CardShell } from "@/rebuild/feed/card-shell";

export default function UserApp() {
  return (
    <div className="min-h-screen bg-[#0f0f12]">
      <Link href="/" className="inline-block px-6 py-3 text-sm text-white/60 hover:text-white">← 返回门户</Link>
      <IPhoneFrame>
        <CardShell />
      </IPhoneFrame>
    </div>
  );
}
