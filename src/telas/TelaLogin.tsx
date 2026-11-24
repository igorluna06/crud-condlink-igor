import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { entrar, Sessao } from '../api/login';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { mensagemDe } from '../servicos/http';

interface TelaLoginProps {
  aoEntrar: (sessao: Sessao) => void;
}

export function TelaLogin({ aoEntrar }: TelaLoginProps) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  // ALTERAÇÃO 1: controla se a senha aparece em texto ou em bolinhas.
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function tocarEntrar() {
    if (!usuario.trim() || !senha) {
      setErro('Informe usuário e senha.');
      return;
    }
    setCarregando(true);
    setErro('');
    try {
      const sessao = await entrar(usuario.trim(), senha);
      aoEntrar(sessao);
    } catch (e) {
      setErro(mensagemDe(e));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <View style={styles.tela}>
      <Text style={styles.marca}>Condlink</Text>
      <Text style={styles.subtitulo}>Moradores da minha unidade</Text>

      <Campo
        rotulo="Usuário"
        value={usuario}
        onChangeText={setUsuario}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Campo
        rotulo="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry={!mostrarSenha}
      />
      {/* ALTERAÇÃO 1: link que alterna entre mostrar e ocultar a senha. */}
      <Pressable onPress={() => setMostrarSenha(!mostrarSenha)} style={styles.alternar}>
        <Text style={styles.alternarTexto}>
          {mostrarSenha ? '🙈 Ocultar senha' : '👁 Mostrar senha'}
        </Text>
      </Pressable>

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <Botao rotulo="Entrar" aoTocar={tocarEntrar} carregando={carregando} />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F1F5F9',
  },
  marca: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#0F1B33',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 32,
  },
  erro: {
    color: '#DC2626',
    marginBottom: 12,
    textAlign: 'center',
  },
  alternar: {
    alignSelf: 'flex-end',
    marginTop: -6,
    marginBottom: 16,
  },
  alternarTexto: {
    color: '#14A5C4',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
