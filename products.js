const CONFIG = {
  instagram: "",
  season: "natal" // "natal" usa logo-nimbus-natal.webp; "anual" usa logo-nimbus.webp
};

const CHAPTER = { number: "I", title: "Natal Encantado" };
const PRODUCTS = [
  {
    id: "arvore-encantada",
    title: "Árvore Encantada",
    category: "arvores",
    label: "Nome, mensagem e base personalizada",
    placeholder: "Ex.: Dora · Boas Festas",
    description: "Árvore de Natal decorativa com bola suspensa, laço e possibilidade de personalizar a base. Exemplos para famílias, empresas e clínicas.",
    image: "assets/arvore-05.webp",
    previewWidth: 1080,
    previewHeight: 1350,
    imageWidth: 1080,
    photos: [
      "assets/arvore-05.webp", "assets/arvore-02.webp", "assets/arvore-04.webp",
      "assets/arvore-03.webp", "assets/arvore-01.webp", "assets/arvore-07.webp",
      "assets/arvore-08.webp", "assets/arvore-09.webp", "assets/arvore-06.webp"
    ]
  },
  {
    id: "bolas-encantadas",
    title: "Bolas Encantadas",
    category: "bolas",
    label: "Várias cores e nomes",
    placeholder: "Ex.: Ana, Afonso, João",
    description: "Bolas de Natal com nomes personalizados, diferentes desenhos e acabamentos.",
    image: "assets/foto-08.webp",
    preview: "assets/capa-foto-08.webp",
    previewWidth: 600,
    previewHeight: 808,
    imageWidth: 1114,
    swatches: [
      { name: "Dourado", color: "#d6b36a" },
      { name: "Verde", color: "#1f6f4a" },
      { name: "Rosa", color: "#d95b7a" },
      { name: "Branco", color: "#f3efe6" }
    ],
    photos: [
      "assets/foto-08.webp", "assets/foto-02.webp", "assets/foto-04.webp",
      "assets/foto-07.webp", "assets/foto-06.webp", "assets/foto-10.webp",
      "assets/foto-12.webp", "assets/foto-13.webp", "assets/foto-14.webp",
      "assets/foto-01.webp", "assets/foto-05.webp", "assets/foto-15.webp",
      "assets/foto-18.webp"
    ]
  },
  {
    id: "patinhas-magicas",
    title: "Patinhas Mágicas",
    category: "animais",
    label: "Nome na silhueta da patinha",
    placeholder: "Ex.: Bobby, Mike",
    description: "Decorações em formato de pegada com nome personalizado.",
    image: "assets/foto-03.webp",
    preview: "assets/capa-foto-03.webp",
    previewWidth: 600,
    previewHeight: 808,
    imageWidth: 1114,
    photos: ["assets/foto-03.webp", "assets/foto-16.webp"]
  },
  {
    id: "arvore-da-familia",
    title: "Árvore da Família",
    category: "arvores",
    label: "Nomes da família e dos animais",
    placeholder: "Ex.: Tia Graça, Kira, Mike",
    description: "Árvore decorativa com nomes de familiares e animais.",
    image: "assets/foto-11.webp",
    preview: "assets/capa-foto-11.webp",
    previewWidth: 600,
    previewHeight: 808,
    imageWidth: 1114,
    photos: ["assets/foto-11.webp", "assets/foto-09.webp", "assets/foto-17.webp"]
  }
];
