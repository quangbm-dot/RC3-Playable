import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'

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

      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk' && 'code' in file) scripts.push(file.code)
        if (file.type === 'asset' && file.fileName.endsWith('.css'))
          styles.push(file.source as string)
      }

      const storyName = process.env.STORY_NAME || 'index'
      const newHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${storyName}</title>
  <style>${styles.join('\n')}</style>
</head>
<body>
  <div id="root"></div>
  <script type="module">${scripts.join('\n')}</script>
</body>
</html>`

      htmlFile.source = newHtml

      // Chỉ giữ lại file HTML duy nhất
      for (const fileName in bundle) {
        if (fileName !== 'index.html') delete bundle[fileName]
      }

      // đổi tên file output
      htmlFile.fileName = `${storyName}.html`
    }
  }
}

export default defineConfig({
  plugins: [react(), inlinePlugin()],
  base: '',
  build: {
    assetsInlineLimit: 1e8,
    cssCodeSplit: false,
    target: 'esnext',
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: undefined,
        inlineDynamicImports: true,
      },
    },
    terserOptions: {
      format: { comments: false },
      compress: { passes: 2 },
    },
  },
})
