// Configuração do Canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;


// Criando a nave
const nave = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  angulo: 0
};

let vidas = 3;
let ultimoDano = -Infinity;

let estadoJogo = "menu";

let idFrame = null;

let audioCtx = null;

let pontos = 0;
let ondaAtual = 1;

let inicioJogo = performance.now();
let recorde = Number(localStorage.getItem("recorde")) || 0;


// Teclas do jogador
const teclas = {
  w: false,
  a: false,
  s: false,
  d: false
};


// Criando as estrelas
const estrelas = [];

for (let i = 0; i < 300; i++) {
  estrelas.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height
  });
}


// Criando os asteroides
const asteroides = [];

for (let i = 0; i < 15; i++) {
  asteroides.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    raio: 30,
    velX: Math.random() * 10 - 5,
    velY: Math.random() * 10 - 5
  });
}

const projeteis = [];

const particulas = [];

for (const asteroide of asteroides) {
  asteroide.pontos = [];

  const quantidade = 10;

  for (let i = 0; i < quantidade; i++) {
    const angulo = (i / quantidade) * Math.PI * 2;
    const raio = asteroide.raio * (0.7 + Math.random() * 0.3);

    asteroide.pontos.push({
      x: Math.cos(angulo) * raio,
      y: Math.sin(angulo) * raio
    });
  }
}

let mousePressionado = false;
let ultimoDisparo = -Infinity;
const intervaloDisparo = 135;

// Posição do mouse
const mouse = {
  x: canvas.width / 2,
  y: 0
};

//criar explosão
function criarExplosao(x, y) {
  for (let i = 0; i < 25; i++) {
    const angulo = Math.random() * Math.PI * 2;
    const velocidade = 1 + Math.random() * 4;

    particulas.push({
      x: x,
      y: y,
      velX: Math.cos(angulo) * velocidade,
      velY: Math.sin(angulo) * velocidade,
      tamanho: 2 + Math.random() * 3,
      vida: 30
    });
  }
}

// Função que desenha o jogo
function desenhar() {

  // Fundo preto
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);


  // Desenhar estrelas
  ctx.fillStyle = "white";

  for (const estrela of estrelas) {
    ctx.beginPath();
    ctx.arc(estrela.x, estrela.y, 2, 0, Math.PI * 2);
    ctx.fill(); 
  }


  // Desenhar asteroides
ctx.fillStyle = "gray";

for (const asteroide of asteroides) {
  ctx.beginPath();

  for (let i = 0; i < asteroide.pontos.length; i++) {
    const ponto = asteroide.pontos[i];

    const x = asteroide.x + ponto.x;
    const y = asteroide.y + ponto.y;

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.closePath();
  ctx.fill();
}

 // Desenhar Particuls
 ctx.save();

 for (const p of particulas) {
  ctx.globalAlpha = p.vida / 30
  ctx.fillStyle= "orange"

  ctx.beginPath();
  ctx.arc(p.x, p.y, p.tamanho, 0, Math.PI * 2);
  ctx.fill();

 }

 ctx.restore();

 // Desenhar projéteis
  ctx.fillStyle = "yellow";

  for (const projetil of projeteis) {
  ctx.beginPath();

  ctx.arc(
    projetil.x,
    projetil.y,
    4,
    0,
    Math.PI * 2
  );

  ctx.fill();
}

  // Desenhar a nave
  ctx.save();

  const tempoDesdeDano = performance.now() - ultimoDano;

  if (tempoDesdeDano < 1000) {
    ctx.globalAlpha = Math.floor(tempoDesdeDano / 100) % 2
  }

  ctx.translate(nave.x, nave.y);
  ctx.rotate(nave.angulo);

  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(-12, 10);
  ctx.lineTo(12, 10);
  ctx.closePath();

  ctx.fillStyle = "blue";
  ctx.fill();

  ctx.restore();
}


// Quando apertar uma tecla
window.addEventListener("keydown", function(evento) {
  const tecla = evento.key.toLowerCase();

  if (tecla in teclas) {
    teclas[tecla] = true;
  }
});


// Quando soltar uma tecla
window.addEventListener("keyup", function(evento) {
  const tecla = evento.key.toLowerCase();

  if (tecla in teclas) {
    teclas[tecla] = false;
  }
});


// Detectar a posição do mouse
canvas.addEventListener("mousemove", function(evento) {
  const rect = canvas.getBoundingClientRect();

  mouse.x = (evento.clientX - rect.left) * canvas.width / rect.width;
  mouse.y = (evento.clientY - rect.top) * canvas.height / rect.height;
});


