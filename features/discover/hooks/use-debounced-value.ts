"use client";

import { useState, useEffect } from "react";

/**
 * Hook to debounce a value
 * @param value - The value to debounce
 * @param delay - The delay in milliseconds
 * @returns The debounced value
 */
export function useDebouncedValue<T>(value: T, delay: number = 400) {
  /**
   * The debounced value
   */
  const [ debouncedValue, setDebouncedValue ] = useState(value);

  /**
   * Effect to debounce the value
   */
  useEffect(() => {
    /**
     * Timer ID
     */
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    /**
     * Cleanup function to clear the timeout
     */
    return () => {
      clearTimeout(timerId);
    };
  }, [value, delay]);

  /**
   * Return the debounced value
   */
  return debouncedValue;
};
