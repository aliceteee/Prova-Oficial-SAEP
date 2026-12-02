const prisma = require("../data/prisma");
const { descriptografar } = require("./tutores.controller");

const cadastrar = async (req, res) => {
    const { data, petId } = req.body;

    const item = await prisma.agendamentos.create({
        data: {
            data: new Date(data),
            petId: Number(petId),
            funcionarioId: req.usuario.id
        }
    });

    res.status(201).json(item);
};

const listar = async (req, res) => {
    const lista = await prisma.agendamentos.findMany({
        orderBy: {
            data: "asc"
        },
        include: {
            pet: {
                include: {
                    tutor: true
                }
            },
            funcionario: {
                select: {
                    id: true,
                    nome: true
                }
            }
        }
    });

    lista.forEach(item => {
        item.pet.tutor.cpf = descriptografar(item.pet.tutor.cpf);
    });

    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const { id } = req.params;

    const item = await prisma.agendamentos.findUnique({
        where: {
            id: Number(id)
        },
        include: {
            pet: {
                include: {
                    tutor: true
                }
            },
            funcionario: {
                select: {
                    id: true,
                    nome: true
                }
            }
        }
    });

    if (!item) {
        return res.status(404).json({
            message: "Agendamento não encontrado."
        });
    }

    item.pet.tutor.cpf = descriptografar(item.pet.tutor.cpf);

    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const { id } = req.params;
    const { data } = req.body;

    const item = await prisma.agendamentos.update({
        where: {
            id: Number(id)
        },
        data: {
            data: new Date(data)
        }
    });

    res.status(200).json(item);
};

const excluir = async (req, res) => {
    const { id } = req.params;

    await prisma.agendamentos.delete({
        where: {
            id: Number(id)
        }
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