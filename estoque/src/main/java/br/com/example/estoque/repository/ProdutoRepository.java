package br.com.example.estoque.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.example.estoque.model.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByNomeContainingIgnoreCase(String nome);
}
