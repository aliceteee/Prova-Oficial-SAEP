const prisma = require("../data/prisma");

const cadastrar = async (req, res) => {
    const { nome, especie, raca, idade, tutorId } = req.body;

    const tutor = await prisma.tutores.findUnique({
        where: { id: Number(tutorId) }
    });

    if (!tutor) {
        return res.status(400).json({ message: "Tutor inválido." });
    }

    const item = await prisma.pets.create({
        data: {
            nome,
            especie,
            raca,
            idade: Number(idade),
            tutorId: Number(tutorId)
        }
    });

    res.status(201).json(item);
};

const listar = async (req, res) => {
    const lista = await prisma.pets.findMany({
        include: {
            tutor: { select: { id: true, nome: true } }
        }
    });

    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const { id } = req.params;

    const item = await prisma.pets.findUnique({
        where: { id: Number(id) },
        include: {
            tutor: { select: { id: true, nome: true } }
        }
    });

    if (!item) {
        return res.status(404).json({ message: "Pet não encontrado." });
    }

    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const { id } = req.params;
    const dados = req.body;

    if (dados.idade !== undefined) {
        dados.idade = Number(dados.idade);
    }

    if (dados.tutorId !== undefined) {
        dados.tutorId = Number(dados.tutorId);
    }

    const item = await prisma.pets.update({
        where: { id: Number(id) },
        data: dados
    });

    res.status(200).json(item);
};

const excluir = async (req, res) => {
    const { id } = req.params;

    await prisma.pets.delete({
        where: { id: Number(id) }
    });

    res.status(204).end();
};

module.exports = {
    cadastrar, 
    listar, 
    buscar, 
    atualizar, 
    excluir
};