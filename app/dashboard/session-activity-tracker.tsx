"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const TOUCH_INTERVAL_MS = 60 * 1000;

export default function SessionActivityTracker() {
  const router = useRouter();

  useEffect(() => {
    let isSending = false;
    let lastTouchAt = 0;

    async function touchSession() {
      if (isSending) {
        return;
      }

      isSending = true;

      try {
        const response = await fetch("/api/auth/refresh", {
          method: "POST",
          cache: "no-store",
        });

        if (response.status === 401) {
          await fetch("/api/auth/logout", {
            method: "POST",
          });
          router.push("/auth/login");
          router.refresh();
        }
      } finally {
        isSending = false;
        lastTouchAt = Date.now();
      }
    }

    function handleActivity() {
      if (Date.now() - lastTouchAt < TOUCH_INTERVAL_MS) {
        return;
      }
      void touchSession();
    }

    const events: Array<keyof WindowEventMap> = [
      "click",
      "keydown",
      "mousemove",
      "scroll",
      "touchstart",
    ];

    events.forEach((eventName) =>
      window.addEventListener(eventName, handleActivity, { passive: true })
    );

    void touchSession();

    return () => {
      events.forEach((eventName) =>
        window.removeEventListener(eventName, handleActivity)
      );
    };
  }, [router]);

  return null;
}
