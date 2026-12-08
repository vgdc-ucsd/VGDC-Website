import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{html,js}",
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        "background-black": "#06050a",
        "background-grey": "#232528",
        "vgdc-light-blue": "#297892",
        "vgdc-light-green": "#58d583",
        "footer-grey": "#101010",
        "hot-pink": "#d3226d",
        "light-grey": "#e1e1e1",
        "text-grey": "#bebebe",
        "text-white": "#f1f1f1",
        "dark-grey": "#232528",
        "v-color": "#267392",
        "g-color": "#3c99aa",
        "d-color": "#0eb9ae",
        "c-color": "#50d0a1",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        gradient: {
          "0%": {
            "background-position": "200% 50%",
          },
          "100%": {
            "background-position": "0% 50%",
          },
        },
        // Slot machine marquee bulbs
        "bulb-chase": {
          "0%": { opacity: "1" },
          "33.333%, 100%": { opacity: "0.2" },
        },
        "bulb-blink": {
          "0%, 49.999%": { opacity: "1" },
          "50%, 100%": { opacity: "0.2" },
        },
        "credits-scroll": {
          "0%, 10%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(var(--credits-distance))" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        gradient: "gradient 3s linear infinite",
        "bulb-chase": "bulb-chase var(--chase-speed, 0.9s) step-end infinite",
        "bulb-blink": "bulb-blink 0.5s step-end infinite",
        "credits-scroll": "credits-scroll var(--credits-duration) linear infinite",
      },
      fontFamily: {
        inter: ["var(--font-inter)"],
        mojangles: ["Mojangles", "monospace"],
      },
      boxShadow: {
        "win95-raised": "inset -1px -1px 0 #000, inset 1px 1px 0 #5a5a7a, inset -2px -2px 0 #1a1a2e, inset 2px 2px 0 #4a4a6a",
        "win95-sunken": "inset 1px 1px 0 #000, inset -1px -1px 0 #5a5a7a, inset 2px 2px 0 #1a1a2e, inset -2px -2px 0 #4a4a6a",
        "win95-button": "inset -1px -1px 0 #000, inset 1px 1px 0 #5a5a7a, inset -2px -2px 0 #1a1a2e, inset 2px 2px 0 #4a4a6a",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
