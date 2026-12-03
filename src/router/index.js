import { createRouter, createWebHistory } from 'vue-router'
import EspelhosView from '../views/Espelhos/EspelhosView.vue'
import CriarEspelhoView from '../views/Espelhos/CriarEspelhoView.vue'
import CorrigirEspelhoView from '../views/Espelhos/CorrigirEspelhoView.vue'
import MinhasGuiasView from '../views/Guias/MinhasGuiasView.vue'
import AtendimentoView from '../views/Atendimentos/AtendimentoView.vue'
import LoginView from '../views/Acesso/LoginView.vue'
import EscolherPerfilView from '../views/Acesso/EscolherPerfilView.vue'
import CadastroBeneficiarioView from '../views/Acesso/CadastroBeneficiarioView.vue'
import UsuariosView from '../views/Usuarios/UsuariosView.vue'
import OcsView from '../views/Ocs/OcsView.vue'
import ContratosView from '../views/Contratos/ContratosView.vue'
import AprovacaoView from '../views/Aprovacao/AprovacaoView.vue'
import SolicitacaoView from '../views/Emissao/SolicitacaoView.vue'
import AcompanhamentoView from '../views/Emissao/AcompanhamentoView.vue'
import AprovadasView from '../views/Emissao/AprovadasView.vue'
import AtendimentosOcsView from '../views/Atendimentos/AtendimentosOcsView.vue'
import EspelhosRecebidosView from '../views/Auditoria/EspelhosRecebidosView.vue'
import HistoricoView from '../views/Auditoria/HistoricoView.vue'
import FaturasMensaisView from '../views/Auditoria/FaturasMensaisView.vue'
import { sessao } from '../stores/sessao.js'
import { PERFIS } from '../utils/perfis.js'

function rotaInicial() {
  if (!sessao.token) return '/login'
  if (!sessao.perfilAtivo) return '/escolher-perfil'
  return PERFIS[sessao.perfilAtivo].rotaInicial
}

const routes = [
  { path: '/', redirect: rotaInicial },
  { path: '/login', name: 'login', component: LoginView, meta: { titulo: 'Entrar', publica: true } },
  { path: '/cadastro', name: 'cadastro', component: CadastroBeneficiarioView, meta: { titulo: 'Cadastro', publica: true } },
  { path: '/escolher-perfil', name: 'escolher-perfil', component: EscolherPerfilView, meta: { titulo: 'Escolher perfil' } },

  { path: '/ocs/espelhos', name: 'espelhos', component: EspelhosView, meta: { titulo: 'Espelhos', perfis: ['OCS'] } },
  { path: '/ocs/espelhos/novo', name: 'espelhos-novo', component: CriarEspelhoView, meta: { titulo: 'Novo espelho', perfis: ['OCS'] } },
  { path: '/ocs/espelhos/:id/corrigir', name: 'corrigir-espelho', component: CorrigirEspelhoView, meta: { titulo: 'Corrigir espelho', perfis: ['OCS'] } },
  // Fatura mensal por OCS (substitui a tela antiga de gerar/regerar fatura por espelho).
  { path: '/auditor/faturas', name: 'faturas', component: FaturasMensaisView, meta: { titulo: 'Faturas mensais', perfis: ['AUDITOR'] } },
  { path: '/beneficiario/minhas-guias', name: 'minhas-guias', component: MinhasGuiasView, meta: { titulo: 'Minhas guias', perfis: ['BENEFICIARIO'] } },
  { path: '/ocs/atendimento-qr', name: 'atendimento', component: AtendimentoView, meta: { titulo: 'Baixa por QR', perfis: ['OCS'] } },

  { path: '/chefe/aprovacao', name: 'aprovacao-chefe', component: AprovacaoView, meta: { titulo: 'Pré-guias para aprovar', perfis: ['CHEFE'] } },
  { path: '/medico/aprovacao', name: 'aprovacao-medico', component: AprovacaoView, meta: { titulo: 'Pré-guias para aprovar', perfis: ['MEDICO'] } },
  { path: '/chefe/usuarios', name: 'usuarios', component: UsuariosView, meta: { titulo: 'Usuários e perfis', perfis: ['CHEFE'] } },
  { path: '/chefe/ocs', name: 'ocs', component: OcsView, meta: { titulo: 'OCS credenciadas', perfis: ['CHEFE'] } },
  { path: '/chefe/contratos', name: 'contratos', component: ContratosView, meta: { titulo: 'Contratos', perfis: ['CHEFE'] } },
  { path: '/emissor/pre-guias/nova', name: 'criar-pre-guia', component: SolicitacaoView, meta: { titulo: 'Criar pré-guia', perfis: ['EMISSOR'] } },
  { path: '/emissor/pre-guias/:id/editar', name: 'editar-pre-guia', component: SolicitacaoView, meta: { titulo: 'Editar pré-guia', perfis: ['EMISSOR'] } },
  { path: '/emissor/acompanhamento', name: 'acompanhamento', component: AcompanhamentoView, meta: { titulo: 'Acompanhamento', perfis: ['EMISSOR'] } },
  { path: '/emissor/aprovadas', name: 'aprovadas', component: AprovadasView, meta: { titulo: 'Aprovadas', perfis: ['EMISSOR'] } },
  { path: '/ocs/atendimentos', name: 'atendimentos-ocs', component: AtendimentosOcsView, meta: { titulo: 'Atendimentos', perfis: ['OCS'] } },
  { path: '/auditor/espelhos', name: 'espelhos-recebidos', component: EspelhosRecebidosView, meta: { titulo: 'Espelhos recebidos', perfis: ['AUDITOR'] } },
  { path: '/auditor/historico', name: 'historico', component: HistoricoView, meta: { titulo: 'Histórico', perfis: ['AUDITOR'] } },

  { path: '/:caminho(.*)*', redirect: rotaInicial }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(to => {
  if (to.meta.publica) {
    return sessao.token && sessao.perfilAtivo ? rotaInicial() : true
  }
  if (!sessao.token) {
    return { name: 'login', query: { voltar: to.fullPath } }
  }
  if (!sessao.perfilAtivo) {
    return to.name === 'escolher-perfil' ? true : { name: 'escolher-perfil' }
  }
  if (to.meta.perfis && !to.meta.perfis.includes(sessao.perfilAtivo)) {
    return rotaInicial()
  }
  return true
})

// Título da aba: perfil (ou nome da clínica) e a tela, para várias abas abertas lado a lado.
function perfilNaAba() {
  if (!sessao.perfilAtivo) return ''
  if (sessao.perfilAtivo === 'OCS' && sessao.usuario?.nome?.includes(' · ')) {
    return sessao.usuario.nome.split(' · ').slice(1).join(' · ')
  }
  const primeiroNome = sessao.usuario?.nome?.split(' ')[0]
  const rotulo = PERFIS[sessao.perfilAtivo].rotulo
  return primeiroNome ? `${rotulo} ${primeiroNome}` : rotulo
}

router.afterEach(to => {
  const partes = [perfilNaAba(), to.meta.titulo].filter(Boolean)
  document.title = partes.length ? `${partes.join(' · ')} | FUSEx Integra` : 'FUSEx Integra'
})

export default router