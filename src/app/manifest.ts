import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Côra — Gestão inteligente para cafeterias', short_name: 'Côra', description: 'PDV, estoque, fichas técnicas e financeiro para cafeterias — num só sistema.', start_url: '/', display: 'standalone', background_color: '#1a1008', theme_color: '#b45309', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }] }
}
