require("dotenv").config();

const prisma = require("../src/data/prisma");
const bcrypt = require("bcrypt");
const { criptografar } = require("../src/controllers/tutores.controller");

const main = async () => {
    const senha = await bcrypt.hash("123456", 10);

    const funcionario1 = await prisma.funcionarios.create({
        data: {
            nome: "Alice",
            login: "alice",
            senha
        }
    });

    const funcionario2 = await prisma.funcionarios.create({
        data: {
            nome: "Letícia",
            login: "leticia",
            senha
        }
    });

    const funcionario3 = await prisma.funcionarios.create({
        data: {
            nome: "Natália",
            login: "natalia",
            senha
        }
    });

    const tutor1 = await prisma.tutores.create({
        data: {
            nome: "Maria Silva",
            cpf: criptografar("00000000001"),
            telefone: "19900000001",
            email: "maria@example.com"
        }
    });

    const tutor2 = await prisma.tutores.create({
        data: {
            nome: "João Santos",
            cpf: criptografar("00000000002"),
            telefone: "19900000002",
            email: "joao@example.com"
        }
    });

    const tutor3 = await prisma.tutores.create({
        data: {
            nome: "Ana Oliveira",
            cpf: criptografar("00000000003"),
            telefone: "19900000003",
            email: "ana@example.com"
        }
    });

    const pet1 = await prisma.pets.create({
        data: {
            nome: "Luna",
            especie: "Gato",
            raca: "Siamês",
            idade: 3,
            tutorId: tutor1.id
        }
    });

    const pet2 = await prisma.pets.create({
        data: {
            nome: "Mel",
            especie: "Cachorro",
            raca: "Shih Tzu",
            idade: 2,
            tutorId: tutor2.id
        }
    });

    const pet3 = await prisma.pets.create({
        data: {
            nome: "Nina",
            especie: "Gato",
            raca: "Persa",
            idade: 4,
            tutorId: tutor3.id
        }
    });

    await prisma.agendamentos.createMany({
        data: [
            {
                data: new Date("2026-12-03T09:00:00-03:00"),
                petId: pet1.id,
                funcionarioId: funcionario1.id
            },
            {
                data: new Date("2026-12-04T10:00:00-03:00"),
                petId: pet2.id,
                funcionarioId: funcionario2.id
            },
            {
                data: new Date("2026-12-05T14:00:00-03:00"),
                petId: pet3.id,
                funcionarioId: funcionario3.id
            }
        ]
    });

    console.log("Banco populado com sucesso!");
};

main()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });