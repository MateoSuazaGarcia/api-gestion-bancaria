import { getConnection } from "../database/database.js";

const crearPrestamo = async (req, res) => {
try {
    const { usuario_id, monto, plazo } = req.body;
    const connection = await getConnection();
    const query = `INSERT INTO prestamos (usuario_id, monto, plazo) VALUES (?, ?, ?)`;
    const [result] = await connection.query(query, [usuario_id, monto, plazo]);
    res.status(201).json({ message: "Préstamo creado correctamente", id: result.insertId });
} catch (error) {
    res.status(500).json({ message: "Error al crear préstamo" });
}
};

const obtenerPrestamos = async (req, res) => {
try {
    const connection = await getConnection();
    const [result] = await connection.query("SELECT * FROM prestamos");
    res.json(result);
} catch (error) {
    res.status(500).json({ message: "Error al obtener préstamos" });
}
};

const actualizarEstadoPrestamo = async (req, res) => {
try {
    const { id } = req.params;
    const { estado } = req.body;
    const connection = await getConnection();
    const [prestamoRows] = await connection.query("SELECT * FROM prestamos WHERE id = ?", [id]);
    if (prestamoRows.length === 0) return res.status(404).json({ message: "Préstamo no encontrado" });
    const prestamo = prestamoRows[0];
    await connection.query("UPDATE prestamos SET estado = ? WHERE id = ?", [estado, id]);
    if (estado === "aprobado") {
    await connection.query("UPDATE usuarios SET saldo = saldo + ? WHERE id = ?", [prestamo.monto, prestamo.usuario_id]);
    await connection.query("INSERT INTO transacciones (cuenta_id, tipo, monto) VALUES (?, 'deposito', ?)", [prestamo.usuario_id, prestamo.monto]);
    }
    res.json({ message: "Estado del préstamo actualizado correctamente" });
} catch (error) {
    res.status(500).json({ message: "Error al actualizar préstamo" });
}
};

const eliminarPrestamo = async (req, res) => { 
try {
    const { id } = req.params;
    const connection = await getConnection();
    await connection.query("DELETE FROM prestamos WHERE id = ?", [id]);
    res.json({ message: "Préstamo eliminado correctamente" });
} catch (error) {
    res.status(500).json({ message: "Error al eliminar préstamo" });
}
};

const pagarPrestamo = async (req, res) => {
try {
    const { prestamo_id, usuario_id, monto } = req.body;

    if (!prestamo_id || !usuario_id || !monto) {
    return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    const connection = await getConnection();
    await connection.beginTransaction();

    const [prestamos] = await connection.query(
      "SELECT * FROM prestamos WHERE id = ? AND usuario_id = ?",
    [prestamo_id, usuario_id]
    );
    if (prestamos.length === 0) throw new Error("Préstamo no encontrado");

    const prestamo = prestamos[0];
    if (prestamo.estado === "pagado") {
    throw new Error("El préstamo ya está pagado");
    }

    const [usuarios] = await connection.query(
    "SELECT saldo FROM usuarios WHERE id = ?",
    [usuario_id]
    );
    if (usuarios.length === 0) throw new Error("Usuario no encontrado");

    const usuario = usuarios[0];

    if (usuario.saldo < monto)
    throw new Error("Saldo insuficiente para pagar el préstamo");

    const nuevoSaldo = usuario.saldo - monto;

    await connection.query(
    "UPDATE usuarios SET saldo = ? WHERE id = ?",
    [nuevoSaldo, usuario_id]
    );

    await connection.query(
    "UPDATE prestamos SET estado = 'pagado' WHERE id = ?",
    [prestamo_id]
    );

    await connection.query(
    "INSERT INTO transacciones (cuenta_id, tipo, monto) VALUES (?, ?, ?)",
    [usuario_id, "pago_prestamo", monto]
    );

    await connection.commit();

    res.json({
    message: "Pago de préstamo realizado correctamente",
    nuevoSaldo,
    });
} catch (error) {
    const connection = await getConnection();
    await connection.rollback();
    console.error("Error al pagar préstamo:", error);
    res.status(500).json({ message: "Error al pagar préstamo", error: error.message });
}
};



export const methodsPrestamos = {
crearPrestamo,
obtenerPrestamos,
actualizarEstadoPrestamo,
eliminarPrestamo,
pagarPrestamo
};

