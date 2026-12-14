# Sistema de Controle de Estoque (Spring Boot + MySQL/MariaDB)

## Requisitos
- JDK 17 ou superior
- MySQL 8 ou MariaDB em execução na porta 3306

## Configuração do banco
1. Execute o script `banco/controle_estoque_AvFinal.sql` (opcional: o Hibernate também cria as tabelas
   automaticamente com `ddl-auto=update` e o banco com `createDatabaseIfNotExist=true`).
2. Ajuste usuário e senha em `src/main/resources/application.properties`
   (`spring.datasource.username` / `spring.datasource.password`).

## Execução
```
./mvnw spring-boot:run        (Windows: mvnw.cmd spring-boot:run)
```
Acesse http://localhost:8080 e use "Cadastre-se" para criar o primeiro usuário.

## Estrutura
`model`, `repository`, `service`, `controller`, `config` e `exception` em `src/main/java`;
HTML, CSS e JavaScript em `src/main/resources/static`.
