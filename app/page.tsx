import { EssaysClient } from "@/components/essays-client";
import { getEssays } from "@/lib/essays";

export default async function Home() {
  const essays = await getEssays();
  return <EssaysClient essays={essays} />;
}
