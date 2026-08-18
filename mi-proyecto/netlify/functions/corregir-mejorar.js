exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Falta la API Key de Gemini en las variables de entorno.' })
      };
    }

    const data = JSON.parse(event.body || '{}');
    const { texto, accion } = data;

    if (!texto) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'El texto es requerido.' })
      };
    }

    let prompt = '';
    if (accion === 'corregir') {
      prompt = `Actúa como un supervisor experto en cobranzas para Naranja X en Argentina. Corrige la ortografía, gramática, puntuación y estilo del siguiente mensaje manteniendo un tono profesional, claro y respetuoso: "${texto}"`;
    } else {
      prompt = `Actúa como un experto en comunicación efectiva para cobranzas de Naranja X en Argentina. Mejora la redacción del siguiente mensaje para que sea persuasivo, firme pero empático, claro y enfocado en lograr el compromiso de pago: "${texto}"`;
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const resData = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: resData.error?.message || 'Error en Gemini API.' })
      };
    }

    const resultadoTexto = resData.candidates?.[0]?.content?.parts?.[0]?.text || 'No se pudo procesar el texto.';

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ texto: resultadoTexto.trim() })
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Error interno: ' + error.message })
    };
  }
};
