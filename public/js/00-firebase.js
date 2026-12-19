/* Ligação com o Firebase: login (Authentication) e dados (Firestore).
   Cada item de cada lista vira um documento separado. */
(function(){
  // Os valores vêm de variáveis de ambiente no momento do build (ver vite.config.ts).
  // Nenhuma chave fica escrita neste arquivo.
  const CONFIG = {
    apiKey: "__FIREBASE_API_KEY__",
    authDomain: "__FIREBASE_AUTH_DOMAIN__",
    projectId: "__FIREBASE_PROJECT_ID__",
    storageBucket: "__FIREBASE_STORAGE_BUCKET__",
    messagingSenderId: "__FIREBASE_MESSAGING_SENDER_ID__",
    appId: "__FIREBASE_APP_ID__"
  };
  const VERSAO = "10.14.1";
  const COLECOES = ['inventario','pecas','observacoes','backups','tarefas','notas','secretarias','usuarios'];
  let SDK = null;
  let ultimo = {};   // último estado enviado/recebido por coleção: {col: {docId: json}}
  let sessaoPronta = false; // só sincroniza depois que os dados da nuvem foram carregados

  const pronto = (async () => {
    try {
      const [app, auth, fs] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${VERSAO}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${VERSAO}/firebase-auth.js`),
        import(`https://www.gstatic.com/firebasejs/${VERSAO}/firebase-firestore.js`)
      ]);
      const a = app.initializeApp(CONFIG);
      SDK = { A: auth, F: fs, auth: auth.getAuth(a), db: fs.getFirestore(a) };
      return true;
    } catch(e) {
      console.error('Firebase indisponível:', e);
      return false;
    }
  })();

  pronto.then(ok => {
    if(!ok) return;
    SDK.A.onAuthStateChanged(SDK.auth, async (u) => {
      if(u && typeof currentOperator !== 'undefined' && currentOperator && !sessaoPronta){
        try { await window.FB.iniciarSessao(); } catch(e) { console.error(e); }
      } else if(!u && typeof currentOperator !== 'undefined' && currentOperator && !sessaoPronta){
        // Sessão local antiga sem login no Firebase: volta para a tela de login
        if(typeof performLogout === 'function') performLogout(true);
      }
    });
  });

  const docId = (id) => String(id).replace(/[\/\s]/g, '_').slice(0, 700);

  function assegurarIds(lista) {
    (lista || []).forEach(i => {
      if(!i.id) i.id = 'it' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    });
    return lista || [];
  }

  async function carregarSetores() {
    const snap = await SDK.F.getDocs(SDK.F.collection(SDK.db, 'setores'));
    const lista = [];
    snap.forEach(d => lista.push(JSON.parse(d.data().dados)));
    return lista;
  }

  async function salvarSetores(lista) {
    const atuais = await SDK.F.getDocs(SDK.F.collection(SDK.db, 'setores'));
    const novos = new Set(lista.map(s => docId(s.sigla)));
    for (const s of lista) {
      await SDK.F.setDoc(SDK.F.doc(SDK.db, 'setores', docId(s.sigla)), { dados: JSON.stringify(s) });
    }
    for (const d of atuais.docs) {
      if (!novos.has(d.id)) await SDK.F.deleteDoc(SDK.F.doc(SDK.db, 'setores', d.id));
    }
    return true;
  }

  function estadoAtual() {
    return {
      inventario: assegurarIds(inventario),
      pecas: assegurarIds(pecasAvulsas),
      observacoes: assegurarIds(observacoesCadastradas),
      backups: assegurarIds(backups),
      tarefas: assegurarIds(tarefasRealizadas),
      notas: assegurarIds(blocoNotas),
      secretarias: assegurarIds(secretariasNotas),
      usuarios: assegurarIds(usuarios)
    };
  }

  async function carregarTudo() {
    const r = {};
    for (const col of COLECOES) {
      const snap = await SDK.F.getDocs(SDK.F.collection(SDK.db, col));
      r[col] = [];
      ultimo[col] = {};
      snap.forEach(d => {
        const json = d.data().dados;
        r[col].push(JSON.parse(json));
        ultimo[col][d.id] = json;
      });
    }
    return r;
  }

  async function sincronizar(mapa) {
    if (!SDK) return false;
    for (const col of COLECOES) {
      const lista = mapa[col] || [];
      ultimo[col] = ultimo[col] || {};
      const atuais = {};
      for (const item of lista) {
        const id = docId(item.id);
        const json = JSON.stringify(item);
        atuais[id] = json;
        if (ultimo[col][id] !== json) {
          await SDK.F.setDoc(SDK.F.doc(SDK.db, col, id), { dados: json });
          ultimo[col][id] = json;
        }
      }
      for (const id of Object.keys(ultimo[col])) {
        if (!(id in atuais)) {
          await SDK.F.deleteDoc(SDK.F.doc(SDK.db, col, id));
          delete ultimo[col][id];
        }
      }
    }
    return true;
  }

  window.FB = {
    pronto,
    async entrar(email, senha) {
      if (!(await pronto) || !SDK) return { ok: false, motivo: 'sem-conexao' };
      try {
        await SDK.A.signInWithEmailAndPassword(SDK.auth, email, senha);
        return { ok: true };
      } catch(e) {
        const invalido = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email'];
        return { ok: false, motivo: invalido.includes(e.code) ? 'senha' : 'sem-conexao' };
      }
    },
    async recuperarSenha(email) {
      if (!(await pronto) || !SDK) return { ok: false };
      try {
        await SDK.A.sendPasswordResetEmail(SDK.auth, email);
      } catch(e) { /* não revela se o e-mail existe */ }
      return { ok: true };
    },
    async sair() {
      if (SDK) { try { await SDK.A.signOut(SDK.auth); } catch(e) {} }
      ultimo = {};
      sessaoPronta = false;
    },
    carregarSetores() { return carregarSetores(); },
    salvarSetores(lista) { return salvarSetores(lista); },
    usuarioLogado() { return !!(SDK && SDK.auth.currentUser); },
    // Após o login: se a nuvem já tem dados, usa a nuvem; se estiver vazia, sobe os dados deste navegador.
    async iniciarSessao() {
      try { definirSetores(await carregarSetores()); } catch(e) { console.error('Setores não carregados:', e); }
      const remoto = await carregarTudo();
      const temRemoto = COLECOES.some(c => remoto[c].length > 0);
      if (temRemoto) {
        inventario = remoto.inventario;
        pecasAvulsas = remoto.pecas;
        observacoesCadastradas = remoto.observacoes;
        backups = remoto.backups;
        tarefasRealizadas = remoto.tarefas;
        blocoNotas = remoto.notas;
        secretariasNotas = remoto.secretarias;
        usuarios = remoto.usuarios;
        if (typeof switchView === 'function' && typeof viewAtual !== 'undefined') switchView(viewAtual);
      } else {
        await sincronizar(estadoAtual());
      }
      sessaoPronta = true;
      return true;
    },
    sincronizar(mapa) { if(!sessaoPronta) return Promise.resolve(false); return sincronizar(mapa || estadoAtual()); },
    estadoAtual
  };

  // Link "Esqueci minha senha" embaixo do campo de senha da tela de login
  function adicionarEsqueciSenha() {
    const senha = document.getElementById('loginGatePassword');
    if (!senha || document.getElementById('linkEsqueciSenha')) return;
    const link = document.createElement('a');
    link.id = 'linkEsqueciSenha';
    link.href = '#';
    link.textContent = 'Esqueci minha senha';
    link.style.cssText = 'font-size:12px;color:#4A1450;text-decoration:underline;white-space:nowrap;cursor:pointer;';
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = (document.getElementById('loginGateEmail')?.value || '').trim();
      const msg = email
        ? 'Se este e-mail estiver cadastrado, você vai receber o link para criar uma nova senha. Verifique também a caixa de spam.'
        : 'Digite seu e-mail no campo acima e clique em "Esqueci minha senha".';
      if (email) await window.FB.recuperarSenha(email);
      if (typeof showToast === 'function') showToast(msg); else alert(msg);
    });
    const linha = document.createElement('div');
    linha.style.cssText = 'display:flex;justify-content:flex-end;width:100%;margin-top:6px;';
    linha.appendChild(link);
    // sobe até o bloco do campo (fora do container com o ícone do olho) e insere depois dele
    let bloco = senha;
    while (bloco.parentElement && bloco.parentElement.id !== 'loginGateForm') bloco = bloco.parentElement;
    bloco.insertAdjacentElement('afterend', linha);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', adicionarEsqueciSenha);
  else adicionarEsqueciSenha();
})();
