import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function inlinePlugin(): Plugin {
  return {
    name: 'vite:inline',
    enforce: 'post',
    async generateBundle(_, bundle) {
      const htmlFile = Object.values(bundle).find(
        (file) => file.type === 'asset' && file.fileName === 'index.html'
      )
      if (!htmlFile || !('source' in htmlFile)) return

      const scripts: string[] = []
      const styles: string[] = []

      // Collect JS
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk' && 'code' in file) {
          scripts.push(file.code)
        }
      }

      // Collect CSS
      for (const file of Object.values(bundle)) {
        if (
          file.type === 'asset' &&
          'source' in file &&
          file.fileName.endsWith('.css')
        ) {
          styles.push(file.source as string)
        }
      }

      // Create a new HTML structure
      const newHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Playable Ad</title>
    <style>${styles.join('\n')}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${scripts.join('\n')}</script>
  </body>
</html>`

      // Update the HTML file
      htmlFile.source = newHtml

      // Remove other files from the bundle
      for (const fileName in bundle) {
        if (fileName !== 'index.html') {
          delete bundle[fileName]
        }
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'https://v4--redchaptersdb.netlify.app',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, ''),
      },
    },
  },
  plugins: [
    react(),
    inlinePlugin()
  ],
  base: '',  // Use relative paths
  build: {
    // Inline all assets into the bundle
    assetsInlineLimit: 100000000,
    // Generate a single HTML file with inlined everything
    rollupOptions: {
      output: {
        format: 'iife',
        manualChunks: undefined,
        inlineDynamicImports: true,
      },
    },
    // Ensure CSS is inlined
    cssCodeSplit: false,
    // Reduce the chunk size warning limit
    chunkSizeWarningLimit: 100000000,
    // Force inline
    target: 'esnext',
    minify: 'terser',
    terserOptions: {
      format: {
        comments: false,
      },
      compress: {
        passes: 2,
      }
    }
  },
})
