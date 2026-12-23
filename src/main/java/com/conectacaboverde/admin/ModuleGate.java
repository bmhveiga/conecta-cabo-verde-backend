package com.conectacaboverde.admin;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import jakarta.servlet.http.*;
@Configuration
public class ModuleGate implements WebMvcConfigurer {
 private final PlatformConfig config;
 public ModuleGate(PlatformConfig config){this.config=config;}
 @Override public void addInterceptors(InterceptorRegistry registry){registry.addInterceptor(new HandlerInterceptor(){
  @Override public boolean preHandle(HttpServletRequest req,HttpServletResponse res,Object handler){String path=req.getRequestURI();boolean staff=java.util.stream.Stream.of("ADMIN","SUPER_ADMIN","MODERATOR").anyMatch(req::isUserInRole);if(path.startsWith("/api/businesses")&&!config.businessEnabled()&&!(staff&&(path.endsWith("/admin")||path.endsWith("/pending")||path.endsWith("/approve")||path.endsWith("/reject")||path.contains("/images"))))throw AdminAccess.missing();if(path.equals("/api/search")&&("hidden".equals(config.mode("pesquisa","functional"))||!config.businessEnabled()))throw AdminAccess.missing();return true;}
 }).addPathPatterns("/api/businesses/**","/api/search");}
}
