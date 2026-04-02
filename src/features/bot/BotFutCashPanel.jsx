import { Activity } from 'lucide-react'
import { glassPanel, neonGlowGreen } from '../../shared/ui'
import { LiveTradingTerminal } from './LiveTradingTerminal'

export const BotFutCashPanel = ({ appliedCapital, botState, setActiveTab }) => {
  if (appliedCapital > 0) {
    return <LiveTradingTerminal appliedCapital={appliedCapital} botState={botState} />
  }

  return (
    <div className={`${glassPanel} p-5 md:p-8 relative overflow-hidden`}>
      <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-green-500/10 rounded-full blur-3xl"></div>
      <h2 className="text-lg md:text-xl font-bold text-white mb-2 flex items-center gap-2">
        <Activity className="text-green-400" size={20} /> Simulador de Operações
      </h2>
      <p className="text-xs md:text-sm text-gray-400 mb-4 md:max-w-2xl">
        Veja como nosso BOT FutCash distribui o capital alocado no ecossistema para gerar o percentual estimado <span className="text-white font-bold">(1.5% a 5% diário)</span>.
      </p>

      <div className="md:flex md:gap-8 md:items-center">
        <div className="flex-1">
          <div className="w-full h-4 md:h-6 rounded-full bg-gray-800 flex overflow-hidden mb-3">
            <div className="bg-blue-500 h-full" style={{ width: '20%' }}></div>
            <div className="bg-green-500 h-full" style={{ width: '20%' }}></div>
            <div className="bg-orange-500 h-full" style={{ width: '20%' }}></div>
            <div className="bg-purple-500 h-full" style={{ width: '40%' }}></div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:gap-4 text-[10px] md:text-xs text-gray-300 mb-6 md:mb-0">
            <div className="flex items-center gap-2"><div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-blue-500"></div> 20% Reserva Segura</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-green-500"></div> 20% Apostas Esportivas</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-orange-500"></div> 20% Galgos/Cavalos</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-purple-500"></div> 40% Trading Esportivo</div>
          </div>
        </div>
        <div className="md:w-1/3 bg-[#050505]/50 rounded-xl p-4 md:p-6 border border-white/5 flex md:flex-col justify-between items-center md:items-start md:gap-4">
          <div>
            <p className="text-xs md:text-sm text-gray-400">Meta Diária Projetada</p>
            <p className="text-green-400 font-bold text-lg md:text-2xl">+ 1.5% a 5%</p>
          </div>
          <button onClick={() => setActiveTab('pool')} className={`md:w-full bg-gradient-to-r from-green-500 to-green-700 text-white text-xs md:text-sm font-bold py-2 md:py-3 px-4 rounded-lg ${neonGlowGreen} transition-transform hover:scale-105 active:scale-95`}>
            UPGRADE POOL
          </button>
        </div>
      </div>
    </div>
  )
}
