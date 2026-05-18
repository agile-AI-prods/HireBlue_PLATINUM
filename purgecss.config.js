/** @type {import('purgecss').UserDefinedOptions} */
module.exports = {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './features/**/*.{js,ts,jsx,tsx,mdx}',
        './hooks/**/*.{js,ts,jsx,tsx,mdx}',
        './lib/**/*.{js,ts,jsx,tsx,mdx}',
        './store/**/*.{js,ts,jsx,tsx,mdx}',
        './types/**/*.{js,ts,jsx,tsx,mdx}',
        './utils/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    css: [
        './public/scss/main.scss',
        './styles/index.scss',
    ],
    defaultExtractor: content => {
        // Extract class names from various patterns
        const broadMatches = content.match(/[^<>"'`\s]*[^<>"'`\s:]/g) || [];
        const innerMatches = content.match(/[^<>"'`\s.()]*[^<>"'`\s.():]/g) || [];
        return broadMatches.concat(innerMatches);
    },
    // Safelist important classes that might be dynamically generated
    safelist: [
        // Keep dynamic classes
        /^ant-/,
        /^rc-/,
        /^slick-/,
        /^react-/,
        /^toast-/,
        /^modal-/,
        /^dropdown-/,
        /^tooltip-/,
        /^popover-/,
        // Keep Bootstrap classes that might be used dynamically
        /^btn-/,
        /^col-/,
        /^row/,
        /^container/,
        /^d-/,
        /^text-/,
        /^bg-/,
        /^border-/,
        /^shadow-/,
        /^rounded-/,
        /^p-/,
        /^m-/,
        /^w-/,
        /^h-/,
        // Keep dark mode classes
        /^dark:/,
        // Keep animation classes
        /^animate-/,
        /^transition-/,
        // Keep responsive classes
        /^sm:/,
        /^md:/,
        /^lg:/,
        /^xl:/,
        /^2xl:/,
        // Keep pseudo-classes
        /^hover:/,
        /^focus:/,
        /^active:/,
        /^group-hover:/,
        // Keep important utility classes
        'html',
        'body',
        'root',
        'active',
        'show',
        'hide',
        'fade',
        'in',
        'out',
        'left',
        'right',
        'top',
        'bottom',
        'center',
        'middle',
        'start',
        'end',
    ],
    // Variables to preserve
    variables: true,
};
