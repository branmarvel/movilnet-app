import { parseMovilnetHTML, fetchMovilnetBalance } from '../movilnetService';

describe('Movilnet Service', () => {
  let originalFetch: typeof global.fetch;

  beforeAll(() => {
    originalFetch = global.fetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('parseMovilnetHTML', () => {
    test('should extract balance, state, and cut date from valid HTML', () => {
      const mockHTML = `
        <div class="consulta-abono">
          <div><span>Saldo Bs.:</span> 450,50 </div>
          <div><span>Estado:</span> Activo </div>
          <div><span>D&iacute;a de corte:</span> 15 de cada mes </div>
        </div>
      `;
      const result = parseMovilnetHTML(mockHTML);
      expect(result).not.toBeNull();
      expect(result?.saldo).toBe('450,50');
      expect(result?.estado).toBe('Activo');
      expect(result?.corte).toBe('15 de cada mes');
    });

    test('should return null if Saldo Bs. is not found', () => {
      const mockHTML = `<div>Some unrelated text</div>`;
      const result = parseMovilnetHTML(mockHTML);
      expect(result).toBeNull();
    });

    test('should set Desconocido if status or cut date are missing', () => {
      const mockHTML = `
        <div><span>Saldo Bs.:</span> 10.00 </div>
      `;
      const result = parseMovilnetHTML(mockHTML);
      expect(result).not.toBeNull();
      expect(result?.saldo).toBe('10.00');
      expect(result?.estado).toBe('Desconocido');
      expect(result?.corte).toBe('Desconocido');
    });
  });

  describe('fetchMovilnetBalance', () => {
    test('should fetch and parse balance successfully via primary URL', async () => {
      const mockHTML = `
        <div><span>Saldo Bs.:</span> 120.00 </div>
        <div><span>Estado:</span> Activo </div>
        <div><span>D&iacute;a de corte:</span> 08 </div>
      `;
      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('movilnet.com.ve')) {
          return Promise.resolve({
            text: () => Promise.resolve(mockHTML)
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      }) as jest.Mock;

      const data = await fetchMovilnetBalance('04161234567');
      expect(data.saldo).toBe('120.00');
      expect(data.estado).toBe('Activo');
      expect(data.corte).toBe('08');
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    test('should fallback to direct IP if DNS or primary URL fails', async () => {
      const mockHTML = `
        <div><span>Saldo Bs.:</span> 350.00 </div>
        <div><span>Estado:</span> Suspendido </div>
        <div><span>D&iacute;a de corte:</span> 22 </div>
      `;
      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('movilnet.com.ve')) {
          return Promise.reject(new Error('DNS Failure'));
        }
        if (url.includes('190.76.240.244')) {
          return Promise.resolve({
            text: () => Promise.resolve(mockHTML)
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      }) as jest.Mock;

      const data = await fetchMovilnetBalance('04161234567');
      expect(data.saldo).toBe('350.00');
      expect(data.estado).toBe('Suspendido');
      expect(data.corte).toBe('22');
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    test('should throw error if input phone is invalid', async () => {
      await expect(fetchMovilnetBalance('123')).rejects.toThrow('Número de teléfono inválido');
    });

    test('should throw descriptive error if HTML parsing fails', async () => {
      global.fetch = jest.fn().mockImplementation(() => {
        return Promise.resolve({
          text: () => Promise.resolve('<html>Error Page</html>')
        });
      }) as jest.Mock;

      await expect(fetchMovilnetBalance('04161234567')).rejects.toThrow('No se pudo obtener el saldo. Verifica el número.');
    });
  });
});
