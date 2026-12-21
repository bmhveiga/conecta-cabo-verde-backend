import type { PreviewListing, ListingPreviewId } from "./modules";

type PreviewPageData = {
  title: string;
  headline: string;
  description: string;
  notice: string;
  listingsTitle: string;
  searchPlaceholder: string;
  locationLabel?: string;
  emptyMessage: string;
  steps: { title: string; description: string }[];
  listings: PreviewListing[];
};

export const modulePreviews: Record<ListingPreviewId, PreviewPageData> = {
  experiencias: {
    title: "Experiências",
    headline: "Viva Cabo Verde com quem o conhece.",
    description: "Partilhe momentos autênticos com pessoas locais. Descubra cultura, sabores, natureza e novas formas de viver as ilhas.",
    notice: "Atividades fictícias para explorar o conceito. Reservas, pagamentos e calendário ainda não estão disponíveis.",
    listingsTitle: "Experiências para descobrir",
    searchPlaceholder: "Ex.: cachupa, capoeira, caminhada",
    locationLabel: "Ilha",
    emptyMessage: "Não há exemplos com estes filtros.",
    steps: [
      { title: "Descobrir", description: "Escolher atividades pela ilha, interesse e duração." },
      { title: "Conhecer o anfitrião", description: "Consultar o perfil e as informações da experiência." },
      { title: "Participar", description: "No futuro, reservar uma data e encontrar o anfitrião." }
    ],
    listings: [
      { id: "capoeira", title: "Uma tarde de capoeira", category: "Cultura e movimento", location: "Santiago", detail: "2 horas · Praia", description: "Aprenda os primeiros movimentos e participe numa roda com praticantes locais.", price: "1 500 CVE / pessoa", image: "/images/previews/experiencias/capoeira.jpg" },
      { id: "cachupa", title: "Cozinhar cachupa em família", category: "Gastronomia", location: "Santiago", detail: "3 horas · Assomada", description: "Prepare a cachupa e partilhe a refeição numa cozinha cabo-verdiana.", price: "2 000 CVE / pessoa", image: "/images/previews/experiencias/cachupa.jpg" },
      { id: "pesca", title: "Pesca com um pescador local", category: "Mar e aventura", location: "São Vicente", detail: "3 horas · Mindelo", description: "Conheça o mar e as tradições de pesca com um anfitrião da ilha.", price: "3 000 CVE / pessoa", image: "/images/previews/experiencias/pesca.jpg" },
      { id: "fogo", title: "Caminhada pelas paisagens do Fogo", category: "Natureza", location: "Fogo", detail: "4 horas · São Filipe", description: "Explore trilhos, paisagens vulcânicas e vistas sobre a ilha.", price: "3 500 CVE / pessoa", image: "/images/previews/experiencias/fogo.jpg" },
      { id: "pintura", title: "Ateliê de pintura", category: "Artes e criatividade", location: "São Vicente", detail: "2 horas · Mindelo", description: "Pinte com um artista local e leve para casa uma criação sua.", price: "1 800 CVE / pessoa", image: "/images/previews/experiencias/pintura.jpg" },
      { id: "musica", title: "Ritmos e música das ilhas", category: "Cultura e movimento", location: "Santo Antão", detail: "90 minutos · Porto Novo", description: "Descubra instrumentos e ritmos numa sessão musical descontraída.", price: "1 200 CVE / pessoa", image: "/images/previews/experiencias/musica.jpg" },
    ],
  },
  "escola-digital": {
    title: "Escola Digital",
    headline: "Conhecimento local. Novas possibilidades.",
    description: "Cursos online criados por formadores, profissionais e empreendedores. Aprenda ao seu ritmo ou transforme o seu conhecimento num curso.",
    notice: "Cursos fictícios para visualizar a futura escola. Inscrições, vídeos, certificados e vendas ainda não estão disponíveis.",
    listingsTitle: "Cursos para aprender ao seu ritmo",
    searchPlaceholder: "Ex.: informática, fotografia, inglês",
    emptyMessage: "Não há cursos de exemplo com estes filtros.",
    steps: [
      { title: "Escolher um curso", description: "Explorar temas, programa, nível e formador." },
      { title: "Aprender online", description: "No futuro, aceder às aulas em vídeo e ao material do curso." },
      { title: "Partilhar conhecimento", description: "Os formadores poderão criar e vender os seus próprios cursos." }
    ],
    listings: [
      { id: "negocio", title: "Como começar um pequeno negócio", category: "Empreendedorismo", location: "Online", detail: "Iniciação · 4 horas", description: "Organize a sua ideia, custos, clientes e próximos passos.", price: "2 500 CVE", image: "/images/previews/escola-digital/negocio.jpg" },
      { id: "fotografia", title: "Fotografia para pequenos negócios", category: "Criatividade", location: "Online", detail: "Iniciação · 3 horas", description: "Aprenda a criar imagens que valorizam os seus produtos e serviços.", price: "1 800 CVE", image: "/images/previews/escola-digital/fotografia.jpg" },
      { id: "informatica", title: "Informática prática para o dia a dia", category: "Tecnologia", location: "Online", detail: "Iniciação · 6 horas", description: "Compreenda computadores, ficheiros, internet e ferramentas digitais.", price: "3 000 CVE", image: "/images/previews/escola-digital/informatica.jpg" },
      { id: "ingles", title: "Inglês para o atendimento", category: "Línguas", location: "Online", detail: "Iniciação · 5 horas", description: "Aprenda vocabulário e expressões úteis para trabalhar com clientes.", price: "2 200 CVE", image: "/images/previews/escola-digital/ingles.jpg" },
      { id: "costura", title: "Costura e confeção: primeiros passos", category: "Artes e ofícios", location: "Online", detail: "Iniciação · 4 horas", description: "Conheça técnicas básicas de costura e arranjos de roupa.", price: "2 000 CVE", image: "/images/previews/escola-digital/costura.jpg" },
      { id: "culinaria", title: "Culinária cabo-verdiana em casa", category: "Gastronomia", location: "Online", detail: "Todos os níveis · 3 horas", description: "Prepare receitas inspiradas nos sabores e tradições das ilhas.", price: "1 500 CVE", image: "/images/previews/escola-digital/culinaria.jpg" },
    ],
  },
  mercado: {
    title: "Mercado",
    headline: "Compra e venda perto de si.",
    description: "Encontre artigos em segunda mão, produtos artesanais e oportunidades locais. Dê uma nova vida aos objetos e descubra o que a sua comunidade tem para oferecer.",
    notice: "Anúncios fictícios para visualizar o futuro mercado. Publicação de anúncios, contacto e transações ainda não estão disponíveis.",
    listingsTitle: "Artigos à venda na comunidade",
    searchPlaceholder: "Ex.: bicicleta, móveis, computador",
    locationLabel: "Ilha",
    emptyMessage: "Não há artigos de exemplo com estes filtros.",
    steps: [
      { title: "Encontrar artigos", description: "Pesquisar por categoria, localização e condição." },
      { title: "Contactar o vendedor", description: "No futuro, combinar as condições e a entrega diretamente." },
      { title: "Publicar um anúncio", description: "Dar a conhecer artigos que já não utiliza ou produtos que cria." }
    ],
    listings: [
      { id: "bicicleta", title: "Bicicleta de passeio", category: "Desporto e lazer", location: "Santiago", detail: "Usado · Bom estado", description: "Bicicleta para deslocações diárias e passeios.", price: "12 000 CVE", image: "/images/previews/mercado/bicicleta.jpg" },
      { id: "mesa", title: "Mesa de jantar com quatro cadeiras", category: "Casa e móveis", location: "São Vicente", detail: "Usado · Bom estado", description: "Conjunto de madeira para sala de jantar.", price: "18 000 CVE", image: "/images/previews/mercado/mesa.jpg" },
      { id: "telemovel", title: "Telemóvel desbloqueado", category: "Eletrónica", location: "Sal", detail: "Usado · Bom estado", description: "Telemóvel de uso diário, com carregador.", price: "15 000 CVE", image: "/images/previews/mercado/telemovel.jpg" },
      { id: "maquina", title: "Máquina de costura doméstica", category: "Artes e ofícios", location: "Santiago", detail: "Usado · Bom estado", description: "Ideal para arranjos e projetos de costura.", price: "10 000 CVE", image: "/images/previews/mercado/maquina.jpg" },
      { id: "portatil", title: "Computador portátil", category: "Eletrónica", location: "São Vicente", detail: "Usado · Bom estado", description: "Portátil para estudo e tarefas de escritório.", price: "25 000 CVE", image: "/images/previews/mercado/portatil.jpg" },
      { id: "guitarra", title: "Guitarra acústica", category: "Música", location: "Boa Vista", detail: "Usado · Bom estado", description: "Instrumento para aprender ou tocar em casa.", price: "8 000 CVE", image: "/images/previews/mercado/guitarra.jpg" },
    ],
  },
};
