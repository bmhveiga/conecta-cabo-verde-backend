package com.conectacaboverde.catalog.service;

import com.conectacaboverde.catalog.entity.*;
import com.conectacaboverde.catalog.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Initial directory taxonomy. Stable identifiers and insert-only seeding preserve existing records. */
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
        // Independent producers and artisans: new identifiers, no reclassification of existing listings.
        category("homemade-food", "Produção alimentar caseira",
                "homemade-cakes", "Bolos e pastelaria caseira",
                "homemade-ice-cream", "Gelados e sobremesas caseiras",
                "homemade-meals", "Refeições e salgados por encomenda",
                "homemade-preserves", "Doces, compotas e conservas",
                "homemade-drinks", "Sumos e bebidas artesanais",
                "other-homemade-food", "Outros alimentos caseiros");
        category("handmade", "Artesanato e produção manual",
                "handmade-decor", "Decoração e iluminação artesanal",
                "shoemaking", "Sapataria e calçado artesanal",
                "sewing", "Costura e confeção",
                "handmade-jewelry", "Bijuteria e acessórios artesanais",
                "woodwork", "Carpintaria e peças em madeira",
                "pottery", "Cerâmica e olaria",
                "handmade-gifts", "Presentes e artigos personalizados",
                "other-handmade", "Outros produtos artesanais");
        category("food-drink", "Food & Drink", "restaurants", "Restaurants", "cafes-bakeries", "Cafés & bakeries", "bars-nightlife", "Bars & nightlife", "catering", "Catering & takeaway", "other-food-drink", "Other food & drink services");
        category("retail", "Retail & Shopping", "groceries", "Groceries & markets", "clothing", "Clothing & accessories", "electronics", "Electronics & appliances", "furniture", "Furniture & home goods", "specialty-stores", "Specialty stores", "other-retail", "Other retail & shopping services");
        category("tourism", "Tourism & Hospitality", "hotels", "Hotels & accommodation", "tour-operators", "Tours & travel agencies", "activities", "Activities & excursions", "car-rental", "Car rental", "other-tourism", "Other tourism & hospitality services");
        category("agriculture-fishing", "Agriculture & Fishing", "farming", "Farming & livestock", "fishing", "Fishing & seafood", "agricultural-supplies", "Agricultural supplies", "aquaculture", "Aquaculture", "other-agriculture-fishing", "Other agriculture & fishing services");
        category("manufacturing", "Manufacturing & Industry", "food-production", "Food & beverage production", "textiles", "Textiles & crafts", "industrial-production", "Industrial production", "industrial-supplies", "Industrial equipment & supplies", "other-manufacturing", "Other manufacturing & industry services");
        category("construction", "Construction & Engineering", "contractors", "Building & construction", "engineering", "Engineering & architecture", "building-supplies", "Building materials", "trades", "Electrical & plumbing contractors", "other-construction", "Other construction & engineering services");
        category("transport", "Transportation & Logistics", "passenger-transport", "Taxi & passenger transport", "freight", "Freight & delivery", "shipping", "Maritime & port services", "vehicle-services", "Vehicle maintenance", "other-transport", "Other transportation & logistics services");
        category("technology", "IT & Telecommunications", "it-support", "IT support & networking", "software", "Software & digital services", "telecom", "Telecommunications", "computer-repair", "Computer & device repair", "other-technology", "Other IT & telecommunications services");
        category("health", "Healthcare & Wellness", "clinics", "Clinics & medical services", "pharmacies", "Pharmacies", "dental", "Dental care", "fitness", "Fitness & wellness", "other-health", "Other healthcare & wellness services", "personal-training", "Treinadores pessoais", "yoga-pilates", "Ioga e pilates");
        category("education", "Education & Training", "schools", "Schools & learning centres", "vocational", "Vocational training", "tutoring", "Tutoring & language lessons", "other-education", "Other education & training services", "private-lessons", "Aulas particulares", "computer-lessons", "Aulas de informática");
        category("professional", "Professional & Business Services", "accounting", "Accounting & consulting", "legal", "Legal services", "marketing", "Marketing & communications", "office-services", "Office & administrative services", "other-professional", "Other professional & business services", "translation", "Tradução e interpretação", "freelance-services", "Serviços independentes e apoio administrativo");
        category("finance", "Finance & Insurance", "banks", "Banks & credit", "insurance", "Insurance", "payments", "Payments & money transfers", "other-finance", "Other finance & insurance services");
        category("home", "Home & Repair Services", "cleaning", "Cleaning & maintenance", "repairs", "Appliance & general repairs", "gardening", "Gardening & landscaping", "other-home", "Other home & repair services", "electricians", "Eletricistas", "plumbers", "Canalizadores", "painting", "Pintura e pequenos trabalhos de construção", "locksmiths", "Serralharia e reparação de fechaduras", "moving-help", "Mudanças e montagem de móveis");
        category("arts", "Arts, Culture & Events", "creative-studios", "Creative studios & photography", "music", "Music & performances", "events", "Event services", "arts-crafts", "Art & cultural crafts", "other-arts", "Other arts, culture & events services", "dance-lessons", "Aulas de dança", "music-lessons", "Aulas de música");
        category("beauty", "Beauty & Personal Care", "salons", "Hair salons & barbers", "beauty-services", "Beauty & nail services", "spa", "Spa & massage", "other-beauty", "Other beauty & personal care services", "mobile-beauty", "Serviços de beleza ao domicílio");
        category("real-estate", "Real Estate", "property-sales", "Property sales & rentals", "property-management", "Property management", "other-real-estate", "Other real estate services");
        category("energy-environment", "Energy & Environmental Services", "energy", "Energy & solar", "water", "Water & sanitation", "waste", "Waste & recycling", "other-energy-environment", "Other energy & environmental services");
        category("other", "Other", "other-business", "Other business or service");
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

    private void category(String id, String name, String... children) {
        var parent = categories.findById(id).orElseGet(() -> categories.save(new BusinessCategory(id, name)));
        for (int i = 0; i < children.length; i += 2) {
            String childId = children[i], childName = children[i + 1];
            if (!subcategories.existsById(childId)) {
                subcategories.save(new BusinessSubcategory(childId, childName, parent));
            }
        }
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
