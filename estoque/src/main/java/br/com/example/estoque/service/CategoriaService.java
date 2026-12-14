package br.com.example.estoque.service;



import br.com.example.estoque.exception.RegraNegocioException;
import br.com.example.estoque.model.Categoria;
import br.com.example.estoque.repository.CategoriaRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<Categoria> listarTodas() {
        return categoriaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Categoria> pesquisarPorNome(String nome) {
        if (nome == null || nome.trim().isEmpty()) {
            return categoriaRepository.findAll();
        }
        return categoriaRepository.findByNomeContainingIgnoreCase(nome.trim());
    }

    @Transactional(readOnly = true)
    public Categoria buscarPorId(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Categoria não encontrada com o código: " + id));
    }

    @Transactional
    public Categoria cadastrar(Categoria categoria) {
        String nomeLimpo = categoria.getNome().trim();
        if (categoriaRepository.existsByNomeIgnoreCase(nomeLimpo)) {
            throw new RegraNegocioException("Já existe uma categoria cadastrada com o nome '" + nomeLimpo + "'.");
        }
        categoria.setNome(nomeLimpo);
        if (categoria.getDescricao() != null) {
            categoria.setDescricao(categoria.getDescricao().trim());
        }
        return categoriaRepository.save(categoria);
    }

    @Transactional
    public Categoria atualizar(Long id, Categoria dadosAtualizados) {
        Categoria existente = buscarPorId(id);
        String nomeLimpo = dadosAtualizados.getNome().trim();

        if (categoriaRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
            throw new RegraNegocioException("Já existe outra categoria cadastrada com o nome '" + nomeLimpo + "'.");
        }

        existente.setNome(nomeLimpo);
        existente.setDescricao(dadosAtualizados.getDescricao() != null ? dadosAtualizados.getDescricao().trim() : null);
        return categoriaRepository.save(existente);
    }

    @Transactional
    public void excluir(Long id) {
        Categoria existente = buscarPorId(id);

        if (categoriaRepository.possuiProdutosVinculados(id)) {
            throw new RegraNegocioException(
                    "Não é possível excluir a categoria '" + existente.getNome() + "' pois existem produtos vinculados a ela.");
        }

        categoriaRepository.delete(existente);
    }
}
