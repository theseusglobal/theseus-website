import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    host: true,
    hmr: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        shippers: resolve(__dirname, 'shippers.html'),
        carriers: resolve(__dirname, 'carriers.html'),
        mission: resolve(__dirname, 'mission.html'),
        quote: resolve(__dirname, 'quote.html'),
        rates: resolve(__dirname, 'rates.html'),
        book: resolve(__dirname, 'book.html'),
        contact: resolve(__dirname, 'contact.html'),
        ftl: resolve(__dirname, 'ftl-freight.html'),
        ltl: resolve(__dirname, 'ltl-freight.html'),
        ptl: resolve(__dirname, 'partial-truckload.html'),
        expedited: resolve(__dirname, 'expedited-freight.html'),
        intermodal: resolve(__dirname, 'intermodal-freight.html'),
        special: resolve(__dirname, 'special-services.html'),
        privacy: resolve(__dirname, 'privacy.html'),
        terms: resolve(__dirname, 'terms.html'),
        sms: resolve(__dirname, 'sms.html'),
      },
    },
  },
});
