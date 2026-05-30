import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { HomeFlow } from "@/components/home-flow";

export default function Home() {
  return (
    <IPhoneFrame>
      <HomeFlow initialIndex={2} />
    </IPhoneFrame>
  );
}
