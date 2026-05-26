/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      /* ─────────────────────────────────────────────────────────────
       * PARIFY DESIGN SYSTEM — Design Tokens
       * ───────────────────────────────────────────────────────────── */

      colors: {
        /* Brand Colors */
        primary: {
          DEFAULT: '#1e397c',    // Main brand blue
          dark: '#1a2949',       // Hover state, dark accents
          light: '#b9c7ee',      // Light backgrounds, progress bars
          extralight: '#f7fafe', // Very subtle backgrounds
        },

        /* Status Colors — used for badges, alerts, form validation */
        success: {
          DEFAULT: '#16a34a',    // Green — completed, approved, active
          light: '#f0fdf4',      // Light background for success states
        },
        warning: {
          DEFAULT: '#d97706',    // Orange — pending, needs attention
          light: '#fffbeb',      // Light background for warning states
        },
        danger: {
          DEFAULT: '#dc2626',    // Red — error, rejected, blocking
          light: '#fef2f2',      // Light background for danger states
        },
        info: {
          DEFAULT: '#2563eb',    // Blue — informational, in progress
          light: '#eff6ff',      // Light background for info states
        },

        /* Company Brand Colors — for company tags */
        maintec: '#ff8902',      // Orange (Maintec)
        tecforce: '#e63c31',     // Red (Tecforce)
        atechprofessionals: '#1e397c', // Blue (Atech)
      },

      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },

      /* Typography Scale */
      fontSize: {
        'page-heading': ['24px', { lineHeight: '32px', letterSpacing: '-0.025em', fontWeight: '700' }],
        'section-heading': ['18px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }],
        'card-heading': ['16px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'table-header': ['12px', { lineHeight: '16px', letterSpacing: '0.05em', fontWeight: '600' }],
        'body': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '400' }],
      },

      /* Spacing Scale — consistent spacing across the app */
      spacing: {
        /* Layout-specific */
        sidebar: '256px',
        'sidebar-collapsed': '64px',
        topbar: '56px',

        /* Component spacing (semantic names) */
        'card-padding': '24px',      // p-6
        'card-padding-sm': '20px',   // p-5
        'section-gap': '24px',       // gap-6 between major sections
        'element-gap': '16px',       // gap-4 between elements in a section
        'inline-gap': '8px',         // gap-2 between inline elements
      },

      /* Border Radius */
      borderRadius: {
        DEFAULT: '8px',         // Standard cards, buttons
        'sm': '6px',            // Smaller elements, badges
        'lg': '12px',           // Large cards, modals
        'xl': '16px',           // Extra large, hero sections
        'full': '9999px',       // Pills, avatars
      },

      /* Box Shadows */
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'dropdown': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'modal': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
      },

      /* Animation & Transitions */
      transitionDuration: {
        sidebar: '200ms',
        DEFAULT: '150ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },

      /* Layout Constraints */
      minWidth: {
        app: '1280px',
      },
      maxWidth: {
        'content': '1200px',    // Max content width
        'form': '640px',        // Max form width
        'modal-sm': '400px',
        'modal': '560px',
        'modal-lg': '800px',
      },
    },
  },
  plugins: [],
}
