const musicasPorEstilo = {
  folclorica: ['Asa Branca.txt', 'Polegares.txt', 'Parabens.txt'],
  popular: ['Trem bala.txt','Alecrim Dourado.txt','Era Uma Casa.txt','Anunciação.txt'],
  gospel: ['A ele a gloria.txt','Deus me ama.txt','Lindo és.txt','Faz chover.txt','Lugar Secreto.txt','Pra Sempre.txt','Hey Pai.txt','Algo Novo.txt'],
  melodia:['Polegares.txt', 'Borboletinha.txt','Boi da cara preta.txt','Atirei o pau no gato.txt','Marcha Soldado.txt','Cai Cai Balao.txt','Seu Lobato.txt','Parabéns pra você.txt','Asa Branca.txt','Pastorzinho.txt','Ciranda Cirandinha.txt'] 
};

const notasEquivalentes = [
  ['C'],
  ['Db'],   // Db em vez de C#
  ['D'],
  ['Eb'],   // Eb em vez de D#
  ['E'],
  ['F'],
  ['Gb'],   // Gb em vez de F#
  ['G'],
  ['Ab'],   // Ab em vez de G#
  ['A'],
  ['Bb'],   // Bb em vez de A#
  ['B']
];

let cifraOriginal = '';
let cifraAtual = '';

function atualizarListaMusicas() {
  const estilo = document.getElementById('estilo').value;
  const select = document.getElementById('musica');
  select.innerHTML = '';

  musicasPorEstilo[estilo].sort().forEach(nome => {
    const opt = document.createElement('option');
    opt.value = `${estilo}/${nome}`;
    opt.textContent = nome.replace('.txt', '').replace(/_/g, ' ');
    select.appendChild(opt);
  });

  carregarMusica();
}

function carregarMusica() {
  const cifraEl = document.getElementById('cifra');
  cifraEl.innerText = '⏳ Carregando cifra...';

  const select = document.getElementById('musica');
  const caminho = 'musicas/' + select.value;

  fetch(caminho)
    .then(r => {
      if (!r.ok) throw new Error('Erro: ' + r.status);
      return r.text();
    })
    .then(texto => {
      cifraOriginal = texto;
      cifraAtual = texto;
      cifraEl.innerText = texto;
      cifraEl.scrollIntoView({ behavior: 'smooth' });
    })
    .catch(err => {
      cifraEl.innerText = '❌ Erro ao carregar música.';
      console.error(err);
    });
}

function acordeParaIndice(acorde) {
  const mapaSustenidoParaBemol = {
    'C#': 'Db',
    'D#': 'Eb',
    'F#': 'Gb',
    'G#': 'Ab',
    'A#': 'Bb'
  };

  let acordeBase = acorde;
  if (mapaSustenidoParaBemol[acorde]) {
    acordeBase = mapaSustenidoParaBemol[acorde];
  }

  for (let i = 0; i < notasEquivalentes.length; i++) {
    if (notasEquivalentes[i][0] === acordeBase) return i;
  }
  return -1;
}

function indiceParaAcorde(idx) {
  idx = idx % notasEquivalentes.length;
  return notasEquivalentes[idx][0];
}

function transpor(semitons) {
  const cifraEl = document.getElementById('cifra');
  if (!cifraAtual) return;

  const regexAcordes = /\b([A-G])(b|#)?(m|maj7|7|sus4|sus2|dim|aug|m7|add9)?\b/g;

  // Aqui a correção: usa cifraAtual e não cifraOriginal
  cifraAtual = cifraAtual.replace(regexAcordes, (match, nota, alteracao, complemento) => {
    const base = nota + (alteracao || '');
    const idx = acordeParaIndice(base);

    if (idx === -1) return match;

    let novoIdx = (idx + semitons + notasEquivalentes.length) % notasEquivalentes.length;
    const novoAcorde = indiceParaAcorde(novoIdx);

    return novoAcorde + (complemento || '');
  });

  cifraEl.innerText = cifraAtual;
}

function resetCifra() {
  cifraAtual = cifraOriginal;
  document.getElementById('cifra').innerText = cifraOriginal;
}

function copiarCifra() {
  navigator.clipboard.writeText(cifraAtual)
    .then(() => alert('Cifra copiada para a área de transferência!'))
    .catch(() => alert('Não foi possível copiar a cifra.'));
}

function toggleMenu() {
  document.querySelector('.menu').classList.toggle('active');
}

window.onload = () => {
  atualizarListaMusicas();
};
