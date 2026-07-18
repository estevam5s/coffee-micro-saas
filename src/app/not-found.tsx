import Link from 'next/link'
export default function NotFound() {
  return (<main className="grid min-h-screen place-items-center bg-[#1a1008] px-6 text-center text-amber-100/80"><div><p className="bg-gradient-to-br from-amber-400 to-amber-600 bg-clip-text text-7xl font-black text-transparent">404</p><h1 className="mt-4 text-2xl font-bold text-white">Página não encontrada</h1><p className="mt-2 text-amber-100/50">A página que você procura não existe ou foi movida.</p><Link href="/" className="mt-8 inline-block rounded-lg bg-amber-600 px-6 py-3 font-medium text-white transition-transform hover:scale-105">Voltar ao início</Link></div></main>)
}
