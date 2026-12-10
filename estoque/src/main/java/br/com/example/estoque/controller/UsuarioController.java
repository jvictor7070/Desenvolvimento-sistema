package br.com.example.estoque.controller;

import br.com.example.estoque.model.Usuario;
import br.com.example.estoque.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;


@Controller
@RequestMapping("/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("cadastrar")
    public String cadastrar(@Valid @ModelAttribute Usuario usuario,
                            BindingResult result,
                            RedirectAttributes redirectAttributes) {
        if (result.hasErrors()) {
            String mensagem = result.getAllErrors().get(0).getDefaultMessage();
            redirectAttributes.addFlashAttribute("erroCadastro", mensagem);
            return "redirect:/cadastro-usuario.html";
        }

        try {
            usuarioService.cadastrar(usuario);
            redirectAttributes.addFlashAttribute("sucessoCadastro", "Usuário cadastrado com sucesso! Faça login.");
            return "redirect:/login.html";
        } catch (IllegalArgumentException e) {
            redirectAttributes.addFlashAttribute("erroCadastro", e.getMessage());
            return "redirect:/cadastro-usuario.html";
        }
    }
}