import { defineConfig } from 'vite';
import RailsVite from 'rails-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { compression } from 'vite-plugin-compression2';

export default defineConfig({
  plugins: [
    tailwindcss(),
    // One instance handling both: the option is `algorithms` (plural), so two
    // instances passing `algorithm` were silently falling back to the default -
    // which is both algorithms - and compressing everything twice.
    compression({ algorithms: ['gzip', 'brotliCompress'] }),
    RailsVite({
      sourceDir: 'app/frontend',
      refresh: [
        'config/routes.rb',
        'app/views/**/*',
        'app/components/**/*',
        'app/helpers/**/*',
        'config/locales/**/*.yml',
      ],
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              test: /node_modules/,
              name: 'vendor',
            },
          ],
        },
      },
    },
  },
  server: {
    port: 4000 + Number(process.env.DEV_PORT_OFFSET ?? 0),
    hmr: {
      // Caddy terminates TLS in front of the Vite dev server, see Caddyfile
      host: 'vite.templatus.localhost',
      clientPort: 443,
      protocol: 'wss',
    },
  },
});
