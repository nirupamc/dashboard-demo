import { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';

/**
 * Hook to wrap D3 drawing logic and bind it to a React ref.
 * @param {Function} renderChartFn - A function that receives a d3.select(ref) and performs the rendering
 * @param {Array} dependencies - Dependency array to trigger redrawing
 */
export function useD3(renderChartFn, dependencies) {
  const ref = useRef();
  useEffect(() => {
    if (ref.current) {
      renderChartFn(d3.select(ref.current));
    }
    return () => {};
  }, dependencies);
  return ref;
}

/**
 * Hook to observe the client width and height of a container element.
 * Useful for making D3 charts responsive to window resize.
 * @param {React.RefObject} containerRef - React ref of the container div
 * @returns {Object|null} { width, height } of the container
 */
export function useResizeObserver(containerRef) {
  const [dimensions, setDimensions] = useState(null);

  useEffect(() => {
    const target = containerRef.current;
    if (!target) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      
      const { width, height } = entries[0].contentRect;
      setDimensions({ width, height });
    });

    resizeObserver.observe(target);

    return () => {
      resizeObserver.unobserve(target);
    };
  }, [containerRef]);

  return dimensions;
}
