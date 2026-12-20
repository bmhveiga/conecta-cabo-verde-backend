package com.conectacaboverde.catalog.service;

import com.conectacaboverde.catalog.entity.*;
import com.conectacaboverde.catalog.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Initial directory taxonomy. Stable IDs preserve business relationships; known legacy labels migrate to Portuguese. */
@Component
@Order(0)
public class CatalogSeed implements CommandLineRunner {
    private final BusinessCategoryRepository categories;
    private final BusinessSubcategoryRepository subcategories;
    private final IslandRepository islands;
    private final MunicipalityRepository municipalities;

    public CatalogSeed(BusinessCategoryRepository categories, BusinessSubcategoryRepository subcategories,
                       IslandRepository islands, MunicipalityRepository municipalities) {
        this.categories = categories;
        this.subcategories = subcategories;
        this.islands = islands;
        this.municipalities = municipalities;
    }

    @Override
    @Transactional
    public void run(String... args) {
        category("food-drink", "Food & Drink", "Alimentação e bebidas",
                "restaurants", "Restaurants", "Restaurantes",
                "cafes-bakeries", "Cafés & bakeries", "Cafés e padarias",
                "bars-nightlife", "Bars & nightlife", "Bares e vida noturna",
                "catering", "Catering & takeaway", "Catering e comida para levar",
                "other-food-drink", "Other food & drink services", "Outros serviços de alimentação");
        category("retail", "Retail & Shopping", "Comércio e retalho",
                "groceries", "Groceries & markets", "Mercearias e mercados",
                "clothing", "Clothing & accessories", "Vestuário e acessórios",
                "electronics", "Electronics & appliances", "Eletrónica e eletrodomésticos",
                "furniture", "Furniture & home goods", "Mobiliário e artigos para o lar",
                "specialty-stores", "Specialty stores", "Lojas especializadas",
                "other-retail", "Other retail & shopping services", "Outros serviços de comércio");
        category("tourism", "Tourism & Hospitality", "Turismo e hotelaria",
                "hotels", "Hotels & accommodation", "Hotéis e alojamento",
                "tour-operators", "Tours & travel agencies", "Operadores turísticos e agências de viagens",
                "activities", "Activities & excursions", "Atividades e excursões",
                "car-rental", "Car rental", "Aluguer de viaturas",
                "other-tourism", "Other tourism & hospitality services", "Outros serviços de turismo");
        category("agriculture-fishing", "Agriculture & Fishing", "Agricultura e pescas",
                "farming", "Farming & livestock", "Agricultura e pecuária",
                "fishing", "Fishing & seafood", "Pesca e mariscos",
                "agricultural-supplies", "Agricultural supplies", "Produtos e equipamentos agrícolas",
                "aquaculture", "Aquaculture", "Aquacultura",
                "other-agriculture-fishing", "Other agriculture & fishing services", "Outros serviços de agricultura e pescas");
        category("manufacturing", "Manufacturing & Industry", "Indústria e produção",
                "food-production", "Food & beverage production", "Produção de alimentos e bebidas",
                "textiles", "Textiles & crafts", "Têxteis e artesanato",
                "industrial-production", "Industrial production", "Produção industrial",
                "industrial-supplies", "Industrial equipment & supplies", "Equipamentos e materiais industriais",
                "other-manufacturing", "Other manufacturing & industry services", "Outros serviços industriais");
        category("construction", "Construction & Engineering", "Construção e engenharia",
                "contractors", "Building & construction", "Construção civil",
                "engineering", "Engineering & architecture", "Engenharia e arquitetura",
                "building-supplies", "Building materials", "Materiais de construção",
                "trades", "Electrical & plumbing contractors", "Eletricidade e canalização",
                "other-construction", "Other construction & engineering services", "Outros serviços de construção");
        category("transport", "Transportation & Logistics", "Transportes e logística",
                "passenger-transport", "Taxi & passenger transport", "Táxis e transporte de passageiros",
                "freight", "Freight & delivery", "Transporte de mercadorias e entregas",
                "shipping", "Maritime & port services", "Serviços marítimos e portuários",
                "vehicle-services", "Vehicle maintenance", "Manutenção de veículos",
                "other-transport", "Other transportation & logistics services", "Outros serviços de transporte e logística");
        category("technology", "IT & Telecommunications", "Informática e telecomunicações",
                "it-support", "IT support & networking", "Suporte informático e redes",
                "software", "Software & digital services", "Software e serviços digitais",
                "telecom", "Telecommunications", "Telecomunicações",
                "computer-repair", "Computer & device repair", "Reparação de computadores e dispositivos",
                "other-technology", "Other it & telecommunications services", "Outros serviços de informática");
        category("health", "Healthcare & Wellness", "Saúde e bem-estar",
                "clinics", "Clinics & medical services", "Clínicas e serviços médicos",
                "pharmacies", "Pharmacies", "Farmácias",
                "dental", "Dental care", "Medicina dentária",
                "fitness", "Fitness & wellness", "Atividade física e bem-estar",
                "other-health", "Other healthcare & wellness services", "Outros serviços de saúde");
        category("education", "Education & Training", "Educação e formação",
                "schools", "Schools & learning centres", "Escolas e centros de ensino",
                "vocational", "Vocational training", "Formação profissional",
                "tutoring", "Tutoring & language lessons", "Explicações e aulas de línguas",
                "other-education", "Other education & training services", "Outros serviços de educação");
        category("professional", "Professional & Business Services", "Serviços profissionais e empresariais",
                "accounting", "Accounting & consulting", "Contabilidade e consultoria",
                "legal", "Legal services", "Serviços jurídicos",
                "marketing", "Marketing & communications", "Marketing e comunicação",
                "office-services", "Office & administrative services", "Serviços administrativos e de escritório",
                "other-professional", "Other professional & business services services", "Outros serviços profissionais");
        category("finance", "Finance & Insurance", "Finanças e seguros",
                "banks", "Banks & credit", "Bancos e crédito",
                "insurance", "Insurance", "Seguros",
                "payments", "Payments & money transfers", "Pagamentos e transferências de dinheiro",
                "other-finance", "Other finance & insurance services", "Outros serviços financeiros");
        category("home", "Home & Repair Services", "Serviços domésticos e reparações",
                "cleaning", "Cleaning & maintenance", "Limpeza e manutenção",
                "repairs", "Appliance & general repairs", "Reparação de eletrodomésticos e reparações gerais",
                "gardening", "Gardening & landscaping", "Jardinagem e paisagismo",
                "other-home", "Other home & repair services services", "Outros serviços domésticos");
        category("arts", "Arts, Culture & Events", "Artes, cultura e eventos",
                "creative-studios", "Creative studios & photography", "Estúdios criativos e fotografia",
                "music", "Music & performances", "Música e espetáculos",
                "events", "Event services", "Serviços de eventos",
                "arts-crafts", "Art & cultural crafts", "Arte e artesanato cultural",
                "other-arts", "Other arts, culture & events services", "Outros serviços culturais");
        category("beauty", "Beauty & Personal Care", "Beleza e cuidados pessoais",
                "salons", "Hair salons & barbers", "Cabeleireiros e barbearias",
                "beauty-services", "Beauty & nail services", "Estética e manicure",
                "spa", "Spa & massage", "Spa e massagens",
                "other-beauty", "Other beauty & personal care services", "Outros serviços de beleza");
        category("real-estate", "Real Estate", "Imobiliário",
                "property-sales", "Property sales & rentals", "Venda e arrendamento de imóveis",
                "property-management", "Property management", "Gestão de imóveis",
                "other-real-estate", "Other real estate services", "Outros serviços imobiliários");
        category("energy-environment", "Energy & Environmental Services", "Energia e serviços ambientais",
                "energy", "Energy & solar", "Energia e energia solar",
                "water", "Water & sanitation", "Água e saneamento",
                "waste", "Waste & recycling", "Resíduos e reciclagem",
                "other-energy-environment", "Other energy & environmental services services", "Outros serviços ambientais");
        category("other", "Other", "Outros",
                "other-business", "Other business or service", "Outros negócios ou serviços");
        island("santo-antao", "Santo Antão", true, "ribeira-grande", "Ribeira Grande", "paul", "Paul", "porto-novo", "Porto Novo");
        island("sao-vicente", "São Vicente", true, "sao-vicente", "São Vicente");
        island("santa-luzia", "Santa Luzia", false);
        island("sao-nicolau", "São Nicolau", true, "ribeira-brava", "Ribeira Brava", "tarrafal-sao-nicolau", "Tarrafal de São Nicolau");
        island("sal", "Sal", true, "sal", "Sal");
        island("boa-vista", "Boa Vista", true, "boa-vista", "Boa Vista");
        island("maio", "Maio", true, "maio", "Maio");
        island("santiago", "Santiago", true, "tarrafal", "Tarrafal", "santa-catarina", "Santa Catarina", "santa-cruz", "Santa Cruz", "praia", "Praia", "sao-domingos", "São Domingos", "sao-miguel", "São Miguel", "sao-salvador-do-mundo", "São Salvador do Mundo", "sao-lourenco-dos-orgaos", "São Lourenço dos Órgãos", "ribeira-grande-de-santiago", "Ribeira Grande de Santiago");
        island("fogo", "Fogo", true, "mosteiros", "Mosteiros", "sao-filipe", "São Filipe", "santa-catarina-do-fogo", "Santa Catarina do Fogo");
        island("brava", "Brava", true, "brava", "Brava");
    }

