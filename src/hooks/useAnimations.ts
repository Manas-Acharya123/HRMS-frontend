// Card Fade-In Stagger Animation Hook
export function useFadeInStagger() {
    return (index: number, baseDelay = 0) => ({
        style: {
            animation: `fadeInUp 0.6s ease-out forwards`,
            animationDelay: `${baseDelay + index * 0.1}s`,
            opacity: 0,
        },
        className: "animate-fade-in-up"
    });
}

// Add to global CSS
export const fadeInUpKeyframes = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fade-in-up {
    opacity: 0;
  }
`;
