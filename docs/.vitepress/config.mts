import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Ha 文档',
  description: 'Ha · Harness Anywhere — 浏览器里的 AI 编程 Agent',
  // 文档部署在 https://xigiy.github.io/ha/docs/
  base: '/ha/docs/',
  cleanUrls: true,
  lastUpdated: true,
  appearance: false, // 固定亮色主题

  head: [
    ['link', { rel: 'icon', href: '/ha/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#faf8ff' }]
  ],

  themeConfig: {
    logo: 'https://xigiy.github.io/ha/favicon.svg',
    siteTitle: 'Ha 文档',
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/interface', activeMatch: '/guide/' },
      { text: '概念', link: '/concepts/agent-loop', activeMatch: '/concepts/' },
      { text: '部署', link: '/deploy/local', activeMatch: '/deploy/' },
      { text: '应用', link: 'https://xigiy.github.io/ha/harness/agent.html' },
      { text: 'GitHub', link: 'https://github.com/xigiy/ha' }
    ],
    sidebar: {
      '/guide/': [
        { text: '快速开始', link: '/guide/quickstart' },
        { text: '界面导览', link: '/guide/interface' },
        { text: '工作区与文件', link: '/guide/workspace' },
        { text: '编辑器', link: '/guide/editor' },
        { text: '终端与 Linux 沙箱', link: '/guide/sandbox' }
      ],
      '/concepts/': [
        { text: 'Agent 运行循环', link: '/concepts/agent-loop' },
        { text: '工具系统', link: '/concepts/tools' },
        { text: '模型与保底模式', link: '/concepts/models' },
        { text: '插件系统', link: '/concepts/plugins' }
      ],
      '/deploy/': [
        { text: '本地部署', link: '/deploy/local' },
        { text: 'Fork 后部署到 GitHub Pages', link: '/deploy/fork' }
      ],
      '/': [
        { text: '快速开始', link: '/guide/quickstart' },
        { text: 'FAQ', link: '/faq' },
        { text: '关于与声明', link: '/about' }
      ]
    },
    search: { provider: 'local' },
    outline: { level: [2, 3] },
    footer: {
      message: 'MIT © 2026 Starfield Technology Together (STA) · 含 xigiy 贡献',
      copyright: 'Ha · Harness Anywhere'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/xigiy/ha' }
    ],
    editLink: {
      pattern: 'https://github.com/xigiy/ha/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    }
  }
})
