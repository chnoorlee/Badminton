import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { HomeFlow } from "@/components/home-flow";

export default function MapPage() {
  return (
    <IPhoneFrame>
      <HomeFlow initialIndex={2} />
    </IPhoneFrame>
  );
}
