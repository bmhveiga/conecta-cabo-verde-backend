package com.conectacaboverde.admin;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import java.util.*;
@RestController @RequestMapping("/api/platform")
public class PlatformController {
 private final PlatformConfig config;private final ContentService content;private final DiscoveryAnalytics analytics;private final OperationsService ops;
 public PlatformController(PlatformConfig config,ContentService content,DiscoveryAnalytics analytics,OperationsService ops){this.config=config;this.content=content;this.analytics=analytics;this.ops=ops;}
 public record PublicState(Map<String,String> modules,Map<String,String> content,List<ContentService.Feature> featured){}
 @GetMapping("/public") public PublicState publicConfig(){var c=config.publicConfig();return new PublicState(c.modules(),c.content(),content.active());}
 @GetMapping("/banner") public ResponseEntity<byte[]> banner(){var b=content.banner();return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.parseMediaType(b.type())).header("X-Content-Type-Options","nosniff").body(b.bytes());}
 @PostMapping("/metric") @ResponseStatus(HttpStatus.NO_CONTENT) public void metric(@RequestBody DiscoveryAnalytics.Event e){analytics.record(e);}
 @GetMapping("/support") public org.springframework.data.domain.Page<OperationsService.Ticket> my(java.security.Principal p,@RequestParam(defaultValue="0")int page){return ops.my(p.getName(),AdminController.page(page,25));}
 @PostMapping("/support") public OperationsService.Ticket create(java.security.Principal p,@RequestBody OperationsService.TicketInput r){return ops.create(p.getName(),r);}
 @GetMapping("/support/{id}") public OperationsService.Ticket ticket(java.security.Principal p,@PathVariable Long id){return ops.detail(p.getName(),id,false);}
 @PostMapping("/support/{id}/reply") public OperationsService.Ticket reply(java.security.Principal p,@PathVariable Long id,@RequestBody OperationsService.Reply r){return ops.reply(p.getName(),id,r,false);}
}
