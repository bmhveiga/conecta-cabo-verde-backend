package com.conectacaboverde.market;
import java.security.Principal;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import static com.conectacaboverde.market.MarketDTO.*;

@RestController @RequestMapping("/api/mercado")
public class MarketController {
 private final MarketService service;
 public MarketController(MarketService service){this.service=service;}
 @GetMapping("/listings") public Results search(@RequestParam Map<String,String> q){return service.search(q);}
 @GetMapping("/listings/{id}") public Ad get(@PathVariable Long id){return service.get(id);}
 @GetMapping("/mine") public List<Ad> mine(Principal p){return service.mine(p.getName());}
 @GetMapping("/mine/{id}") public Ad mine(@PathVariable Long id,Principal p){return service.editView(p.getName(),id);}
 @PostMapping("/mine") @ResponseStatus(HttpStatus.CREATED) public Ad create(Principal p,@RequestBody Draft d){return service.create(p.getName(),d);}
 @PutMapping("/mine/{id}") public Ad update(Principal p,@PathVariable Long id,@RequestBody Draft d){return service.update(p.getName(),id,d);}
 @PutMapping("/mine/{id}/action") public Ad action(Principal p,@PathVariable Long id,@RequestBody Action a){return service.action(p.getName(),id,a.action(),a.accepted());}
 @PostMapping("/mine/{id}/images") public Ad upload(Principal p,@PathVariable Long id,@RequestParam("file") MultipartFile file){return service.upload(p.getName(),id,file);}
 @DeleteMapping("/mine/{id}/images/{photo}") public Ad deletePhoto(Principal p,@PathVariable Long id,@PathVariable String photo){return service.deletePhoto(p.getName(),id,photo);}
 @PutMapping("/mine/{id}/images/order") public Ad order(Principal p,@PathVariable Long id,@RequestBody Order order){return service.order(p.getName(),id,order.ids());}
 @GetMapping({"/listings/{id}/images/{photo}","/listings/{id}/images/{photo}/thumbnail"}) public ResponseEntity<byte[]> photo(Principal p,@PathVariable Long id,@PathVariable String photo,jakarta.servlet.http.HttpServletRequest req){var b=service.image(p==null?null:p.getName(),id,photo,req.getRequestURI().endsWith("/thumbnail"));return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").contentType(MediaType.parseMediaType(b.contentType())).body(b.data());}
 @GetMapping("/favorites") public List<Ad> saved(Principal p){return service.saved(p.getName());}
 @PutMapping("/favorites/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void save(Principal p,@PathVariable Long id){service.favorite(p.getName(),id,true);}
 @DeleteMapping("/favorites/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void unsave(Principal p,@PathVariable Long id){service.favorite(p.getName(),id,false);}
 @PostMapping("/listings/{id}/reports") @ResponseStatus(HttpStatus.NO_CONTENT) public void report(Principal p,@PathVariable Long id,@RequestBody Reason r){service.report(p.getName(),id,r.reason());}
 @GetMapping("/admin/reports") public List<Report> reports(Principal p){return service.reports(p.getName());}
 @PutMapping("/admin/reports/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void resolve(Principal p,@PathVariable Long id,@RequestBody Action a){if(!Set.of("remove","dismiss").contains(a.action()))throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"Ação inválida.");service.resolve(p.getName(),id,"remove".equals(a.action()));}
}
