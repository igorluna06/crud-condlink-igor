// Tira tudo que não é dígito: "(16) 3333-4444" vira "1633334444".
export function somenteDigitos(texto?: string): string {
  return (texto ?? '').replace(/\D/g, '');
}

// "11122233344" vira "111.222.333-44". Se não tiver 11 dígitos, devolve como veio.
export function formatarCpf(cpf?: string): string {
  const d = somenteDigitos(cpf);
  if (d.length !== 11) {
    return cpf ?? '';
  }
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// "33334444" vira "3333-4444"; com DDD, "(16) 3333-4444".
export function formatarTelefone(ddd?: string, numero?: string): string {
  const n = somenteDigitos(numero);
  if (!n) {
    return '';
  }
  const corte = n.length - 4;
  const meio = `${n.slice(0, corte)}-${n.slice(corte)}`;
  return ddd ? `(${somenteDigitos(ddd)}) ${meio}` : meio;
}

// O caminho inverso: "(16) 3333-4444" vira { ddd: "16", numero: "33334444" }.
export function separarTelefone(texto: string): { ddd: string; numero: string } {
  const d = somenteDigitos(texto);
  if (d.length < 10) {
    return { ddd: '', numero: d };
  }
  return { ddd: d.slice(0, 2), numero: d.slice(2) };
}

// ALTERAÇÃO 3: máscaras aplicadas ENQUANTO o usuário digita.
// Só põe o ponto/traço quando já existe o dígito seguinte, para o
// apagar (backspace) continuar funcionando normalmente.

// "1112223" vira "111.222.3"; completo, "111.222.333-44".
export function mascaraCpf(texto: string): string {
  const d = somenteDigitos(texto).slice(0, 11);
  let saida = d.slice(0, 3);
  if (d.length > 3) saida += `.${d.slice(3, 6)}`;
  if (d.length > 6) saida += `.${d.slice(6, 9)}`;
  if (d.length > 9) saida += `-${d.slice(9)}`;
  return saida;
}

// "1633334444" vira "(16) 3333-4444"; com 11 dígitos, "(16) 99999-4444".
export function mascaraTelefone(texto: string): string {
  const d = somenteDigitos(texto).slice(0, 11);
  if (d.length <= 2) {
    return d ? `(${d}` : '';
  }
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  let numero = resto;
  if (resto.length > 8) {
    numero = `${resto.slice(0, 5)}-${resto.slice(5)}`;
  } else if (resto.length > 4) {
    numero = `${resto.slice(0, 4)}-${resto.slice(4)}`;
  }
  return `(${ddd}) ${numero}`;
}
