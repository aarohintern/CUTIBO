export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    fontFamily: {
      sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
    },
    colors: {
      brand: '#C97891',
      plum: '#342832',
      blush: '#FCEBF0',
    },
  } },
};
