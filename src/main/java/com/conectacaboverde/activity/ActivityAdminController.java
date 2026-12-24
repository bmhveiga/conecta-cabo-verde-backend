package com.conectacaboverde.activity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import static com.conectacaboverde.activity.ActivityDTO.*;
@RestController @RequestMapping("/api/admin/activities")
class ActivityAdminController {
 private final ActivityService service;
 ActivityAdminController(ActivityService service){this.service=service;}
 @GetMapping Results listings(@RequestParam Map<String,String> q){return service.search(q,true);}
 @PutMapping("/{id}/status") View moderate(@PathVariable Long id,@RequestBody Action a){return service.moderate(id,a);}
 @GetMapping("/catalog") List<Category> catalog(){return service.catalog(true);}
 @PutMapping("/catalog") Category category(@RequestBody Category d){return service.category(d);}
 @GetMapping("/reports") List<ReportView> reports(){return service.reports();}
 @PutMapping("/reports/{id}") void resolve(@PathVariable Long id){service.resolve(id);}
 @GetMapping("/stats") Map<String,Object> stats(){return service.stats();}
}
