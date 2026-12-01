/* Configuração do telão e da testeira. Edite só os valores entre aspas e números; mantenha vírgulas e chaves.
   Depois de salvar, as telas pegam a mudança sozinhas (no site em até 5 min; abrindo do disco, ao recarregar com F5). */
window.FX_CONFIG = {
  "_leia": "Configuração do telão e da testeira v2. Caminhos de imagem são relativos à raiz do repositório. Datas no formato 2026-11-23T00:00:00-03:00. tema: claro ou escuro. dados: endereço de onde vêm agenda.json, overrides.json e live.json (o site do GitHub que o calendário atualiza). agenda_url: link do Apps Script que lê o Google Agenda ao vivo (ver LEIA-ME); se vazio ou fora do ar, usa o agenda.json. agenda_seg: de quantos em quantos segundos as telas buscam a agenda. Parceiros: escala aumenta ou diminui o tamanho óptico (1 = padrão), pos é o canto superior esquerdo do logo em % da área livre do telão [x, y], logo_testeira troca o arquivo só na testeira. Na assinatura do destaque, \"|\" separa sobretítulo, itálico grande e a linha do FC27 no telão; na testeira vira uma frase só. Ao fim de cada volta passa a vinheta 'Bem-vindo ao FXW7M' (boas_vindas; ativo false desliga) e, logo depois, UM destaque ativo; havendo mais de um, eles revezam a cada volta, na ordem desta lista. Destaque tipo arte: imagem pronta, 1920x1080 no telão e 2340x208 na testeira, em v2/img/destaques/.",
  "tema": "escuro",
  "dados": "https://eduardoakira-gif.github.io/telao/",
  "agenda_url": "",
  "agenda_seg": 180,
  "local": {
    "nome": "Lapa, São Paulo",
    "curto": "Lapa · SP",
    "lat": -23.5226,
    "lon": -46.7036
  },
  "times_por_modalidade": {
    "Kings League": "Fluxo FC"
  },
  "escudos": {
    "Kings League": "logos/times/kl-fluxo-fc.png"
  },
  "fotos": {
    "Valorant": [
      "boas-vindas/img/jzz.jpg",
      "boas-vindas/img/mazin.jpg",
      "boas-vindas/img/palla.jpg"
    ]
  },
  "rotacao_seg": {
    "jogo": 16,
    "agenda": 12,
    "tempo": 12,
    "frase": 11,
    "parceiros": 9
  },
  "rotacao_seg_testeira": {
    "jogo": 14,
    "agenda": 11,
    "tempo": 10,
    "frase": 11,
    "parceiros": 8
  },
  "parceiros": [
    {
      "nome": "Banco do Brasil",
      "logo": "logos/patrocinadores/banco-do-brasil-v.svg",
      "logo_testeira": "logos/patrocinadores/01-banco-do-brasil.png",
      "escala": 1.9,
      "pos": [
        3.2,
        0
      ]
    },
    {
      "nome": "ASICS",
      "logo": "logos/patrocinadores/asics.svg",
      "escala": 1.6,
      "pos": [
        64.7,
        1.5
      ]
    },
    {
      "nome": "Serpro",
      "logo": "logos/patrocinadores/serpro.svg",
      "pos": [
        32.3,
        25
      ]
    },
    {
      "nome": "BB Consórcios",
      "logo": "logos/patrocinadores/02-bb-consorcios.png",
      "escala": 0.85,
      "pos": [
        3.2,
        44
      ]
    },
    {
      "nome": "realme",
      "logo": "logos/patrocinadores/realme.svg",
      "pos": [
        64.7,
        38
      ],
      "escala": 0.62
    },
    {
      "nome": "Redragon",
      "logo": "logos/patrocinadores/08-redragon.png",
      "pos": [
        32.3,
        62
      ]
    },
    {
      "nome": "Rehidrat",
      "logo": "logos/patrocinadores/rehidrat.png",
      "pos": [
        3.2,
        85
      ]
    },
    {
      "nome": "Fluxo ON",
      "logo": "logos/patrocinadores/07-fluxo-on.png",
      "escala": 0.7,
      "pos": [
        64.7,
        87
      ]
    }
  ],
  "boas_vindas": {
    "ativo": true,
    "duracao_seg": 9,
    "marca": "FXW7M",
    "rodape": "Office Lapa · São Paulo",
    "idiomas": [
      "Bem-vindo ao",
      "Welcome to",
      "Bienvenido a",
      "Bienvenue chez",
      "Benvenuti da",
      "Willkommen bei",
      "Bem-vindo ao"
    ]
  },
  "destaques": [
    {
      "id": "ffws-bicampeao",
      "tipo": "arte",
      "ativo": true,
      "ativo_de": "2026-12-01T00:00:00-03:00",
      "ativo_ate": "2026-12-31T23:59:00-03:00",
      "duracao_seg": 12,
      "imagens": {
        "telao": "v2/img/destaques/ffws-bicampeao-telao.jpg",
        "testeira": "v2/img/destaques/ffws-bicampeao-testeira.jpg"
      }
    },
    {
      "id": "pink-lotus",
      "ativo": true,
      "ativo_de": "2026-11-23T00:00:00-03:00",
      "ativo_ate": "2026-12-07T23:59:00-03:00",
      "a_cada_ciclos": 1,
      "duracao_seg": 8,
      "pasta": "v2/img/pink-lotus/",
      "assinatura": "Já disponível|gratuitamente|no FC27",
      "linha": "Kit FXW7M · EAFC 27",
      "canto_topo": "Segue o [Fluxo]",
      "canto_base": "Segue → [FX26]",
      "fotos": {
        "telao": [
          {
            "src": "v2/img/pink-lotus/foto-grupo-telao.jpg",
            "pos": "0% 30%"
          }
        ],
        "testeira": [
          {
            "src": "v2/img/pink-lotus/t-grupo.jpg",
            "w": 400
          },
          {
            "src": "v2/img/pink-lotus/t-jersey.jpg",
            "w": 200
          },
          {
            "src": "v2/img/pink-lotus/t-escudo.jpg",
            "w": 200
          },
          {
            "src": "v2/img/pink-lotus/t-jogador.jpg",
            "w": 200
          }
        ]
      }
    }
  ]
};
