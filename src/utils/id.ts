/**
 * Gera um identificador único o suficiente para uso local (chave primária no
 * SQLite e nome de arquivo de imagem). Evita depender de um pacote externo de
 * UUID só para isso.
 */
export function generateId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${random}`;
}
