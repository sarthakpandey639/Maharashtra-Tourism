"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";

const MaharashtraMap = dynamic(
  () => import("./MaharashtraMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[600px] w-full items-center justify-center rounded-2xl bg-gray-100">
        Loading Maharashtra Map...
      </div>
    ),
  }
);

export default function MaharashtraMapLoader() {
  return <MaharashtraMap />;
}