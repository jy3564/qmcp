import React, { useState, useEffect, useRef } from 'react';

export function useInterval(callback: () => void, delay: number | null) {
  // FIX: The `useRef` hook requires an initial value. Initialize with `null` and update the type to allow for null.
  const savedCallback = useRef<(() => void) | null>(null);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    function tick() {
      if (savedCallback.current) {
        savedCallback.current();
      }
    }
    if (delay !== null) {
      let id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}
