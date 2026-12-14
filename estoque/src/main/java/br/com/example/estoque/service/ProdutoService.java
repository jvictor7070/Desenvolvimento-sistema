package br.com.example.estoque.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.example.estoque.exception.RegraNegocioException;
import br.com.example.estoque.model.Categoria;
import br.com.example.estoque.model.Produto;
import br.com.example.estoque.repository.MovimentacaoRepository;
import br.com.example.estoque.repository.ProdutoRepository;
import jakarta.persistence.EntityNotFoundException;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final MovimentacaoRepository movimentacaoRepository;
    private final CategoriaService categoriaService;
    private final UsuarioService usuarioService;

    public ProdutoService(ProdutoRepository produtoRepository,
                          MovimentacaoRepository movimentacaoRepository,
                          CategoriaService categoriaService,
                          UsuarioService usuarioService) {
        this.produtoRepository = produtoRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.categoriaService = categoriaService;
        this.usuarioService = usuarioService;
    }

    @Transactional(readOnly = true)
    public List<Produto> listar(String nome) {
        if (nome == null || nome.isBlank()) {
            return produtoRepository.findAll();
        }
        return produtoRepository.findByNomeContainingIgnoreCase(nome.trim());
    }

    @Transactional(readOnly = true)
    public Produto buscarPorId(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Produto não encontrado com o código: " + id));
    }

    @Transactional
    public Produto cadastrar(Produto dados, String loginUsuario) {
        Produto novo = new Produto();
        copiarDados(novo, dados);
        novo.setUsuario(usuarioService.buscarPorLogin(loginUsuario));
        return produtoRepository.save(novo);
    }

    @Transactional
    public Produto atualizar(Long id, Produto dados) {
        Produto existente = buscarPorId(id);
        copiarDados(existente, dados);
        return produtoRepository.save(existente);
    }

    @Transactional
    public void excluir(Long id) {
        Produto existente = buscarPorId(id);
        if (movimentacaoRepository.existsByProdutoIdProduto(id)) {
            throw new RegraNegocioException("Não é possível excluir o produto '" + existente.getNome()
                    + "' pois existem movimentações registradas para ele.");
        }
        produtoRepository.delete(existente);
    }

    private void copiarDados(Produto destino, Produto origem) {
        if (origem.getCategoria() == null || origem.getCategoria().getId() == null) {
            throw new RegraNegocioException("A categoria é obrigatória.");
        }
        Categoria categoria = categoriaService.buscarPorId(origem.getCategoria().getId());

        destino.setNome(origem.getNome().trim());
        destino.setQuantidade(origem.getQuantidade());
        destino.setPreco(origem.getPreco());
        destino.setCategoria(categoria);
    }
}
