import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { VenueMapScreen } from "@/components/map/venue-map-screen";

export default function Home() {
  return (
    <IPhoneFrame>
      <VenueMapScreen />
    </IPhoneFrame>
  );
}
