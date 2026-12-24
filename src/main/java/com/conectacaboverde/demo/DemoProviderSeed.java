package com.conectacaboverde.demo;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.image.BusinessImageService;
import com.conectacaboverde.business.image.ImageType;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.catalog.repository.BusinessSubcategoryRepository;
import com.conectacaboverde.catalog.repository.MunicipalityRepository;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.List;

/** One-time, demo-only upgrade: real image records and storage, not public placeholder URLs. */
@Component
@Profile("demo")
@Order(20)
@ConditionalOnProperty(name = "conecta.demo.provider-examples", havingValue = "true", matchIfMissing = true)
public class DemoProviderSeed implements CommandLineRunner {
    private static final String VERSION = "provider-photos-v1";
    private static final String EXAMPLE_SUFFIX = "@demo.example.test";

    private record Example(String key, String previousName, String name, String description, String services,
                           String subcategory, String municipality) {}

    private static final List<Example> EXAMPLES = List.of(
            new Example("bolos", "Bolos da ilha (exemplo)", "Doce Morabeza (exemplo)",
                    "Bolos de aniversário, pastelaria e doces caseiros preparados por encomenda na Praia. Personalizamos sabores e decoração para cada ocasião.",
                    "Bolos de aniversário\nCupcakes e doces\nEncomendas personalizadas", "homemade-cakes", "praia"),
            new Example("gelados", "Gelados caseiros (exemplo)", "Gelados Sabor da Ilha (exemplo)",
                    "Gelados artesanais feitos em pequenos lotes com manga, coco, maracujá e outros sabores das ilhas.",
                    "Gelados de fruta\nSobremesas geladas\nEncomendas para festas", "homemade-ice-cream", "sao-vicente"),
            new Example("luz", "Luz artesanal (exemplo)", "Ateliê Luz da Terra (exemplo)",
                    "Candeeiros e lustres feitos à mão, com fibras naturais, madeira e materiais selecionados. Peças únicas para dar personalidade à sua casa.",
                    "Candeeiros e lustres artesanais\nDecoração para interiores\nPeças por encomenda", "handmade-decor", "sao-filipe"),
            new Example("eletricista", "Eletricista local (exemplo)", "Eletricista do Bairro (exemplo)",
                    "Serviços de instalação, manutenção e diagnóstico de problemas elétricos em casas e pequenos negócios.",
                    "Instalações elétricas\nIluminação e tomadas\nManutenção e diagnóstico", "electricians", "praia"),
            new Example("canalizacao", "Canalização local (exemplo)", "Canalização Sal (exemplo)",
                    "Apoio na manutenção de canalizações, torneiras, lavatórios e pequenas reparações domésticas.",
                    "Reparação de fugas\nInstalação de torneiras\nManutenção de canalizações", "plumbers", "sal"),
            new Example("calcado", "Oficina de calçado (exemplo)", "Sapataria Mãos da Ilha (exemplo)",
                    "Calçado artesanal, sandálias por medida e reparação de sapatos num pequeno ateliê dedicado ao trabalho manual.",
                    "Sandálias artesanais\nReparação de calçado\nPeças por medida", "shoemaking", "sao-vicente"),
            new Example("treino", "Treino pessoal (exemplo)", "Movimento & Vida (exemplo)",
                    "Sessões de treino pessoal ao ar livre e em pequenos grupos, adaptadas aos objetivos e ao nível de cada pessoa.",
                    "Treino individual\nTreino em grupo\nAtividade física e mobilidade", "personal-training", "praia"),
            new Example("danca", "Aulas de dança (exemplo)", "Ritmos da Ilha (exemplo)",
                    "Aulas de dança para iniciantes e praticantes, com especial atenção aos ritmos cabo-verdianos e à alegria de dançar.",
                    "Aulas de funaná\nKizomba\nAulas em grupo e particulares", "dance-lessons", "sao-vicente"),
            new Example("explicacoes", "Explicações escolares (exemplo)", "Aprender Juntos (exemplo)",
                    "Apoio escolar e explicações de matemática, com acompanhamento individual e exercícios ao ritmo de cada aluno.",
                    "Explicações de matemática\nApoio nos trabalhos escolares\nPreparação para avaliações", "tutoring", "santa-catarina"),
            new Example("costura", "Ateliê de costura (exemplo)", "Linha & Arte (exemplo)",
                    "Costura, arranjos de roupa e confeção por medida, com atenção ao acabamento e aos tecidos.",
                    "Arranjos de roupa\nConfeção por medida\nPeças personalizadas", "sewing", "porto-novo"),
            new Example("limpeza", "Limpeza ao domicílio (exemplo)", "Casa Clara (exemplo)",
                    "Serviços de limpeza e organização para casas e pequenos espaços, com horários por marcação.",
                    "Limpeza doméstica\nOrganização de espaços\nLimpeza de pequenos escritórios", "cleaning", "boa-vista"),
            new Example("informatica", "Informática local (exemplo)", "Oficina Digital (exemplo)",
                    "Assistência informática para particulares e pequenos negócios, incluindo diagnóstico e reparação de computadores.",
                    "Reparação de computadores\nInstalação de programas\nAssistência técnica", "computer-repair", "praia")
    );

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transaction;
    private final UserRepository users;
    private final BusinessRepository businesses;
    private final BusinessSubcategoryRepository subcategories;
    private final MunicipalityRepository municipalities;
    private final BusinessImageService images;

