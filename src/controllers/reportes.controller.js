import { getConnection } from "../database/database.js";

const obtenerReportes = async (req, res) => {
try {
    const connection = await getConnection();
    const [result] = await connection.query("SELECT * FROM reportes");
    res.json(result);
} catch (error) {
    console.error("Error al obtener reportes:", error);
    res.status(500).json({ message: "Error al obtener reportes" });
}
};

export const methodsReportes = {
obtenerReportes
};
