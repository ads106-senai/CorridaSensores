import { Question, CarType } from './types';

export const CAR_COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f97316', // Orange
];

export const CAR_TYPES_DATA = [
  { id: CarType.HATCH, label: 'Hatch', color: 'bg-blue-500' },
  { id: CarType.SEDAN, label: 'Sedan', color: 'bg-gray-500' },
  { id: CarType.SUV, label: 'SUV', color: 'bg-green-600' },
  { id: CarType.PICKUP, label: 'Picape', color: 'bg-yellow-600' },
  { id: CarType.LUXURY, label: 'Luxo', color: 'bg-purple-600' },
];

export const DEFAULT_QUESTIONS: Question[] = [
  {
    "id": "q1",
    "text": "Havendo necessidade de detectar metais sem contato físico, qual sensor deve ser utilizado?",
    "explanation": "Sensores indutivos geram um campo eletromagnético que é perturbado por metais.",
    "alternatives": [
      { "id": "a", "text": "Sensor Indutivo", "isCorrect": true },
      { "id": "b", "text": "Sensor Capacitivo", "isCorrect": false },
      { "id": "c", "text": "Sensor Óptico", "isCorrect": false },
      { "id": "d", "text": "Sensor de Cheiro de Ferrugem", "isCorrect": false }
    ]
  },
  {
    "id": "q2",
    "text": "Para detectar o nível de água dentro de um tanque plástico (não metálico), qual o sensor mais indicado?",
    "explanation": "Sensores capacitivos podem detectar materiais não metálicos e líquidos através de paredes finas.",
    "alternatives": [
      { "id": "a", "text": "Sensor Capacitivo", "isCorrect": true },
      { "id": "b", "text": "Sensor Indutivo", "isCorrect": false },
      { "id": "c", "text": "Fim de Curso Mecânico", "isCorrect": false },
      { "id": "d", "text": "Vara de Pesca", "isCorrect": false }
    ]
  },
  {
    "id": "q3",
    "text": "Qual sensor utiliza um feixe de luz para detecção?",
    "explanation": "Sensores fotoelétricos usam emissão e recepção de luz (infravermelha ou visível).",
    "alternatives": [
      { "id": "a", "text": "Sensor Fotoelétrico", "isCorrect": true },
      { "id": "b", "text": "Sensor Ultrassônico", "isCorrect": false },
      { "id": "c", "text": "Sensor Magnético", "isCorrect": false },
      { "id": "d", "text": "Sensor de Vagalumes", "isCorrect": false }
    ]
  },
  {
    "id": "q4",
    "text": "Qual o princípio de funcionamento de um sensor ultrassônico?",
    "explanation": "Ele emite ondas sonoras de alta frequência e mede o tempo do eco para calcular a distância.",
    "alternatives": [
      { "id": "a", "text": "Emissão de ondas sonoras de alta frequência", "isCorrect": true },
      { "id": "b", "text": "Variação de campo magnético", "isCorrect": false },
      { "id": "c", "text": "Interrupção de feixe de luz", "isCorrect": false },
      { "id": "d", "text": "Gritos bem altos", "isCorrect": false }
    ]
  },
  {
    "id": "q5",
    "text": "O que caracteriza um sensor do tipo 'Fim de Curso' (Eletromecânico)?",
    "explanation": "É a diferença de contato físico direto para acionar um interruptor mecânico.",
    "alternatives": [
      { "id": "a", "text": "Necessita contato físico para acionamento", "isCorrect": true },
      { "id": "b", "text": "Funciona por magnetismo", "isCorrect": false },
      { "id": "c", "text": "Detecta cor", "isCorrect": false },
      { "id": "d", "text": "Adivinha quando a peça chega", "isCorrect": false }
    ]
  },
  {
    "id": "q6",
    "text": "Sensores magnéticos são frequentemente usados com qual componente auxiliar?",
    "explanation": "Eles detectam o campo magnético gerado por um ímã permanente acoplado ao objeto móvel.",
    "alternatives": [
      { "id": "a", "text": "Ímã permanente", "isCorrect": true },
      { "id": "b", "text": "Espelho refletor", "isCorrect": false },
      { "id": "c", "text": "Emissor laser", "isCorrect": false },
      { "id": "d", "text": "Bússola quebrada", "isCorrect": false }
    ]
  },
  {
    "id": "q7",
    "text": "Qual configuração de sensor fotoelétrico utiliza um espelho prismático?",
    "explanation": "No sistema retrorreflexivo, o emissor e receptor estão no mesmo corpo e usam um espelho para retornar o feixe.",
    "alternatives": [
      { "id": "a", "text": "Retrorreflexivo", "isCorrect": true },
      { "id": "b", "text": "Barreira (Thru-beam)", "isCorrect": false },
      { "id": "c", "text": "Difuso", "isCorrect": false },
      { "id": "d", "text": "Retrovisor de Carro", "isCorrect": false }
    ]
  },
  {
    "id": "q8",
    "text": "O que é 'Histerese' em sensores de proximidade?",
    "explanation": "É a diferença entre o ponto de acionamento (quando o objeto se aproxima) e o ponto de desacionamento (quando se afasta).",
    "alternatives": [
      { "id": "a", "text": "Diferença entre ponto de ligar e desligar", "isCorrect": true },
      { "id": "b", "text": "Tempo de resposta do sensor", "isCorrect": false },
      { "id": "c", "text": "Corrente máxima de saída", "isCorrect": false },
      { "id": "d", "text": "Quando o sensor fica estressado", "isCorrect": false }
    ]
  },
  {
    "id": "q9",
    "text": "Em sensores ultrassônicos, o que é a 'Zona Morta'?",
    "explanation": "É a região muito próxima à face do sensor onde a detecção não é confiável ou possível.",
    "alternatives": [
      { "id": "a", "text": "Área muito próxima ao sensor sem detecção", "isCorrect": true },
      { "id": "b", "text": "Área onde o sensor queima", "isCorrect": false },
      { "id": "c", "text": "Distância máxima de alcance", "isCorrect": false },
      { "id": "d", "text": "Lugar onde fantasmas vivem", "isCorrect": false }
    ]
  },
  {
    "id": "q10",
    "text": "Qual a principal vantagem dos sensores fotoelétricos sobre os indutivos?",
    "explanation": "Sensores fotoelétricos possuem alcances de detecção muito maiores, podendo chegar a dezenas de metros.",
    "alternatives": [
      { "id": "a", "text": "Maior alcance de detecção", "isCorrect": true },
      { "id": "b", "text": "Maior robustez a sujeira", "isCorrect": false },
      { "id": "c", "text": "Menor custo", "isCorrect": false },
      { "id": "d", "text": "São mais bonitos", "isCorrect": false }
    ]
  },
  {
    "id": "q11",
    "text": "Sensores indutivos 'Não Faceados' (Non-flush) possuem qual característica?",
    "explanation": "Eles precisam de uma área livre de metal ao redor da face sensora, mas geralmente tem maior alcance.",
    "alternatives": [
      { "id": "a", "text": "Maior alcance, mas exigem espaço lateral livre", "isCorrect": true },
      { "id": "b", "text": "Podem ser montados rentes ao metal", "isCorrect": false },
      { "id": "c", "text": "Detectam plástico", "isCorrect": false },
      { "id": "d", "text": "Não tem cara", "isCorrect": false }
    ]
  },
  {
    "id": "q12",
    "text": "Para contar garrafas transparentes em uma esteira, qual sensor é desafiador usar?",
    "explanation": "Sensores fotoelétricos comuns podem atravessar o vidro transparente sem detectar; requer modelos específicos para transparentes.",
    "alternatives": [
      { "id": "a", "text": "Fotoelétrico comum (Barreira)", "isCorrect": true },
      { "id": "b", "text": "Ultrassônico", "isCorrect": false },
      { "id": "c", "text": "Capacitivo", "isCorrect": false },
      { "id": "d", "text": "Um funcionário com ábaco", "isCorrect": false }
    ]
  },
  {
    "id": "q13",
    "text": "A configuração 'Dark On' em um sensor fotoelétrico significa que:",
    "explanation": "A saída do sensor é ativada quando o receptor NÃO recebe luz (feixe interrompido).",
    "alternatives": [
      { "id": "a", "text": "Ativa quando o feixe de luz é interrompido", "isCorrect": true },
      { "id": "b", "text": "Ativa quando recebe luz", "isCorrect": false },
      { "id": "c", "text": "Só funciona no escuro total", "isCorrect": false },
      { "id": "d", "text": "O sensor prefere a noite", "isCorrect": false }
    ]
  },
  {
    "id": "q14",
    "text": "Qual sensor seria adequado para detectar a posição de um pistão pneumático com êmbolo magnético?",
    "explanation": "Sensores magnéticos (Reed Switch ou Efeito Hall) são montados externamente no cilindro para detectar o êmbolo.",
    "alternatives": [
      { "id": "a", "text": "Sensor Magnético", "isCorrect": true },
      { "id": "b", "text": "Sensor Indutivo", "isCorrect": false },
      { "id": "c", "text": "Sensor Fotoelétrico", "isCorrect": false },
      { "id": "d", "text": "Raio X", "isCorrect": false }
    ]
  },
  {
    "id": "q15",
    "text": "Qual a função de um Encoder rotativo em automação?",
    "explanation": "Converter movimento angular em pulsos elétricos para medir posição, velocidade ou direção.",
    "alternatives": [
      { "id": "a", "text": "Medir rotação e posição angular", "isCorrect": true },
      { "id": "b", "text": "Detectar metais ferrosos", "isCorrect": false },
      { "id": "c", "text": "Medir temperatura do motor", "isCorrect": false },
      { "id": "d", "text": "Tocar música", "isCorrect": false }
    ]
  }
];