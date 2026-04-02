import { ChevronRight, Zap, Headphones } from 'lucide-react'
import { glassPanel } from '../../shared/ui'

export const SupportView = ({ onBack }) => (
  <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
    <div className="md:max-w-4xl md:mx-auto">
      <button onClick={onBack} className="text-purple-400 hover:text-purple-300 text-sm md:text-base flex items-center mb-4 md:mb-8 transition"><ChevronRight className="rotate-180" size={18} /> Voltar</button>
      <div className="text-center mb-8 md:mb-12">
        <h2 className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Central de Ajuda</h2>
        <p className="text-sm md:text-base text-gray-400 mt-2">Como podemos te ajudar hoje?</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4 md:gap-8">
        <div className={`${glassPanel} p-6 md:p-8 flex flex-col items-center text-center border-blue-500/30 hover:bg-white/5 transition-all hover:-translate-y-1 cursor-pointer group`} onClick={() => alert('Simulação: Abrindo janela de Chat com Inteligência Artificial FutCash...')}>
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(59,130,246,0.2)] group-hover:scale-110 transition-transform">
            <Zap size={32} className="text-blue-400" />
          </div>
          <h3 className="font-bold text-white text-lg md:text-xl">Suporte IA Inteligente</h3>
          <p className="text-xs md:text-sm text-gray-400 mt-3 mb-8">Respostas instantâneas e sem fila sobre depósitos, saques, pools de investimento e regras da rede.</p>
          <button className="w-full py-4 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/50 font-bold text-sm md:text-base transition-colors group-hover:bg-blue-600 group-hover:text-white">INICIAR CHAT (IA)</button>
        </div>
        <div className={`${glassPanel} p-6 md:p-8 flex flex-col items-center text-center border-green-500/30 hover:bg-white/5 transition-all hover:-translate-y-1 cursor-pointer group`} onClick={() => alert('Você será redirecionado para o Grupo Oficial do Telegram e seu ticket humano será criado.')}>
          <div className="relative mb-6">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.2)] group-hover:scale-110 transition-transform">
              <Headphones size={32} className="text-green-400" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-4 w-4 md:h-5 md:w-5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 md:h-5 md:w-5 bg-green-500 border-2 border-[#0a0a0a]"></span>
            </span>
          </div>
          <h3 className="font-bold text-white text-lg md:text-xl">Atendente Humano</h3>
          <p className="text-xs md:text-sm text-gray-400 mt-3 mb-8">Fale diretamente com nossa equipe de especialistas. <br /><span className="text-green-400 font-bold mt-1 inline-block">Status: Online</span> (3 na fila)</p>
          <button className="w-full py-4 rounded-xl bg-green-600/20 text-green-400 border border-green-500/50 font-bold text-sm md:text-base transition-colors group-hover:bg-green-600 group-hover:text-white">FALAR COM SUPORTE</button>
        </div>
      </div>
    </div>
  </div>
)