    public DemoProviderSeed(JdbcTemplate jdbc, TransactionTemplate transaction, UserRepository users,
                            BusinessRepository businesses, BusinessSubcategoryRepository subcategories,
                            MunicipalityRepository municipalities, BusinessImageService images) {
        this.jdbc = jdbc;
        this.transaction = transaction;
        this.users = users;
        this.businesses = businesses;
        this.subcategories = subcategories;
        this.municipalities = municipalities;
        this.images = images;
    }

    @Override
    public void run(String... args) {
        // Create the marker only in demo databases, outside the seed transaction (H2 DDL auto-commits).
        jdbc.execute("CREATE TABLE IF NOT EXISTS conecta_demo_seed (seed_version VARCHAR(100) PRIMARY KEY)");
        transaction.executeWithoutResult(status -> {
            if (jdbc.queryForObject("SELECT COUNT(*) FROM conecta_demo_seed WHERE seed_version = ?", Long.class, VERSION) > 0)
                return;

            User owner = users.findByEmail("demo.owner@example.test").orElseThrow();
            var existing = businesses.findByOwnerId(owner.getId());
            // Acts as staff: a photo uploaded by the owner would send the approved example back to review.
            var auth = UsernamePasswordAuthenticationToken.authenticated("demo-provider-seed", null,
                    List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

            for (Example example : EXAMPLES) {
                String email = example.key() + EXAMPLE_SUFFIX;
                var previous = existing.stream().filter(b -> email.equals(b.getEmail())).findFirst();
                Business business;
                if (previous.isPresent()) {
                    business = previous.get();
                    // Never overwrite edited names, listing content, status, or uploaded images.
                    if (!example.previousName().equals(business.getName()) && !example.name().equals(business.getName())) continue;
                    if (business.getStatus() != BusinessStatus.APPROVED || business.getSubcategory() == null ||
                            !example.subcategory().equals(business.getSubcategory().getId()) ||
                            business.getMunicipality() == null || !example.municipality().equals(business.getMunicipality().getId())) continue;
                    if (!images.metadata(business.getId()).isEmpty()) continue;
                } else {
                    business = new Business();
                    business.setOwner(owner);
                    business.setName(example.name());
                    business.setDescription(example.description() + "\n\nPerfil fictício de demonstração. Fotografia ilustrativa gerada por IA.");
                    business.setServices(example.services());
                    business.setPhone("000");
                    business.setEmail(email);
                    business.setStatus(BusinessStatus.APPROVED);
                    business.setSubcategory(subcategories.findById(example.subcategory()).orElseThrow());
                    business.setMunicipality(municipalities.findById(example.municipality()).orElseThrow());
                    business = businesses.saveAndFlush(business);
                }
                images.upload(business.getId(), ImageType.COVER, photo(example.key()), auth);
            }
            // On later starts, preserve edits/deletions; rollback marker and new media together on failure.
            jdbc.update("INSERT INTO conecta_demo_seed (seed_version) VALUES (?)", VERSION);
        });
    }

    private static MultipartFile photo(String key) {
        try (InputStream input = new ClassPathResource("demo/providers/" + key + ".jpg").getInputStream()) {
            return new SeedPhoto(key + ".jpg", input.readAllBytes());
        } catch (IOException ex) {
            throw new IllegalStateException("Fotografia de demonstração indisponível: " + key, ex);
        }
    }

    private record SeedPhoto(String filename, byte[] bytes) implements MultipartFile {
        @Override public String getName() { return "file"; }
        @Override public String getOriginalFilename() { return filename; }
        @Override public String getContentType() { return "image/jpeg"; }
        @Override public boolean isEmpty() { return bytes.length == 0; }
        @Override public long getSize() { return bytes.length; }
        @Override public byte[] getBytes() { return bytes; }
        @Override public InputStream getInputStream() { return new ByteArrayInputStream(bytes); }
        @Override public void transferTo(File dest) throws IOException { Files.write(dest.toPath(), bytes); }
    }
}
