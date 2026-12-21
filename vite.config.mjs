import { defineConfig } from 'vite'

// The single-page site's complete stylesheet is about 4 KiB compressed.
export default defineConfig({
  resolve: {
    alias: {
      'react-dom/client': 'preact/compat/client',
      'react/jsx-runtime': 'preact/jsx-runtime',
      'react/jsx-dev-runtime': 'preact/jsx-dev-runtime',
      react: 'preact/compat'
    }
  },
  plugins: [{
    name: 'inline-page-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        return html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g,
          (link, path) => {
            const css = bundle[path]?.source
            if (typeof css !== 'string') return link
            // Relative URLs now resolve from index.html instead of assets/.
            return '<style>' + css.replaceAll('url(../', 'url(./') + '</style>'
          })
      }
    }
  }]
})