// Ajustar o Canvas quando a janela mudar de tamanho
window.addEventListener("resize", function() {
  const larguraAntiga = canvas.width;
  const alturaAntiga = canvas.height;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  for (const estrela of estrelas) {
    estrela.x *= canvas.width / larguraAntiga;
    estrela.y *= canvas.height / alturaAntiga;
  }

  nave.x *= canvas.width / larguraAntiga;
  nave.y *= canvas.height / alturaAntiga;
});

canvas.addEventListener("mousedown", function(evento) {
  if (evento.button === 0) {
    mousePressionado = true;
  }
});

window.addEventListener("mouseup", function(evento) {
  if (evento.button === 0) {
    mousePressionado = false;
  }
});

window.addEventListener("blur", function() {
  mousePressionado = false;
});

//asteroides infinitos
function criarAsteroide() {
  const lado = Math.floor(Math.random() * 4);

  const asteroide = {
    x: 0,
    y: 0,
    raio: 30,
    velX: Math.random() * 4 - 2,
    velY: Math.random() * 4 - 2,
    pontos: []
  };

  // Nascer em uma borda aleatória
  if (lado === 0) {
    asteroide.x = -30;
    asteroide.y = Math.random() * canvas.height;
    asteroide.velX = 1 + Math.random() * 3;
  }

  if (lado === 1) {
    asteroide.x = canvas.width + 30;
    asteroide.y = Math.random() * canvas.height;
    asteroide.velX = -(1 + Math.random() * 3);
  }

  if (lado === 2) {
    asteroide.x = Math.random() * canvas.width;
    asteroide.y = -30;
    asteroide.velY = 1 + Math.random() * 3;
  }

  if (lado === 3) {
    asteroide.x = Math.random() * canvas.width;
    asteroide.y = canvas.height + 30;
    asteroide.velY = -(1 + Math.random() * 3);
  }

  // Formato irregular
  for (let i = 0; i < 10; i++) {
    const angulo = (i / 10) * Math.PI * 2;
    const raio = asteroide.raio * (0.7 + Math.random() * 0.3);

    asteroide.pontos.push({
      x: Math.cos(angulo) * raio,
      y: Math.sin(angulo) * raio
    });
  }

  return asteroide;
}

function desenharMenu() {
  desenhar();

  const centroX = canvas.width / 2;
  const centroY = canvas.height / 2;

  ctx.save();

  //escurecer fundo
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";

  //titulo
    ctx.fillStyle = "white";
  ctx.font = "bold 48px Arial";
  ctx.fillText("ASTEROIDS", centroX, centroY - 90);

  // Recorde
  ctx.font = "24px Arial";
  ctx.fillText("Recorde: " + recorde, centroX, centroY - 30);

  // Botão Jogar
  ctx.fillStyle = "#245cff";
  ctx.fillRect(centroX - 100, centroY + 30, 200, 60);

  ctx.fillStyle = "white";
  ctx.font = "bold 24px Arial";
  ctx.fillText("JOGAR", centroX, centroY + 68);

  ctx.restore();

}

  canvas.addEventListener("click", function(evento) {
  if (estadoJogo !== "menu" ) return;

  const rect = canvas.getBoundingClientRect();

  const x = (evento.clientX - rect.left) * canvas.width / rect.width;
  const y = (evento.clientY - rect.top) * canvas.height /rect.height;

  const centroX = canvas.width / 2;
  const centroY = canvas.height / 2;

  if (
    x >= centroX - 100 &&
    x <= centroX + 100 &&
    y >= centroY + 30 &&
    y <= centroY + 90 
  ) {
    estadoJogo = "jogando";
    canvas.classList.add("jogando");
    canvas.style.cursor = "none";
    
    iniciarAudio();
    mousePressionado = false;
    jogo();
  }
});

function desenharPausa() {
  ctx.save();

  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.fillStyle = "white";
  ctx.font = "bold 48px Arial";

  ctx.fillText(
    "JOGO PAUSADO",
    canvas.width / 2,
    canvas.height / 2
  );

  ctx.font = "22px Arial";

  ctx.fillText(
    "Pressione ESC para continuar",
    canvas.width / 2,
    canvas.height / 2 + 50
  );

  ctx.restore();
}

function iniciarAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function somExplosao() {
  if (!audioCtx || audioCtx.state !== "running" ) return;

  const som = audioCtx.createOscillator();
  const volume = audioCtx.createGain();
  const agora = audioCtx.currentTime;

  som.type = "triangle";
  som.frequency.setValueAtTime(180, agora);
  som.frequency.exponentialRampToValueAtTime(40, agora + 0.2);

  volume.gain.setValueAtTime(0.08, agora);
  volume.gain.exponentialRampToValueAtTime(0.001, agora + 0.2);

  som.connect(volume);
  volume.connect(audioCtx.destination);

  som.start(agora);
  som.stop(agora + 0.2);

  som.onended = function() {
    som.disconnect();
    volume.disconnect();
  };

}

function somInterface(tipo) {
  if (!audioCtx || audioCtx.state !== "running") return;

  const som = audioCtx.createOscillator();
  const volume = audioCtx.createGain();
  const agora = audioCtx.currentTime;

  const frequencias = {
    iniciar: 600,
    pausar: 300,
    continuar: 500,
    gameover: 120
  };

  som.type = "sine";
  som.frequency.setValueAtTime(frequencias[tipo], agora);

  volume.gain.setValueAtTime(0.05, agora);
  volume.gain.exponentialRampToValueAtTime(0.001, agora + 0.15);

  som.connect(volume);
  volume.connect(audioCtx.destination);

  som.start(agora);
  som.stop(agora + 0.15);

  som.onended = function() {
    som.disconnect();
    volume.disconnect();
  };
}

// Função principal do jogo
function jogo() {

  //aumentando dificuldade
  const onda = Math.floor(pontos / 20) + 1;

  if (onda > ondaAtual) {
  ondaAtual = onda;

  if (asteroides.length < 30) {
    asteroides.push(criarAsteroide());
  }
}

  // Movimentar a nave
  if (teclas.w) nave.y -= 3;
  if (teclas.s) nave.y += 3;
  if (teclas.a) nave.x -= 3;
  if (teclas.d) nave.x += 3;

  // nave atravessa bordas
  if (nave.x < 0) { 
    nave.x = canvas.width
  }

  if (nave.x > canvas.width) {
    nave.x = 0;
  }

  if (nave.y < 0) { 
    nave.y = canvas.height
  }

  if (nave.y > canvas.height) {
    nave.y = 0;
  }

  // Fazer a nave apontar para o mouse
  nave.angulo = Math.atan2(
    mouse.y - nave.y,
    mouse.x - nave.x
  ) + Math.PI / 2;

  // Disparo contínuo
  const tempoAtual = performance.now();

  if (
    mousePressionado &&
    tempoAtual - ultimoDisparo >= intervaloDisparo
    ) {
    projeteis.push({
    x: nave.x,
    y: nave.y,
    velX: Math.sin(nave.angulo) * 6,
    velY: -Math.cos(nave.angulo) * 6
    });

    ultimoDisparo = tempoAtual;
  }


  // Movimentar os asteroides
  for (const asteroide of asteroides) {

  // Movimento
  const multiplicador = 1 + Math.min((onda - 1) * 0.45, 2);

  asteroide.x += asteroide.velX * multiplicador;
  asteroide.y += asteroide.velY * multiplicador;

  // Saiu pela direita
  if (asteroide.x > canvas.width + asteroide.raio) {
    asteroide.x = -asteroide.raio;
  }

  // Saiu pela esquerda
  if (asteroide.x < -asteroide.raio) {
    asteroide.x = canvas.width + asteroide.raio;
  }

  // Saiu por baixo
  if (asteroide.y > canvas.height + asteroide.raio) {
    asteroide.y = -asteroide.raio;
  }

  // Saiu por cima
  if (asteroide.y < -asteroide.raio) {
    asteroide.y = canvas.height + asteroide.raio;
  }
  }

  // Detectar colisões
let colidiu = false;

for (const asteroide of asteroides) {
  const distancia = Math.hypot(
    nave.x - asteroide.x,
    nave.y - asteroide.y
  );

  const raioNave = 6;

  if (distancia < raioNave + asteroide.raio) {
    colidiu = true;
  }
}

  const agora = performance.now();

if (colidiu && agora - ultimoDano >= 1000) {
  vidas -= 1;
  ultimoDano = agora;
}

  for (const projetil of projeteis) {
    projetil.x += projetil.velX;
    projetil.y += projetil.velY;
  }

  for (let i = projeteis.length - 1; i >= 0; i--) {
    const projetil = projeteis [i];

    for (let j= asteroides.length - 1; j >= 0; j--){
      const asteroide = asteroides[j];

      const distancia = Math.hypot (
        projetil.x - asteroide.x,
        projetil.y - asteroide.y
      );

      if (distancia < asteroide.raio + 4) {
        criarExplosao(asteroide.x, asteroide.y);
        somExplosao();

        asteroides[j] = criarAsteroide();
        projeteis.splice(i, 1);
        pontos += 1;
        break;
      }
    }


  }

  // Movimentar partículas
  for (let i = particulas.length - 1; i >= 0; i--) {
  const p = particulas[i];

  p.x += p.velX;
  p.y += p.velY;
  p.vida--;

  if (p.vida <= 0) {
    particulas.splice(i, 1);
  }
  }

  // Atualizar o desenho
    desenhar();

  // Mostrar vidas
  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.fillText("Vidas: " + vidas, 20, 35);

  //mostrar pontos
  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.fillText("pontos: " + pontos, 20, 110);

  //mostrar ondas 
  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.fillText("Onda: " + onda, 20, 145);

  // Mostrar mensagem de colisão
  if (colidiu) {
    ctx.fillStyle = "red";
    ctx.font = "30px Arial";
    ctx.fillText("COLISÃO!", 20, 75);
  }

  // Verificar se o jogo acabou
  if (vidas <= 0) {

    somInterface("gameover");

    estadoJogo = "gameover";
    canvas.classList.remove("jogando");
    canvas.style.cursor = "default";

  const score = pontos;
  const recordeAnterior = recorde;

  if (score > recorde) {
    recorde = score;
    localStorage.setItem("recorde", recorde);
  }

  ctx.save();
  ctx.textAlign = "center";

  const centroX = canvas.width / 2;
  const centroY = canvas.height / 2;

  ctx.fillStyle = "red";
  ctx.font = "40px Arial";
  ctx.fillText("GAME OVER", centroX, centroY - 80);

  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.fillText("Seu score: " + score, centroX, centroY - 30);
  ctx.fillText("Recorde: " + recorde, centroX, centroY + 5);

  if (score > recordeAnterior) {
    ctx.fillStyle = "gold";
    ctx.fillText("Novo recorde!", centroX, centroY + 45);
  } else {
    const faltam = recordeAnterior - score + 1;
    ctx.fillText("Faltaram " + faltam + " pontos", centroX, centroY + 45);
  }

  ctx.font = "20px Arial";
  ctx.fillText("Pressione R para continuar", centroX, centroY + 95);

  ctx.restore();
  return;
}

  // Repetir o jogo
  idFrame = requestAnimationFrame(jogo);
}

