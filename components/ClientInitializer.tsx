"use client";
import { useEffect } from "react";

export default function ClientInitializer() {
  useEffect(() => {
    // Initialize AOS
    const Aos = require("aos");
    Aos.init({
      duration: 1400,
      once: true,
    });

    // Load Bootstrap JS
    if (typeof window !== "undefined") {
      require("bootstrap/dist/js/bootstrap");
    }
  }, []);

  return null;
}
