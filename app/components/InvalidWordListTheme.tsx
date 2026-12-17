"use client";

import { useRouter } from "next/navigation";

import { useEffect, useRef } from "react";

import { toast } from "sonner";

const InvalidWordListTheme = () => {
  const router = useRouter();
  const hasNotified = useRef(false);

  useEffect(() => {
    if (hasNotified.current) return;
    hasNotified.current = true;

    toast.error("That word pack isn't available.");
    router.replace("/");
  }, [router]);

  return null;
};

export default InvalidWordListTheme;
