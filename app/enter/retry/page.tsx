import type { Metadata } from "next";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { EnterForm } from "../EnterForm";

export function generateMetadata(): Metadata {
  return {
    title: slotString(label("title.enter")),
    description: slotString(label("meta.enter")),
  };
}

export default function EnterRetryPage() {
  return <EnterForm retry />;
}