    private void category(String id, String previousName, String name, String... children) {
        var parent = categories.findById(id).orElseGet(() -> categories.save(new BusinessCategory(id, name)));
        if (isLegacyName(parent.getName(), previousName)) {
            parent.setName(name);
        }
        for (int i = 0; i < children.length; i += 3) {
            String childId = children[i], previousChildName = children[i + 1], childName = children[i + 2];
            var child = subcategories.findById(childId)
                    .orElseGet(() -> subcategories.save(new BusinessSubcategory(childId, childName, parent)));
            if (child.getCategory().getId().equals(id) && isLegacyName(child.getName(), previousChildName)) {
                child.setName(childName);
            }
        }
    }

    // Recognise the original English label and the minor spelling fixes in the prior release.
    // A customised label is deliberately left alone.
    private boolean isLegacyName(String actual, String previous) {
        return previous.equals(actual)
                || previous.replace("services services", "services").replace("Other it &", "Other IT &").equals(actual);
    }

    private void island(String id, String name, boolean inhabited, String... children) {
        var parent = islands.findById(id).orElseGet(() -> islands.save(new Island(id, name, inhabited)));
        for (int i = 0; i < children.length; i += 2) {
            String childId = children[i], childName = children[i + 1];
            if (!municipalities.existsById(childId)) {
                municipalities.save(new Municipality(childId, childName, parent));
            }
        }
    }
}
