const jsonwebtoken = require("jsonwebtoken");

const validate = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Token não informado."
        });
    }

    try {
        const usuario = jsonwebtoken.verify(
            token,
            process.env.SECRET_JWT
        );

        req.usuario = usuario;

        return next();
    } catch (error) {
        return res.status(401).json({
            message: "Token inválido ou expirado."
        });
    }
};

module.exports = validate;