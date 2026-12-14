package br.com.example.estoque.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.http.HttpStatus;

import br.com.example.estoque.model.Usuario;
import br.com.example.estoque.repository.UsuarioRepository;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(UsuarioRepository usuarioRepository) {
        return login -> {
            Usuario usuario = usuarioRepository.findByLogin(login.trim())
                    .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado: " + login));

            return User.builder()
                    .username(usuario.getLogin())
                    .password(usuario.getSenha())
                    .roles("USER")
                    .build();
        };
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // As páginas são HTML estático (sem token CSRF) e o front usa fetch() para POST/PUT/DELETE.
            // Em produção, o ideal é habilitar CSRF com CookieCsrfTokenRepository e enviar o token no JS.
            .csrf(csrf -> csrf.disable())
            // Chamadas /api/** sem login recebem 401 (e não um redirect HTML), para o api.js tratar.
            .exceptionHandling(ex -> ex.defaultAuthenticationEntryPointFor(
                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                request -> request.getRequestURI().startsWith("/api/")
            ))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/login.html",
                    "/cadastro-usuario.html",
                    "/usuarios/cadastrar",
                    "/css/**",
                    "/js/**"
                ).permitAll()
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                .loginPage("/login.html")
                .loginProcessingUrl("/login")
                .usernameParameter("login")
                .passwordParameter("senha")
                .defaultSuccessUrl("/", true)
                .failureUrl("/login.html?erro=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/logout")
                .logoutSuccessUrl("/login.html?logout=true")
                .permitAll()
            );

        return http.build();
    }
}