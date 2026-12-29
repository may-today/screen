import { readFile, writeFile } from 'node:fs/promises'
import type { Config } from '@react-router/dev/config'
import { loadEnv } from 'vite'
import { generateSW } from 'workbox-build'

const outDir = 'build/client'

export default {
  // 纯静态站点：构建产物只有一份 index.html，路由全部在浏览器里处理
  ssr: false,
  async buildEnd({ viteConfig }) {
    // 部署环境里的 HEAD_SCRIPTS（统计代码等）直接写进页面 head
    const { HEAD_SCRIPTS = '' } = loadEnv(viteConfig.mode, viteConfig.root, '')
    const html = await readFile(`${outDir}/index.html`, 'utf8')
    await writeFile(
      `${outDir}/index.html`,
      html.replace('</head>', () => `${HEAD_SCRIPTS}</head>`)
    )

    // 必须在 index.html 定稿之后生成，否则预缓存的版本号会对不上
    await generateSW({
      globDirectory: outDir,
      globPatterns: ['**/*.{js,css,html,png,svg,ico,webmanifest}', 'assets/inter-latin-wght-*.woff2'],
      swDest: `${outDir}/sw.js`,
      navigateFallback: '/index.html',
      skipWaiting: true,
      clientsClaim: true,
      cleanupOutdatedCaches: true,
      sourcemap: false,
    })
  },
} satisfies Config
