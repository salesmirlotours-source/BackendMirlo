import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    // 1. Recibimos los datos del formulario (Frontend envía "name")
    const body = await request.json();
    const { name, email, password, confirmPassword } = body;

    // 2. Validación básica
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Faltan datos obligatorios" },
        { status: 400 }
      );
    }

    // 3. PREPARAMOS EL PAYLOAD PARA FLASK
    // AQUÍ ESTÁ LA CORRECCIÓN: Mapeamos 'name' -> 'nombre'
    const payload = {
      nombre: name,  // <--- ¡IMPORTANTE! Flask pide "nombre"
      email: email,
      password: password
      // apellido, telefono, pais son opcionales según tu backend,
      // si los añades al formulario, agrégalos aquí.
    };

    console.log("➡️ Enviando a Flask:", payload);

    const res = await fetch(`${process.env.API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || "Error en el registro" },
        { status: res.status }
      );
    }

    return NextResponse.json(data, { status: 201 });

  } catch (error) {
    console.error("Error en API Route:", error);
    return NextResponse.json(
      { message: "Error interno del servidor Next.js" },
      { status: 500 }
    );
  }
}