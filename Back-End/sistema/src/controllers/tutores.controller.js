const prisma = require("../data/prisma");
const crypto = require("crypto");

const criptografar = (texto) => {
    const chave = Buffer.from(process.env.SECRET_AES, "hex");
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", chave, iv);

    let dados = cipher.update(texto, "utf8", "hex");
    dados += cipher.final("hex");

    return `${iv.toString("hex")}:${cipher.getAuthTag().toString("hex")}:${dados}`;
};

const descriptografar = (texto) => {
    const chave = Buffer.from(process.env.SECRET_AES, "hex");
    const [iv, tag, dados] = texto.split(":");

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm", chave, Buffer.from(iv, "hex")
    );

    decipher.setAuthTag(Buffer.from(tag, "hex"));

    return decipher.update(dados, "hex", "utf8") +
        decipher.final("utf8");
};

const cadastrar = async (req, res) => {
    const { nome, cpf, telefone, email } = req.body;

    const item = await prisma.tutores.create({
        data: {
            nome,
            cpf: criptografar(cpf),
            telefone,
            email
        }
    });

    res.status(201).json({
        ...item,
        cpf: descriptografar(item.cpf)
    });
};

const listar = async (req, res) => {
    const lista = await prisma.tutores.findMany();

    res.status(200).json(lista.map(item => ({
        ...item,
        cpf: descriptografar(item.cpf)
    })));
};

const buscar = async (req, res) => {
    const { id } = req.params;

    const item = await prisma.tutores.findUnique({
        where: { id: Number(id) }
    });

    if (!item) {
        return res.status(404).json({
            message: "Tutor não encontrado."
        });
    }

    res.status(200).json({
        ...item,
        cpf: descriptografar(item.cpf)
    });
};

const pesquisar = async (req, res) => {
    const { nome } = req.query;

    const lista = await prisma.tutores.findMany({
        where: {
            nome: { contains: nome || "" }
        }
    });

    res.status(200).json(lista.map(item => ({
        ...item,
        cpf: descriptografar(item.cpf)
    })));
};

const atualizar = async (req, res) => {
    const { id } = req.params;
    const { nome, cpf, telefone, email } = req.body;

    const item = await prisma.tutores.update({
        where: { id: Number(id) },
        data: {
            nome,
            cpf: cpf !== undefined ? criptografar(cpf) : undefined,
            telefone,
            email
        }
    });

    res.status(200).json({
        ...item,
        cpf: descriptografar(item.cpf)
    });
};

const excluir = async (req, res) => {
    const { id } = req.params;

    await prisma.tutores.delete({
        where: { id: Number(id) }
    });

    res.status(204).end();
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    pesquisar,
    atualizar,
    excluir,
    criptografar,
    descriptografar
};