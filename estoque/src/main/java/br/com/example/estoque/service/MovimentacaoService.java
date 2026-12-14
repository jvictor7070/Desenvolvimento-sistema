package br.com.example.estoque.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.example.estoque.exception.RegraNegocioException;
import br.com.example.estoque.model.Movimentacao;
import br.com.example.estoque.model.Produto;
import br.com.example.estoque.model.TipoMovimentacao;
import br.com.example.estoque.repository.MovimentacaoRepository;
import br.com.example.estoque.repository.ProdutoRepository;
import jakarta.persistence.EntityNotFoundException;

@Service
public class MovimentacaoService {

    private final MovimentacaoRepository movimentacaoRepository;
    private final ProdutoRepository produtoRepository;
    private final UsuarioService usuarioService;

    public MovimentacaoService(MovimentacaoRepository movimentacaoRepository,
                               ProdutoRepository produtoRepository,
                               UsuarioService usuarioService) {
        this.movimentacaoRepository = movimentacaoRepository;
        this.produtoRepository = produtoRepository;
        this.usuarioService = usuarioService;
    }

    @Transactional(readOnly = true)
    public List<Movimentacao> listarHistorico() {
        return movimentacaoRepository.findAllByOrderByDataHoraDesc();
    }

    @Transactional
    public Movimentacao registrar(Movimentacao dados, String loginUsuario) {
        if (dados.getProduto() == null || dados.getProduto().getIdProduto() == null) {
            throw new RegraNegocioException("O produto é obrigatório.");
        }

        Long idProduto = dados.getProduto().getIdProduto();
        Produto produto = produtoRepository.findById(idProduto)
                .orElseThrow(() -> new EntityNotFoundException("Produto não encontrado com o código: " + idProduto));

        int atual = produto.getQuantidade();
        int qtd = dados.getQuantidade();

        if (dados.getTipo() == TipoMovimentacao.SAIDA) {
            if (qtd > atual) {
                throw new RegraNegocioException("Saída bloqueada: estoque disponível (" + atual
                        + ") é menor que a quantidade solicitada (" + qtd + ").");
            }
            produto.setQuantidade(atual - qtd);
        } else {
            produto.setQuantidade(atual + qtd);
        }
        produtoRepository.save(produto);

        Movimentacao mov = new Movimentacao();
        mov.setProduto(produto);
        mov.setTipo(dados.getTipo());
        mov.setQuantidade(qtd);
        mov.setDataHora(LocalDateTime.now());
        mov.setUsuario(usuarioService.buscarPorLogin(loginUsuario));
        return movimentacaoRepository.save(mov);
    }
}