window.addEventListener("keydown", function(evento) {

  if (evento.key.toLowerCase() === "r" && vidas <= 0) {

    // Restaurar vidas
    vidas = 3;
    pontos = 0;
    ondaAtual = 1;
    asteroides.length = 15;
    particulas.length = 0;
    ultimoDano = -Infinity;

    // Limpar os disparos antigos
    ultimoDisparo = -Infinity;
    projeteis.length = 0;
    mousePressionado = false;


    // Centralizar a nave
    nave.x = canvas.width / 2;
    nave.y = canvas.height / 2;

    // Sortear os asteroides novamente
    for (const asteroide of asteroides) {
      asteroide.x = Math.random() * canvas.width;
      asteroide.y = Math.random() * canvas.height;

      asteroide.velX = Math.random() * 8 - 4;
      asteroide.velY = Math.random() * 8 - 4;
    }

    // Reiniciar o jogo
    inicioJogo = performance.now();

    estadoJogo = "jogando";
    canvas.classList.add("jogando");

    canvas.style.cursor = "none";

    mousePressionado = false;

    iniciarAudio();
    somInterface("iniciar");
    jogo();
  }
});
window.addEventListener("keydown", function(evento) {
  if (evento.key !== "Escape" || evento.repeat) return;

  if (estadoJogo === "jogando") {
    estadoJogo = "pausado";

    somInterface("pausar");

    cancelAnimationFrame(idFrame);

    mousePressionado = false;

    teclas.w = false;
    teclas.a = false;
    teclas.s = false;
    teclas.d = false;

    canvas.classList.remove("jogando");
    canvas.style.cursor = "default";

    desenharPausa();

  } else if (estadoJogo === "pausado") {
    estadoJogo = "jogando";
    somInterface("continuar");

    canvas.classList.add("jogando");
    canvas.style.cursor = "none";

    jogo();
  }
});

desenharMenu();