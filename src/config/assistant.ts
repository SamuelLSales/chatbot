export interface SuggestedQuestion {
  id: string;
  label: string;
  prompt: string;
}

export interface AssistantThemeConfig {
  /** Cor primária no tema claro (botão de enviar, bolha do usuário, destaques) */
  primary: string;
  /** Cor primária hover no tema claro */
  primaryHover: string;
  /** Fundo suave no tema claro */
  primarySoft: string;
  /** Cor primária no tema escuro (azul periwinkle luminoso do Fhemigo) */
  primaryDark: string;
  /** Cor primária hover no tema escuro */
  primaryDarkHover: string;
  /** Cor de destaque secundária (livro do Fhemigo / badges) */
  accent: string;
}

export interface AssistantConfig {
  /** Nome principal exibido no cabeçalho (ex.: Fhemigo) */
  name: string;
  /** Subtítulo exibido ao lado do nome (ex.: Guia do Tasy) */
  subtitle: string;
  /** Título completo da aba do navegador */
  pageTitle: string;
  organization: string;
  /** Caminho da imagem do mascote em /public */
  mascotSrc: string;
  mascotAlt: string;
  welcomeTitle: string;
  welcomeDescription: string;
  inputPlaceholder: string;
  loadingText: string;
  footerText: string;
  apiEndpoint: string;
  storageKeys: {
    sessionId: string;
    conversations: string;
    theme: string;
    unit: string;
    sector: string;
  };
  theme: AssistantThemeConfig;
  suggestedQuestions: SuggestedQuestion[];
}

/**
 * Configuração central do assistente.
 * Altere nome, subtítulo, cores, mascote e perguntas sugeridas aqui.
 */
export const ASSISTANT_CONFIG: AssistantConfig = {
  name: 'Fhemigo',
  subtitle: 'Guia do Tasy',
  pageTitle: 'Fhemigo | Guia do Tasy',
  organization: 'FHEMIG',
  mascotSrc: '/fhemigo.png',
  mascotAlt: 'Mascote Fhemigo consultando manual do Tasy',
  welcomeTitle: 'Como posso ajudar no Tasy?',
  welcomeDescription:
    'Consulte procedimentos, cadastros e manuais operacionais do Tasy na FHEMIG.',
  inputPlaceholder: 'Digite sua dúvida sobre o Tasy...',
  loadingText: 'Consultando base...',
  footerText: 'FHEMIG · Manuais operacionais do Tasy',
  apiEndpoint: '/api/chat',
  storageKeys: {
    sessionId: 'tasy-assistant:session-id',
    conversations: 'tasy-assistant:session-conversations',
    theme: 'tasy-assistant:theme',
    unit: 'tasy-assistant:unit',
    sector: 'tasy-assistant:sector',
  },
  theme: {
    primary: '#2563EB',
    primaryHover: '#1D4ED8',
    primarySoft: '#EAF1FF',
    primaryDark: '#93B4F5',
    primaryDarkHover: '#A9C4F8',
    accent: '#2B9A9E',
  },
  suggestedQuestions: [
    {
      id: 'cadastro-paciente',
      label: 'Cadastro de paciente',
      prompt:
        'Qual é o passo a passo para realizar o cadastro completo de um novo paciente no Tasy e quais campos são obrigatórios?',
    },
    {
      id: 'prescricao-evolucao',
      label: 'Evolução e prescrição no PEP',
      prompt:
        'Como acessar o Prontuário Eletrônico do Paciente (PEP) no Tasy para registrar uma evolução e emitir prescrição?',
    },
    {
      id: 'internacao-aih',
      label: 'Internação e laudo AIH',
      prompt:
        'Qual o caminho de menu e os procedimentos necessários para registrar uma internação e acompanhar o laudo de AIH no Tasy?',
    },
    {
      id: 'perfil-permissao',
      label: 'Perfis e permissões',
      prompt:
        'Como verificar ou solicitar liberação de perfil e permissões de função para um usuário no Tasy?',
    },
  ],
};
