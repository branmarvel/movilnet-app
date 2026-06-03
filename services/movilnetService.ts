export interface MovilnetBalanceData {
  saldo: string;
  estado: string;
  corte: string;
}

/**
 * Parses Movilnet HTML response to extract balance details.
 */
export const parseMovilnetHTML = (html: string): MovilnetBalanceData | null => {
  const saldoMatch = html.match(/Saldo Bs\.:\s*<\/span>\s*(.*?)\s*<\/div>/i);
  const estadoMatch = html.match(/Estado\s*:\s*<\/span>\s*(.*?)\s*<\/div>/i);
  const corteMatch = html.match(/D&iacute;a de corte:\s*<\/span>\s*(.*?)\s*<\/div>/i);

  if (!saldoMatch) return null;

  return {
    saldo: saldoMatch[1].trim(),
    estado: estadoMatch ? estadoMatch[1].trim() : 'Desconocido',
    corte: corteMatch ? corteMatch[1].trim() : 'Desconocido',
  };
};

/**
 * Fetches balance from Movilnet servers.
 */
export const fetchMovilnetBalance = async (phoneNumber: string): Promise<MovilnetBalanceData> => {
  if (!phoneNumber || phoneNumber.length < 11) {
    throw new Error('Número de teléfono inválido');
  }

  const fetchConfig = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; SM-G960U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.181 Mobile Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Origin': 'http://www.movilnet.com.ve',
      'Referer': 'http://www.movilnet.com.ve/consultarabono/Balance'
    },
    body: `telefono=${phoneNumber}`,
  };

  let response;
  try {
    response = await fetch('http://www.movilnet.com.ve/consultarabono/Chek?watch=c', fetchConfig);
  } catch (e) {
    // Fallback: If DNS or standard routing fails inside Emulator, connect by direct IP
    response = await fetch('http://190.76.240.244/consultarabono/Chek?watch=c', {
      ...fetchConfig,
      headers: { ...fetchConfig.headers, 'Host': 'www.movilnet.com.ve' }
    });
  }

  const html = await response.text();
  const data = parseMovilnetHTML(html);

  if (!data) {
    throw new Error('No se pudo obtener el saldo. Verifica el número.');
  }

  return data;
};
