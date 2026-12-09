"use client";

import { Converter } from "@/features/converter";
import { SaveButton } from "@/features/saved";

// The home page composes the converter with the save action.
export function HomeConverter() {
  return <Converter renderResultAction={(article) => <SaveButton article={article} />} />;
}
