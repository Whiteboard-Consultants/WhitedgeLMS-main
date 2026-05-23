
"use client"

import { useState, useEffect } from "react"

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // This effect runs only on the client, after the component has mounted.
    setIsMounted(true);

    const checkDevice = () => {
      // Safely access window only on the client
      setIsMobile(window.matchMedia("(max-width: 1023px)").matches)
    }

    // Check on initial mount
    checkDevice()

    // Add listener for window resize
    window.addEventListener("resize", checkDevice)

    // Cleanup listener on component unmount
    return () => {
      window.removeEventListener("resize", checkDevice)
    }
  }, [])

  return { isMobile, isMounted };
}
