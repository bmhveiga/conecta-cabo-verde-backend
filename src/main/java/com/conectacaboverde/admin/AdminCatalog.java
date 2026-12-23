package com.conectacaboverde.admin;
import com.conectacaboverde.catalog.entity.*;
import com.conectacaboverde.catalog.repository.*;
import com.conectacaboverde.catalog.service.CatalogLabels;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service @Transactional
public class AdminCatalog {
 private final BusinessCategoryRepository categories;private final BusinessSubcategoryRepository subs;private final IslandRepository islands;private final MunicipalityRepository towns;private final JdbcTemplate jdbc;private final AdminAccess access;private final AuditService audit;
 public AdminCatalog(BusinessCategoryRepository categories,BusinessSubcategoryRepository subs,IslandRepository islands,MunicipalityRepository towns,JdbcTemplate jdbc,AdminAccess access,AuditService audit){this.categories=categories;this.subs=subs;this.islands=islands;this.towns=towns;this.jdbc=jdbc;this.access=access;this.audit=audit;}
 public record Item(String id,String parent,String name,String description,int order,boolean archived,long records){}
 public record Input(String id,String parent,String name,String description,int order,boolean archived){}
 public record Place(String id,String parent,String name,long businesses,long advertisements){}
 private long count(String sql,String id){return Objects.requireNonNull(jdbc.queryForObject(sql,Long.class,id));}
 private Item dto(BusinessCategory c){return new Item(c.getId(),null,CatalogLabels.displayName(c.getId(),c.getName()),c.getDescription(),c.getSortOrder(),c.isArchived(),count("select count(*) from businesses b join business_subcategories s on b.subcategory_id=s.id where s.category_id=?",c.getId()));}
 private Item dto(BusinessSubcategory s){return new Item(s.getId(),s.getCategory().getId(),CatalogLabels.displayName(s.getId(),s.getName()),s.getDescription(),s.getSortOrder(),s.isArchived(),count("select count(*) from businesses where subcategory_id=?",s.getId()));}
 @Transactional(readOnly=true) public List<Item> catalog(){access.admin();var result=new ArrayList<Item>();categories.findAll().forEach(c->result.add(dto(c)));subs.findAll().forEach(s->result.add(dto(s)));return result;}
 public Item put(Input d){access.admin();String id=AdminAccess.required(d.id(),100),name=AdminAccess.required(d.name(),120),desc=AdminAccess.optional(d.description(),500);if(!id.matches("[a-z0-9][a-z0-9-]{0,99}")||d.order()<0||d.order()>10000)throw AdminAccess.bad("Identificador ou ordem inválida.");
  Item result;if(d.parent()==null||d.parent().isBlank()){if(subs.existsById(id))throw AdminAccess.bad("Identificador utilizado.");var c=categories.findById(id).orElseGet(()->new BusinessCategory(id,name));if(d.archived()&&dto(c).records()>0)throw AdminAccess.bad("Categoria com negócios associados.");c.configure(name,desc,d.order(),d.archived());result=dto(categories.save(c));}else{if(categories.existsById(id))throw AdminAccess.bad("Identificador utilizado.");var c=categories.findById(d.parent()).orElseThrow(AdminAccess::missing);var s=subs.findById(id).orElseGet(()->new BusinessSubcategory(id,name,c));if(!s.getCategory().getId().equals(c.getId())||d.archived()&&dto(s).records()>0)throw AdminAccess.bad("Não pode mover ou arquivar esta subcategoria.");s.configure(name,desc,d.order(),d.archived());result=dto(subs.save(s));}audit.record("CATALOG","category",id,"Catálogo atualizado");return result;
 }
 @Transactional(readOnly=true) public List<Place> geography(){access.admin();var result=new ArrayList<Place>();for(var i:islands.findAll())result.add(new Place(i.getId(),null,i.getName(),count("select count(*) from businesses b join municipalities m on b.municipality_id=m.id where m.island_id=?",i.getId()),count("select count(*) from market_listings where region=?",i.getId())));for(var t:towns.findAll())result.add(new Place(t.getId(),t.getIsland().getId(),t.getName(),count("select count(*) from businesses where municipality_id=?",t.getId()),count("select count(*) from market_listings where city=?",t.getId())));return result;}
}
