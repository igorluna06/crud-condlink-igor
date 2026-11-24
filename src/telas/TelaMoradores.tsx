import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { cadastrarMorador, DadosMorador, MORADOR_VAZIO } from '../api/cadastrarMorador';
import { editarMorador } from '../api/editarMorador';
import { inativarMorador } from '../api/inativarMorador';
import { listarMoradores, Morador } from '../api/listarMoradores';
import { Sessao } from '../api/login';
import { nomeDaUnidade, Unidade } from '../api/unidade';
import { Botao } from '../componentes/Botao';
import { ConfirmarInativacao } from '../componentes/ConfirmarInativacao';
import { FormularioMorador } from '../componentes/FormularioMorador';
import { mensagemDe } from '../servicos/http';
import { formatarCpf, formatarTelefone } from '../utils/formatar';

interface TelaMoradoresProps {
  sessao: Sessao;
  unidade: Unidade;
}

export function TelaMoradores({ sessao, unidade }: TelaMoradoresProps) {
  const [moradores, setMoradores] = useState<Morador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [cadastrando, setCadastrando] = useState(false);
  const [editando, setEditando] = useState<Morador | null>(null);
  const [inativando, setInativando] = useState<Morador | null>(null);
  // ALTERAÇÃO 2: texto digitado na busca. Filtra a lista sem chamar a API de novo.
  const [busca, setBusca] = useState('');

  const termo = busca.trim().toLowerCase();
  const filtrados = termo
    ? moradores.filter((morador) => morador.nome.toLowerCase().includes(termo))
    : moradores;

  async function carregar() {
    setCarregando(true);
    setErro('');
    try {
      setMoradores(await listarMoradores(sessao));
    } catch (e) {
      setErro(mensagemDe(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [sessao.token]);

  async function salvarNovo(dados: DadosMorador) {
    await cadastrarMorador(sessao, dados);
    setCadastrando(false);
    await carregar();
  }

  async function salvarEdicao(dados: DadosMorador) {
    if (!editando) {
      return;
    }
    await editarMorador(sessao, editando.id, dados);
    setEditando(null);
    await carregar();
  }

  async function confirmarInativacao() {
    if (!inativando) {
      return;
    }
    await inativarMorador(sessao, inativando.id);
    setInativando(null);
    await carregar();
  }

  return (
    <View style={styles.tela}>
      <Botao
        rotulo="+ Cadastrar novo morador na unidade"
        aoTocar={() => setCadastrando(true)}
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {/* ALTERAÇÃO 2: campo de busca e contador de moradores. */}
      <TextInput
        style={styles.busca}
        value={busca}
        onChangeText={setBusca}
        placeholder="🔍 Buscar morador pelo nome"
        placeholderTextColor="#94A3B8"
        autoCorrect={false}
      />
      <Text style={styles.contador}>
        {termo
          ? `${filtrados.length} de ${moradores.length} morador(es) encontrados`
          : `${moradores.length} morador(es) ativo(s) na unidade`}
      </Text>

      <FlatList
        data={filtrados}
        keyExtractor={(morador) => morador.id}
        refreshing={carregando}
        onRefresh={carregar}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <View style={styles.cartao}>
            <Text style={styles.nome}>{item.nome}</Text>
            <Text style={styles.detalhe}>CPF: {formatarCpf(item.cpf ?? '') || '-'}</Text>
            <Text style={styles.detalhe}>Telefone: {telefoneDe(item) || '-'}</Text>
            <View style={styles.acoes}>
              <View style={styles.acao}>
                <Botao
                  rotulo="Editar morador"
                  variante="secundario"
                  aoTocar={() => setEditando(item)}
                />
              </View>
              <View style={styles.acao}>
                <Botao
                  rotulo="Inativar"
                  variante="perigo"
                  aoTocar={() => setInativando(item)}
                />
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          carregando ? undefined : (
            <Text style={styles.vazio}>
              {termo
                ? `Nenhum morador com "${busca.trim()}" no nome.`
                : `Nenhum outro morador ativo em ${nomeDaUnidade(unidade)}.`}
            </Text>
          )
        }
      />

      {cadastrando && (
        <FormularioMorador
          titulo="Novo morador"
          unidade={unidade}
          inicial={MORADOR_VAZIO}
          aoSalvar={salvarNovo}
          aoCancelar={() => setCadastrando(false)}
        />
      )}

      {editando && (
        <FormularioMorador
          titulo="Editar morador"
          unidade={unidade}
          inicial={paraFormulario(editando)}
          telefoneTravado
          aoSalvar={salvarEdicao}
          aoCancelar={() => setEditando(null)}
        />
      )}

      {inativando && (
        <ConfirmarInativacao
          nome={inativando.nome}
          aoConfirmar={confirmarInativacao}
          aoCancelar={() => setInativando(null)}
        />
      )}
    </View>
  );
}

function telefoneDe(morador: Morador): string {
  return formatarTelefone(undefined, morador.telefone ?? '');
}

function paraFormulario(morador: Morador): DadosMorador {
  return {
    nome: morador.nome,
    cpf: formatarCpf(morador.cpf ?? ''),
    email: morador.email ?? '',
    telefone: telefoneDe(morador),
  };
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 16,
  },
  lista: {
    paddingTop: 4,
  },
  busca: {
    backgroundColor: '#FFFFFF',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#0F1B33',
    marginTop: 12,
  },
  contador: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  nome: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F1B33',
    marginBottom: 4,
  },
  detalhe: {
    fontSize: 14,
    color: '#475569',
  },
  acoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  acao: {
    flex: 1,
  },
  erro: {
    color: '#DC2626',
    marginTop: 12,
  },
  vazio: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 24,
  },
});
