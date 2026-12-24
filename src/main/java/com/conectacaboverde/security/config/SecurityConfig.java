package com.conectacaboverde.security.config;

import com.conectacaboverde.security.jwt.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import jakarta.servlet.DispatcherType;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtFilter jwtFilter) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, exception) -> {
                            response.setStatus(401);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"error\":\"Authentication required\"}");
                        })
                        .accessDeniedHandler((request, response, exception) -> {
                            response.setStatus(403);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"error\":\"Access denied\"}");
                        }))
                .authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/users").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/users/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/businesses", "/api/businesses/public/*", "/api/businesses/public/*/related", "/api/catalog", "/api/search", "/api/businesses/*/images", "/api/businesses/*/images/*", "/api/businesses/*/images/*/thumbnail").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/mercado/listings", "/api/mercado/listings/*", "/api/mercado/listings/*/images/*", "/api/mercado/listings/*/images/*/thumbnail").permitAll()
                        .requestMatchers(HttpMethod.GET,"/api/atividades/catalog","/api/atividades/listings","/api/atividades/listings/*","/api/atividades/listings/*/images/*","/api/atividades/listings/*/images/*/thumbnail").permitAll()
                        .requestMatchers(HttpMethod.GET,"/api/platform/public","/api/platform/banner").permitAll()
                        .requestMatchers(HttpMethod.POST,"/api/platform/metric").permitAll()
                        .requestMatchers("/api/admin/**").hasAnyRole("ADMIN","SUPER_ADMIN","MODERATOR")
                        .requestMatchers("/api/mercado/admin/**").hasAnyRole("ADMIN","SUPER_ADMIN","MODERATOR")
                        .requestMatchers("/api/me", "/api/me/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/users", "/api/users/*").hasAnyRole("ADMIN","SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/users/*").hasAnyRole("ADMIN","SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/businesses/pending", "/api/businesses/admin").hasAnyRole("ADMIN","SUPER_ADMIN","MODERATOR")
                        .requestMatchers(HttpMethod.PUT, "/api/businesses/*/approve").hasAnyRole("ADMIN","SUPER_ADMIN","MODERATOR")
                        .requestMatchers(HttpMethod.PUT, "/api/businesses/*/reject").hasAnyRole("ADMIN","SUPER_ADMIN","MODERATOR")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
