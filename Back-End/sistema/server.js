require("dotenv").config();

const express = require("express");
const cors = require("cors");

const funcionarios = require("./src/routes/funcionarios.routes");
const tutores = require("./src/routes/tutores.routes");
const pets = require("./src/routes/pets.routes");
const agendamentos = require("./src/routes/agendamentos.routes");

const app = express();

app.use(express.json());
app.use(cors());

app.use("/funcionarios", funcionarios);
app.use("/tutores", tutores);
app.use("/pets", pets);
app.use("/agendamentos", agendamentos);

app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(400).json({
        message: "Não foi possível realizar a operação."
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});