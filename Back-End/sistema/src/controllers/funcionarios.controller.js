const prisma = require("../data/prisma");
const bcrypt = require("bcrypt");
const jsonwebtoken = require("jsonwebtoken");

const login = async (req, res) => {
    const { login, senha } = req.body;

    if (!login || !senha) {
        return res.status(400).json({
            message: "Preencha todos os campos."
        });
    }

    const funcionario = await prisma.funcionarios.findUnique({
        where: { login }
    });

    if (!funcionario) {
        return res.status(401).json({
            message: "Login ou senha inválidos."
        });
    }

    const senhaValida = await bcrypt.compare(
        senha,
        funcionario.senha
    );

    if (!senhaValida) {
        return res.status(401).json({
            message: "Login ou senha inválidos."
        });
    }

    const token = jsonwebtoken.sign(
        {
            id: funcionario.id,
            nome: funcionario.nome
        },
        process.env.SECRET_JWT,
        { expiresIn: "30m" }
    );

    res.status(200).json({
        token,
        id: funcionario.id,
        nome: funcionario.nome
    });
};

module.exports = {
    login
};