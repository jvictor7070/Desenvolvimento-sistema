package br.com.example.estoque.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.example.estoque.model.Usuario;
import br.com.example.estoque.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Usuario cadastrar(Usuario usuario) {
        if (usuario == null || usuario.getLogin() == null || usuario.getLogin().isBlank()) {
            throw new IllegalArgumentException("Login é obrigatório.");
        }
        if (usuario.getNome() == null || usuario.getNome().isBlank()) {
            throw new IllegalArgumentException("Nome é obrigatório.");
        }
        if (usuario.getSenha() == null || usuario.getSenha().isBlank()) {
            throw new IllegalArgumentException("Senha é obrigatória.");
        }

        // remove espaços em branco(incio e fim)/evita duplicicidade do nome
        String loginLimpo = usuario.getLogin().trim();
        String nomeLimpo = usuario.getNome().trim();

        if (usuarioRepository.existsByLogin(loginLimpo)) {
            throw new IllegalArgumentException("Já existe um usuário com esse login.");
        }

        usuario.setNome(nomeLimpo);
        usuario.setLogin(loginLimpo);

        // Transforma a senha em texto puro em um hash seguro (BCrypt) antes de salvar no banco.
        usuario.setSenha(passwordEncoder.encode(usuario.getSenha()));

        return usuarioRepository.save(usuario);
    }

    public Usuario buscarPorLogin(String login) {
        return usuarioRepository.findByLogin(login.trim())
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
    }
}