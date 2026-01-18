// Animated Counter Component
import { useEffect, useRef } from "react";

interface AnimatedCounterProps {
    value: number;
    duration?: number;
    className?: string;
}

export function AnimatedCounter({ value, duration = 1000, className = "" }: AnimatedCounterProps) {
    const nodeRef = useRef<HTMLSpanElement>(null);
    const startTimeRef = useRef<number>(0);
    const startValueRef = useRef<number>(0);
    const animationFrameRef = useRef<number>();

    useEffect(() => {
        const node = nodeRef.current;
        if (!node) return;

        startTimeRef.current = performance.now();
        startValueRef.current = parseInt(node.textContent || "0");

        const updateCounter = (currentTime: number) => {
            const elapsed = currentTime - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic function
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(
                startValueRef.current + (value - startValueRef.current) * easedProgress
            );

            if (node) {
                node.textContent = currentValue.toString();
            }

            if (progress < 1) {
                animationFrameRef.current = requestAnimationFrame(updateCounter);
            }
        };

        animationFrameRef.current = requestAnimationFrame(updateCounter);

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [value, duration]);

    return <span ref={nodeRef} className={className}>0</span>;
}

// Success Checkmark Animation
export function SuccessCheckmark({ size = 64 }: { size?: number }) {
    return (
        <div className="checkmark-container">
            <style>{`
        @keyframes checkmark-circle {
          0% {
            stroke-dashoffset: 166;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }

        @keyframes checkmark-check {
          0% {
            stroke-dashoffset: 48;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }

        .checkmark-circle {
          stroke-dasharray: 166;
          stroke-dashoffset: 166;
          animation: checkmark-circle 0.6s ease-in-out forwards;
          animation-delay: 0.1s;
        }

        .checkmark-check {
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: checkmark-check 0.3s ease-in-out forwards;
          animation-delay: 0.7s;
        }
      `}</style>

            <svg
                width={size}
                height={size}
                viewBox="0 0 52 52"
                xmlns="http://www.w3.org/2000/svg"
            >
                <circle
                    className="checkmark-circle"
                    cx="26"
                    cy="26"
                    r="25"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                />
                <path
                    className="checkmark-check"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeLinecap="round"
                    d="M14 27l7 7 16-16"
                />
            </svg>
        </div>
    );
}

// Shimmer Loading Skeleton
export function SkeletonLoader({ className = "", height = "h-4" }: { className?: string; height?: string }) {
    return (
        <div className={`${height} ${className} bg-gray-200 rounded overflow-hidden relative`}>
            <style>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        .shimmer-effect {
          animation: shimmer 2s infinite;
        }
      `}</style>

            <div className="shimmer-effect absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50" />
        </div>
    );
}
