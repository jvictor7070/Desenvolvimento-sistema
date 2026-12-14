package br.com.example.estoque.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.example.estoque.model.Movimentacao;

public interface MovimentacaoRepository extends JpaRepository<Movimentacao, Long> {

    List<Movimentacao> findAllByOrderByDataHoraDesc();

    boolean existsByProdutoIdProduto(Long idProduto);
}
