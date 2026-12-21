import { defineConfig } from 'vite'

import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

function versionedAssets(){
  const images = ['estate.avif','estate-mobile.avif'].map(file => {
    const rev = createHash('sha256').update(readFileSync('public/'+file)).digest('hex').slice(0,16)
    return [file, file+'?rev='+rev]
  })
  const stamp = code => images.reduce((s,[file,url]) => s.replaceAll('./'+file, './'+url),code)
  return {
    name:'versioned-assets',
    apply:'build',
    enforce:'pre',
    transformIndexHtml:{order:'pre',handler:stamp},
    transform(code,id){ if(id.endsWith('/Journey.jsx')) return stamp(code) },
    writeBundle({dir},bundle){
      const scripts = Object.keys(bundle).filter(path=>path.endsWith('.js'))
      const files = [...scripts,...images.map(([,url])=>url)]
      const worker = readFileSync('asset-cache.js','utf8').replace('__ASSETS__',JSON.stringify(files))
      writeFileSync(join(dir,'asset-cache.js'),worker)
    }
  }
}

export default defineConfig({
  resolve: {
    alias: {
      'react-dom/client': 'preact/compat/client',
      'react/jsx-runtime': 'preact/jsx-runtime',
      'react/jsx-dev-runtime': 'preact/jsx-dev-runtime',
      react: 'preact/compat'
    }
  },
  plugins: [versionedAssets(), {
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
