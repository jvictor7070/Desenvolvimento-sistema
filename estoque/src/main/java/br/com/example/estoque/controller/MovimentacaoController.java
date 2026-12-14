package br.com.example.estoque.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.example.estoque.model.Movimentacao;
import br.com.example.estoque.service.MovimentacaoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/movimentacoes")
public class MovimentacaoController {

    private final MovimentacaoService movimentacaoService;

    public MovimentacaoController(MovimentacaoService movimentacaoService) {
        this.movimentacaoService = movimentacaoService;
    }

    @GetMapping
    public ResponseEntity<List<Movimentacao>> listarHistorico() {
        return ResponseEntity.ok(movimentacaoService.listarHistorico());
    }

    @PostMapping
    public ResponseEntity<Movimentacao> registrar(@Valid @RequestBody Movimentacao movimentacao,
                                                  Principal principal) {
        Movimentacao salva = movimentacaoService.registrar(movimentacao, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }
}
