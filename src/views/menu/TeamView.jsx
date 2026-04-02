import { useState } from 'react'
import { ChevronRight, Trophy, Users, Download, Activity, Gamepad2 } from 'lucide-react'
import { glassPanel } from '../../shared/ui'

export const TeamView = ({ onBack }) => {
  const [teamTab, setTeamTab] = useState('dashboard')
  const careerPoints = 15450
  const nextGoal = 30000
  const progressPct = (careerPoints / nextGoal) * 100

  return (
    <div className="space-y-4 md:space-y-6 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
      <div className="md:max-w-4xl md:mx-auto">
        <button onClick={onBack} className="text-purple-400 hover:text-purple-300 text-sm md:text-base flex items-center mb-4 md:mb-6 transition"><ChevronRight className="rotate-180" size={18} /> Voltar</button>
        <div className="flex justify-between items-end mb-6 md:mb-8">
          <h2 className="text-xl md:text-3xl font-bold text-white">Minha Equipe</h2>
          <div className="flex bg-[#050505] p-1 rounded-lg border border-white/5">
            <button onClick={() => setTeamTab('dashboard')} className={`px-4 py-1.5 text-xs md:text-sm rounded-md transition-colors ${teamTab === 'dashboard' ? 'bg-purple-600 text-white font-bold' : 'text-gray-400 hover:text-white'}`}>Rede</button>
            <button onClick={() => setTeamTab('regras')} className={`px-4 py-1.5 text-xs md:text-sm rounded-md transition-colors ${teamTab === 'regras' ? 'bg-green-600 text-white font-bold' : 'text-gray-400 hover:text-white'}`}>Comissões</button>
          </div>
        </div>

        {teamTab === 'dashboard' ? (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-3 gap-2 md:gap-6">
              <div className={`${glassPanel} p-4 md:p-6 text-center shadow-[0_0_15px_rgba(168,85,247,0.1)] border-purple-500/30`}>
                <p className="text-[10px] md:text-sm text-gray-400 mb-1">Total</p>
                <p className="text-lg md:text-3xl font-bold text-white">124</p>
              </div>
              <div className={`${glassPanel} p-4 md:p-6 text-center border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.15)]`}>
                <p className="text-[10px] md:text-sm text-gray-400 mb-1">Ativos</p>
                <p className="text-lg md:text-3xl font-bold text-green-400">42</p>
              </div>
              <div className={`${glassPanel} p-4 md:p-6 text-center border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]`}>
                <p className="text-[10px] md:text-sm text-gray-400 mb-1">Inativos</p>
                <p className="text-lg md:text-3xl font-bold text-red-400">82</p>
              </div>
            </div>

            <div className={`${glassPanel} p-5 md:p-8 border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.15)] relative overflow-hidden`}>
              <div className="absolute -right-4 -top-4 opacity-10"><Trophy size={120} className="text-yellow-500" /></div>
              <h3 className="text-sm md:text-lg font-bold text-yellow-400 mb-1 flex items-center gap-2"><Trophy size={18} /> Metas de Carreira (Mensal)</h3>
              <p className="text-[10px] md:text-xs text-gray-400 mb-4">1 Ponto = $1 de Aplicação (Diretos 100% / Indiretos 50%)</p>
              <div className="mb-2 flex justify-between items-end">
                <div>
                  <p className="text-xs text-white">Próximo Nível: <span className="font-bold text-yellow-400">N1</span></p>
                  <p className="text-[10px] text-green-400 font-bold">+ $300 de Prêmio</p>
                </div>
                <div className="text-right">
                  <p className="text-sm md:text-base font-black text-white">{careerPoints.toLocaleString()} <span className="text-[10px] text-gray-400 font-normal">/ {nextGoal.toLocaleString()} Pts</span></p>
                </div>
              </div>
              <div className="w-full h-3 md:h-4 bg-gray-900 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full relative" style={{ width: `${progressPct}%` }}><div className="absolute inset-0 bg-white/20 animate-pulse"></div></div>
              </div>
            </div>

            <div className={`${glassPanel} p-5 md:p-8`}>
              <h3 className="text-sm md:text-lg font-bold text-gray-300 mb-4 border-b border-gray-800 pb-3 flex items-center gap-2"><Users size={18} className="text-purple-400" /> Explorador de Equipe</h3>
              <input type="text" placeholder="Buscar usuário (@username)..." className="w-full bg-[#050505] border border-gray-800 rounded-xl p-3 md:p-4 text-white focus:border-purple-500 outline-none mb-6 text-sm" />
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-[#050505] p-3 rounded-lg border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center text-green-400 font-bold text-xs">A</div>
                    <div>
                      <p className="text-sm text-white font-bold">@alex_trader</p>
                      <p className="text-[10px] text-gray-500">Nível 1 • 5 diretos</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded">ATIVO</span>
                </div>
                <div className="flex justify-between items-center bg-[#050505] p-3 rounded-lg border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400 font-bold text-xs">M</div>
                    <div>
                      <p className="text-sm text-white font-bold">@maria_invest</p>
                      <p className="text-[10px] text-gray-500">Nível 1 • 0 diretos</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded">INATIVO</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 md:space-y-6 animate-slideUp">
            <div className={`${glassPanel} p-5 border-blue-500/30`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-500/20 rounded-lg"><Download size={20} className="text-blue-400" /></div>
                <div>
                  <h3 className="font-bold text-white">Bônus de Indicação (12%)</h3>
                  <p className="text-[10px] md:text-xs text-gray-400">Pago instantaneamente (em USD) sobre ativações reais na Pool.</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N1</span><span className="font-bold text-blue-400">8.0%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N2</span><span className="font-bold text-blue-400">1.0%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N3</span><span className="font-bold text-blue-400">1.0%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N4</span><span className="font-bold text-blue-400">0.5%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N5</span><span className="font-bold text-blue-400">0.5%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N6</span><span className="font-bold text-blue-400">0.5%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N7</span><span className="font-bold text-blue-400">0.5%</span></div>
              </div>
            </div>

            <div className={`${glassPanel} p-5 border-green-500/30`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-500/20 rounded-lg"><Activity size={20} className="text-green-400" /></div>
                <div>
                  <h3 className="font-bold text-white">Residual da Pool (Lucro Diário)</h3>
                  <p className="text-[10px] md:text-xs text-gray-400">Ganhe uma porcentagem sobre o ROI diário gerado pela sua equipe.</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N1</span><span className="font-bold text-green-400">20%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N2</span><span className="font-bold text-green-400">10%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N3</span><span className="font-bold text-green-400">5%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N4 a N5</span><span className="font-bold text-green-400">5%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N6</span><span className="font-bold text-green-400">3%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N7</span><span className="font-bold text-green-400">2%</span></div>
              </div>
            </div>

            <div className={`${glassPanel} p-5 border-purple-500/30`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg"><Gamepad2 size={20} className="text-purple-400" /></div>
                <div>
                  <h3 className="font-bold text-white">PvP Arena Unilevel</h3>
                  <p className="text-[10px] md:text-xs text-gray-400">10% de toda aposta no Game vai para a rede. Veja a sua fatia:</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N1</span><span className="font-bold text-purple-400">30%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N2</span><span className="font-bold text-purple-400">20%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N3</span><span className="font-bold text-purple-400">10%</span></div>
                <div className="bg-[#050505] p-2 rounded border border-white/5 flex justify-between"><span className="text-gray-400">N4 a N7</span><span className="font-bold text-purple-400">5%</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
