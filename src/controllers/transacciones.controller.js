import { getConnection } from "../database/database.js";

const crearTransaccion = async (req, res) => {
try {
    const { cuenta_id, tipo, monto } = req.body;

    if (!cuenta_id || !tipo || !monto) {
    return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    const connection = await getConnection();
    const [usuarios] = await connection.query("SELECT * FROM usuarios WHERE id = ?", [cuenta_id]);
    if (usuarios.length === 0) {
    return res.status(404).json({ message: "Cuenta no encontrada" });
    }

    const usuario = usuarios[0];
    let nuevoSaldo = usuario.saldo;

    if (tipo === "deposito") {
    nuevoSaldo += monto;
    await connection.query("UPDATE reportes SET historico_ingresos = historico_ingresos + ? WHERE usuario_id = ?", [monto, cuenta_id]);
    } else if (tipo === "retiro") {
    if (usuario.saldo < monto) {
        return res.status(400).json({ message: "Saldo insuficiente" });
    }
    nuevoSaldo -= monto;
    await connection.query("UPDATE reportes SET historico_egresos = historico_egresos + ? WHERE usuario_id = ?", [monto, cuenta_id]);
    } else {
    return res.status(400).json({ message: "Tipo de transacción no válido" });
    }

    await connection.query("UPDATE usuarios SET saldo = ? WHERE id = ?", [nuevoSaldo, cuenta_id]);

    await connection.query(
    "INSERT INTO transacciones (cuenta_id, tipo, monto) VALUES (?, ?, ?)",
    [cuenta_id, tipo, monto]
    );

    res.status(201).json({ message: "Transacción registrada con éxito", nuevoSaldo });
} catch (error) {
    console.error("Error al crear transacción:", error);
    res.status(500).json({ message: "Error al crear transacción" });
}
};

const obtenerTransacciones = async (req, res) => {
try {
    const connection = await getConnection();
    const [result] = await connection.query("SELECT * FROM transacciones");
    res.json(result);
} catch (error) {
    console.error("Error al obtener transacciones:", error);
    res.status(500).json({ message: "Error al obtener transacciones" });
}
};

const realizarTransaccion = async (req, res) => {
const { emisor_id, receptor_id, monto } = req.body;

if (!emisor_id || !receptor_id || !monto) {
    return res.status(400).json({ message: "Faltan datos de la transacción" });
}

const connection = await getConnection();

try {
    await connection.beginTransaction();

    const [emisor] = await connection.query("SELECT saldo FROM usuarios WHERE id = ?", [emisor_id]);
    if (emisor.length === 0) throw new Error("El emisor no existe");
    if (emisor[0].saldo < monto) throw new Error("Saldo insuficiente");

    const [receptor] = await connection.query("SELECT saldo FROM usuarios WHERE id = ?", [receptor_id]);
    if (receptor.length === 0) throw new Error("El receptor no existe");

    await connection.query("UPDATE usuarios SET saldo = saldo - ? WHERE id = ?", [monto, emisor_id]);
    await connection.query("UPDATE usuarios SET saldo = saldo + ? WHERE id = ?", [monto, receptor_id]);

    await connection.query(
    "INSERT INTO transacciones (cuenta_id, tipo, monto) VALUES (?, ?, ?)",
    [emisor_id, "transferencia_envio", monto]
    );
    await connection.query(
    "INSERT INTO transacciones (cuenta_id, tipo, monto) VALUES (?, ?, ?)",
    [receptor_id, "transferencia_recepcion", monto]
    );

    await connection.query("UPDATE reportes SET historico_egresos = historico_egresos + ? WHERE usuario_id = ?", [monto, emisor_id]);
    await connection.query("UPDATE reportes SET historico_ingresos = historico_ingresos + ? WHERE usuario_id = ?", [monto, receptor_id]);

    await connection.commit();

    res.json({ message: "Transacción realizada con éxito" });
} catch (error) {
    await connection.rollback();
    console.error("Error en la transacción:", error);
    res.status(500).json({ message: "Error en la transacción", error: error.message });
} finally {
    connection.release();
}
};

export const methodsTransacciones = {
crearTransaccion,
obtenerTransacciones,
realizarTransaccion
};
