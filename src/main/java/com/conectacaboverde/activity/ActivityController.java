package com.conectacaboverde.activity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;
import java.util.*;
import static com.conectacaboverde.activity.ActivityDTO.*;
@RestController @RequestMapping("/api/atividades")
class ActivityController {
 private final ActivityService service;
 ActivityController(ActivityService service){this.service=service;}
 @GetMapping("/catalog") List<Category> catalog(){return service.catalog(false);}
 @GetMapping("/listings") Results listings(@RequestParam Map<String,String> q){return service.search(q,false);}
 @GetMapping("/listings/{id}") View listing(@PathVariable Long id){return service.get(id);}
 @GetMapping("/mine") List<View> mine(Principal p){return service.mine(p.getName());}
 @GetMapping("/mine/{id}") View mine(Principal p,@PathVariable Long id){return service.mine(p.getName(),id);}
 @PostMapping("/mine") @ResponseStatus(HttpStatus.CREATED) View create(Principal p,@RequestBody Draft d){return service.create(p.getName(),d);}
 @PutMapping("/mine/{id}") View edit(Principal p,@PathVariable Long id,@RequestBody Draft d){return service.edit(p.getName(),id,d);}
 @PutMapping("/mine/{id}/action") View action(Principal p,@PathVariable Long id,@RequestBody Action a){return service.action(p.getName(),id,a.action());}
 @PostMapping("/mine/{id}/images") View upload(Principal p,@PathVariable Long id,@RequestParam("file") MultipartFile file){return service.upload(p.getName(),id,file);}
 @DeleteMapping("/mine/{id}/images/{photo}") View delete(Principal p,@PathVariable Long id,@PathVariable String photo){return service.deletePhoto(p.getName(),id,photo);}
 @PutMapping("/mine/{id}/images/order") View order(Principal p,@PathVariable Long id,@RequestBody List<String> ids){return service.order(p.getName(),id,ids);}
 @GetMapping("/listings/{id}/images/{photo}") ResponseEntity<byte[]> image(Principal p,@PathVariable Long id,@PathVariable String photo){return image(p,id,photo,false);}
 @GetMapping("/listings/{id}/images/{photo}/thumbnail") ResponseEntity<byte[]> thumb(Principal p,@PathVariable Long id,@PathVariable String photo){return image(p,id,photo,true);}
 private ResponseEntity<byte[]> image(Principal p,Long id,String photo,boolean thumb){var x=service.image(p==null?null:p.getName(),id,photo,thumb);return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.parseMediaType(x.type())).header("X-Content-Type-Options","nosniff").body(x.content());}
 @GetMapping("/favorites") List<View> favorites(Principal p){return service.saved(p.getName());}
 @PutMapping("/favorites/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void favorite(Principal p,@PathVariable Long id){service.favorite(p.getName(),id,true);}
 @DeleteMapping("/favorites/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void unfavorite(Principal p,@PathVariable Long id){service.favorite(p.getName(),id,false);}
 @PostMapping("/listings/{id}/reports") @ResponseStatus(HttpStatus.NO_CONTENT) void report(Principal p,@PathVariable Long id,@RequestBody ReportInput r){service.report(p.getName(),id,r.reason());}
}
