<div align="center">

# 🐾 Clínica Veterinária

Sistema de gerenciamento veterinário desenvolvido durante a avaliação prática do SAEP — SENAI.

</div>

## Sobre o projeto

O sistema foi desenvolvido para facilitar o gerenciamento de uma clínica veterinária, permitindo o cadastro de tutores e pets, a organização de agendamentos e o controle de acesso dos funcionários.

A aplicação conta com uma interface intuitiva, integração com banco de dados e mecanismos de segurança para a proteção das informações cadastradas.

## Funcionalidades

- Autenticação de funcionários;
- Controle de sessão com expiração;
- Cadastro, pesquisa e edição de tutores;
- Cadastro de pets vinculados aos seus tutores;
- Gerenciamento de agendamentos;
- Listagem de agendamentos por ordem de data;
- Alteração da data dos agendamentos;
- Criptografia dos CPFs;
- Proteção das senhas com bcrypt.

## Tecnologias utilizadas

**Front-end**
- HTML5
- CSS3
- JavaScript

**Back-end**
- Node.js
- Express
- Prisma ORM
- JSON Web Token (JWT)
- Bcrypt

**Banco de dados**
- MariaDB

## Telas do sistema

### Login

![Login](assets/login.png)

### Página inicial

![Home](assets/home.png)

### Gerenciamento de tutores

![Tutores](assets/tutores.png)

### Cadastro de pets

![Pets](assets/pets.png)

### Agendamentos

![Agendamentos](assets/agendamentos.png)

## Diagrama Entidade-Relacionamento

![DER](assets/der.png)

## Como executar

Acesse a pasta do back-end e instale as dependências:

```bash
npm install
```

Configure as variáveis de ambiente no arquivo `.env`.

Execute os comandos:

```bash
npx prisma migrate dev
npx prisma generate
node prisma/seed.js
npm run dev
```

O servidor estará disponível em:

```text
http://localhost:3000
```

Para acessar o sistema, abra o arquivo `index.html` do front-end utilizando o Live Server.

---

<div align="center">

Desenvolvido por Alice R. ♡

SENAI — Desenvolvimento de Sistemas | 2026

</div>
