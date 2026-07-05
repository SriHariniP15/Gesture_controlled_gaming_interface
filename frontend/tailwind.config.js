/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#080710",
          card: "rgba(17, 12, 28, 0.4)",
          border: "rgba(99, 102, 241, 0.15)",
          neonBlue: "#3b82f6",
          neonGreen: "#10b981",
          neonPurple: "#8b5cf6",
          neonOrange: "#f59e0b",
          neonPink: "#ec4899",
          text: "#f3f4f6",
          textMuted: "#9ca3af",
        }
      },
      fontFamily: {
        orbitron: ["Orbitron", "sans-serif"],
        inter: ["Inter", "sans-serif"],
      },
      boxShadow: {
        "neon-blue": "0 0 15px rgba(59, 130, 246, 0.5)",
        "neon-green": "0 0 15px rgba(16, 185, 129, 0.5)",
        "neon-purple": "0 0 15px rgba(139, 92, 246, 0.5)",
        "neon-pink": "0 0 15px rgba(236, 72, 153, 0.5)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow-pulse": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(59, 130, 246, 0.2)" },
          "100%": { boxShadow: "0 0 20px rgba(59, 130, 246, 0.6)" },
        }
      }
    },
  },
  plugins: [],
}
