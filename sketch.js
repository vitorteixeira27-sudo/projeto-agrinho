/**
 * AGRO FORTE: REMASTERED - PERSONALIZAÇÃO
 * Uma experiência imersiva de agricultura sustentável.
 */

// ==================== CONFIGURAÇÕES E ESTADOS ====================
const SELECAO_DISPOSITIVO = "selecao_dispositivo";
const VIRAR_TELA = "virar_tela";
const MENU = "menu";
const CUSTOMIZAR = "customizar";
const CUTSCENE = "cutscene";
const PLANTANDO = "plantando";
const CRESCENDO = "crescendo";
const DRONE = "drone";
const JOGANDO = "jogando";
const EXPLICACAO_FINAL = "explicacao_final";
const ENTREGA_CIDADE = "entrega_cidade";
const VITORIA = "vitoria";

// Níveis de Qualidade
const BAIXO = 0; // Sem animação, sem sombra
const MEDIO = 1; // Com animação, sem sombra
const ALTO = 2;  // Com animação, com sombra

let estado = SELECAO_DISPOSITIVO;
let qualidadeGrafica = ALTO;
let personagem;
let dispositivo = "pc"; 

// Botões
let botaoJogar, botaoConfiguracoes, botaoDiminuirGrafico, botaoAumentarGrafico, botaoFecharConfig, botaoPC, botaoCelular, botaoConfirmarCustom, botaoAlternarFullscreen;

// Variáveis de Personalização
let coresPele = ["#ffccbc", "#d7ccc8", "#8d6e63", "#5d4037"];
let coresCamisa = ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28", "#ab47bc"];
let coresChapeu = ["#fbc02d", "#795548", "#455a64", "#2e7d32"];
let coresCabelo = ["#5d4037", "#212121", "#fbc02d", "#8d6e63"];

let indexPele = 0, indexCamisa = 0, indexChapeu = 0, indexCabelo = 0;

let primeiraInteracao = false;
let menuConfiguracoesAberto = false;
let nuvens = [], passaros = [], particulas = [];
let vento = 0;

// Variáveis do caminhão final
let caminhaoFinal = { x: 200, dir: 1, velocidade: 0 };
let offsetEstrada = 0;
let prediosCidade = [];
let chegouNaCidade = false;
let timerChegada = 0;
let tempoExplicacaoFinal = 0;
let explicacaoFinalClicada = false;

// Variáveis da Cutscene
let falasCutscene = [
  { titulo: "O AGRO FORTE", texto: "Ser Agro Forte é unir a tradição do campo com a inovação.\nÉ produzir alimento para o mundo com máxima eficiência." },
  { titulo: "SUSTENTABILIDADE", texto: "Mas a verdadeira força vem da preservação.\nSustentabilidade é usar a água e o solo com sabedoria." },
  { titulo: "O EQUILÍBRIO", texto: "O segredo está no equilíbrio: produzir em harmonia com a natureza.\nSe cuidarmos da terra hoje, ela nos dará frutos para sempre." },
  { titulo: "TECNOLOGIA VERDE", texto: "Usamos drones e sensores para proteger cada semente,\nevitando desperdícios e respeitando cada ciclo da vida." },
  { titulo: "SUA MISSÃO", texto: "Você é o guardião deste legado.\nCultive com amor, proteja com inteligência e lidere o Agro Forte!" },
  { titulo: "VAMOS COMEÇAR?", texto: "Toque na tela ou pressione qualquer tecla para iniciar." }
];
let indiceFala = 0, opacidadeTexto = 0;

// Variáveis de Jogo
let sementes = [], trigos = [], pragas = [], tiros = [];
let sementesPlantadas = 0, trigoColetados = 0, pragasEliminadas = 0;
let metaPlantio = 40, metaTrigo = 40, metaPragas = 15;
let balaoAtivo = true, tempoBalao = 400, cronometroCrescimento = 0;

// ==================== SETUP ====================
function setup() {
  createCanvas(windowWidth, windowHeight);
  personagem = {
    x: width / 2,
    get y() { return height - 120; },
    alvoX: width / 2,
    tamanho: 220,
    vx: 0,
    velocidade: 3.5,
    direcao: 1,
    passo: 0,
    estaAndando: false,
    piscando: false,
    tempoProximoPiscar: 60,
    escalaSquash: 1
  };
  configurarBotoes();
  inicializarCenario();
  inicializarFases();
}

function configurarBotoes() {
  botaoJogar = { largura: 260, altura: 80, get x() { return width / 2 - this.largura / 2; }, get y() { return height / 2 + 140; } };
  botaoConfiguracoes = { largura: 260, altura: 62, get x() { return width / 2 - this.largura / 2; }, get y() { return height / 2 + 235; } };
  botaoDiminuirGrafico = { largura: 70, altura: 55, get x() { return width / 2 - 140; }, get y() { return height / 2 + 70; } };
  botaoAumentarGrafico = { largura: 70, altura: 55, get x() { return width / 2 + 70; }, get y() { return height / 2 + 70; } };
  botaoFecharConfig = { largura: 180, altura: 55, get x() { return width / 2 - this.largura / 2; }, get y() { return height / 2 + 155; } };
  botaoAlternarFullscreen = { largura: 240, altura: 55, get x() { return width / 2 - this.largura / 2; }, get y() { return height / 2 - 10; } };
  botaoPC = { largura: 200, altura: 120, get x() { return width / 2 - 220; }, get y() { return height / 2; } };
  botaoCelular = { largura: 200, altura: 120, get x() { return width / 2 + 20; }, get y() { return height / 2; } };
  botaoConfirmarCustom = { largura: 260, altura: 70, get x() { return width / 2 - 130; }, get y() { return height - 120; } };
}

function inicializarCenario() {
  nuvens = [];
  for (let i = 0; i < 6; i++) nuvens.push({ x: random(width), y: random(50, 250), v: random(0.3, 0.8), s: random(0.8, 1.5), o: random(150, 230) });
  passaros = [];
  for (let i = 0; i < 4; i++) passaros.push({ x: random(width), y: random(40, 180), v: random(1.5, 3), f: random(TWO_PI) });
}

function inicializarFases() {
  sementes = []; trigos = []; pragas = []; tiros = [];
  sementesPlantadas = 0; trigoColetados = 0; pragasEliminadas = 0; cronometroCrescimento = 0;
  caminhaoFinal.x = 200; caminhaoFinal.dir = 1; caminhaoFinal.velocidade = 0;
  offsetEstrada = 0; prediosCidade = []; chegouNaCidade = false; timerChegada = 0;
  tempoExplicacaoFinal = 0; explicacaoFinalClicada = false;
  balaoAtivo = true; tempoBalao = 400;
}

function inicializarEntregaCidade() {
  caminhaoFinal.x = 200; caminhaoFinal.dir = 1; caminhaoFinal.velocidade = 0; offsetEstrada = 0; chegouNaCidade = false; timerChegada = 0;
  prediosCidade = [];
  for (let i = 0; i < 15; i++) {
    prediosCidade.push({ xBase: 1200 + i * 150 + random(-30, 30), largura: random(70, 130), altura: random(100, 300), r: random(70, 150), g: random(70, 150), b: random(110, 190), janelas: floor(random(3, 7)) });
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  personagem.x = constrain(personagem.x, 150, width - 150);
  if (dispositivo === "celular" && windowHeight > windowWidth) { if (estado !== SELECAO_DISPOSITIVO) estado = VIRAR_TELA; }
  else if (dispositivo === "celular" && windowWidth > windowHeight) { if (estado === VIRAR_TELA) estado = MENU; }
}

// ==================== DRAW LOOP ====================
function draw() {
  vento = (qualidadeGrafica > BAIXO) ? sin(frameCount * 0.02) * 0.5 : 0;
  cursor(ARROW);
  
  if (estado === SELECAO_DISPOSITIVO || estado === VIRAR_TELA || estado === MENU || estado === CUSTOMIZAR || estado === CUTSCENE || estado === VITORIA) {
    desenharFundoMenu();
  } else if (estado === ENTREGA_CIDADE) {
    desenharCenarioEstrada();
  } else {
    desenharCenarioRemasterizado();
  }
  
  if (qualidadeGrafica === ALTO) desenharIluminacaoRealista();
  
  atualizarLogica();
  
  if (estado === SELECAO_DISPOSITIVO) desenharSelecaoDispositivo();
  else if (estado === VIRAR_TELA) desenharVirarTela();
  else if (estado === MENU) desenharMenu();
  else if (estado === CUSTOMIZAR) desenharCustomizar();
  else if (estado === CUTSCENE) desenharCutscene();
  else if (estado === PLANTANDO) desenharFasePlantio();
  else if (estado === CRESCENDO) desenharFaseCrescimento();
  else if (estado === DRONE) desenharFaseDrone();
  else if (estado === JOGANDO) desenharFaseColheita();
  else if (estado === EXPLICACAO_FINAL) desenharExplicacaoFinal();
  else if (estado === ENTREGA_CIDADE) desenharFaseEntregaCidade();
  else if (estado === VITORIA) desenharVitoria();
  
  if (qualidadeGrafica > BAIXO) desenharParticulas();
}

function atualizarLogica() {
  if (!personagem.piscando) {
    if (--personagem.tempoProximoPiscar <= 0) { personagem.piscando = true; personagem.tempoProximoPiscar = 8; }
  } else {
    if (--personagem.tempoProximoPiscar <= 0) { personagem.piscando = false; personagem.tempoProximoPiscar = floor(random(80, 200)); }
  }
  personagem.escalaSquash = (qualidadeGrafica > BAIXO && personagem.estaAndando) ? 1 + sin(frameCount * 0.2) * 0.05 : lerp(personagem.escalaSquash, 1, 0.1);
}

// ==================== CENÁRIOS ====================

function desenharFundoMenu() {
  for (let i = 0; i <= height; i++) {
    let t = i / height;
    let c = lerpColor(color(179, 229, 252), color(2, 136, 209), t);
    stroke(c); line(0, i, width, i);
  }
  noStroke(); fill(255, 255, 150, 40); circle(width * 0.8, height * 0.2, 180);
  fill(255, 241, 118); circle(width * 0.8, height * 0.2, 110);
  if (qualidadeGrafica > BAIXO) { desenharNuvens(); desenharPassaros(); }
  fill(27, 94, 32); beginShape(); vertex(0, height - 80); bezierVertex(width * 0.3, height - 180, width * 0.7, height - 120, width, height - 90); vertex(width, height); vertex(0, height); endShape(CLOSE);
  fill(46, 125, 50); rect(0, height - 90, width, 90);
  desenharCeleiroRemaster(width * 0.18, height - 90, 1.1);
  desenharArvoreRemaster(width * 0.45, height - 85, 1.2);
  desenharArvoreRemaster(width * 0.88, height - 80, 0.9);
}

function desenharCenarioRemasterizado() {
  for (let i = 0; i <= height; i++) {
    let t = i / height;
    let c = lerpColor(color(129, 212, 250), color(1, 87, 155), t);
    stroke(c); line(0, i, width, i);
  }
  if (qualidadeGrafica > BAIXO) desenharNuvens();
  noStroke(); fill(78, 52, 46); rect(0, height - 160, width, 160);
  stroke(62, 39, 35); strokeWeight(3);
  for(let i = -100; i < width + 100; i += 60) line(i + vento * 10, height - 160, i * 1.1, height);
  noStroke(); fill(27, 94, 32);
  for(let i = 0; i < width + 50; i += 80) {
    let h = 40 + ((qualidadeGrafica > BAIXO) ? sin(i + frameCount * 0.05) * 10 : 0);
    arc(i, height - 160, 100, h, PI, TWO_PI);
  }
}

function desenharCenarioEstrada() {
  for (let i = 0; i <= height; i++) {
    let t = i / height;
    let c = lerpColor(color(135, 206, 235), color(74, 144, 217), t);
    stroke(c); line(0, i, width, i);
  }
  noStroke(); fill(255, 255, 150, 40); circle(width * 0.85, height * 0.15, 160);
  fill(255, 241, 118); circle(width * 0.85, height * 0.15, 100);
  if (qualidadeGrafica > BAIXO) desenharNuvens();
  let progresso = offsetEstrada / 4000;
  fill(100, 140, 80, 180);
  beginShape(); vertex(0, height - 200);
  for (let x = 0; x <= width; x += 60) {
    let oscM = (qualidadeGrafica > BAIXO) ? sin((x + offsetEstrada * 0.1) * 0.01) * 80 + cos(x * 0.008) * 50 : 50;
    let yMont = height - 200 - oscM;
    vertex(x, yMont);
  }
  vertex(width, height - 200); endShape(CLOSE);
  for (let p of prediosCidade) {
    let px = p.xBase - offsetEstrada * 0.8;
    if (px > -200 && px < width + 200) {
      let escP = lerp(0.15, 1.0, constrain(progresso * 1.5, 0, 1));
      let opP = lerp(20, 255, constrain(progresso * 2, 0, 1));
      push(); translate(px, height - 180); scale(escP);
      fill(p.r, p.g, p.b, opP); stroke(0, 0, 0, opP * 0.5); strokeWeight(2);
      rect(0, -p.altura, p.largura, p.altura, 4);
      fill(255, 230, 100, opP * 0.8); noStroke();
      for (let row = 0; row < p.janelas; row++) { for (let col = 0; col < 3; col++) rect(8 + col * (p.largura / 3 - 4), -p.altura + 15 + row * 35, p.largura / 3 - 12, 20, 2); }
      pop();
    }
  }
  fill(76, 175, 80); rect(0, height - 180, width, 180);
  fill(141, 110, 99); rect(0, height - 140, width, 140);
  fill(69, 90, 100); rect(0, height - 120, width, 80);
  stroke(255, 241, 118); strokeWeight(5);
  for (let x = -200; x < width + 200; x += 120) {
    let fx = ((x - offsetEstrada * 1.0) % (width + 400) + (width + 400)) % (width + 400) - 200;
    line(fx, height - 80, fx + 60, height - 80);
  }
}

// ==================== ELEMENTOS VISUAIS AUXILIARES ====================

function desenharNuvens() {
  noStroke();
  for (let n of nuvens) {
    fill(255, 255, 255, n.o);
    push(); translate(n.x, n.y); scale(n.s);
    circle(0, 0, 50); circle(30, 5, 40); circle(-30, 5, 40); circle(10, -15, 45);
    pop(); n.x += n.v; if (n.x > width + 100) n.x = -100;
  }
}

function desenharPassaros() {
  stroke(40); strokeWeight(2); noFill();
  for (let p of passaros) {
    push(); translate(p.x, p.y);
    let asa = (qualidadeGrafica > BAIXO) ? sin(p.f) * 12 : 0;
    beginShape(); vertex(-12, asa); vertex(0, 0); vertex(12, asa); endShape();
    pop(); p.x += p.v; p.f += 0.2; if (p.x > width + 50) p.x = -50;
  }
}

function desenharArvoreRemaster(x, y, s) {
  push(); translate(x, y); scale(s);
  if (qualidadeGrafica === ALTO) { fill(0, 0, 0, 40); ellipse(0, 5, 60, 15); }
  fill(78, 52, 46); rect(-12, -45, 24, 45, 2);
  fill(27, 94, 32); triangle(-50, -40, 0, -100, 50, -40);
  fill(46, 125, 50); triangle(-40, -70, 0, -130, 40, -70);
  fill(67, 160, 71); triangle(-30, -100, 0, -160, 30, -100);
  pop();
}

function desenharCeleiroRemaster(x, y, s) {
  push(); translate(x, y); scale(s);
  if (qualidadeGrafica === ALTO) { fill(0, 0, 0, 40); ellipse(0, 5, 200, 25); }
  fill(198, 40, 40); stroke(142, 0, 0); strokeWeight(4); rect(-90, -100, 180, 100, 5);
  fill(93, 64, 55); stroke(62, 39, 35);
  beginShape(); vertex(-105, -100); vertex(0, -170); vertex(105, -100); endShape(CLOSE);
  fill(245, 245, 245); stroke(62, 39, 35); strokeWeight(2); rect(-35, -60, 70, 60);
  line(-35, -60, 35, 0); line(35, -60, -35, 0);
  pop();
}

// ==================== MÁQUINAS E DRONE ====================

function desenharCaminhaoFinal(x, y, dir, velocidade) {
  push(); translate(x, y); 
  if (qualidadeGrafica === ALTO) { noStroke(); fill(0, 0, 0, 50); ellipse(0, 45, 280, 20); }
  scale(dir * 1.4, 1.4); stroke(0); strokeWeight(3);
  let anguloRoda = (qualidadeGrafica > BAIXO) ? (frameCount * velocidade * 0.15) * dir : 0;
  function desenharRoda(rx, ry) { push(); translate(rx, ry); rotate(anguloRoda); fill(30); stroke(0); circle(0, 0, 42); fill(80); circle(0, 0, 22); pop(); }
  desenharRoda(-85, 35); desenharRoda(-40, 35); desenharRoda(65, 35);
  fill(200); rect(-95, -55, 185, 85, 2);
  fill(27, 94, 32); beginShape(); vertex(90, 30); vertex(90, -55); vertex(45, -55); vertex(20, -10); vertex(20, 30); endShape(CLOSE);
  fill(135, 206, 250); noStroke(); beginShape(); vertex(82, -10); vertex(82, -48); vertex(52, -48); vertex(35, -10); endShape(CLOSE);
  pop();
}

function desenharPlantadeira(x, y, dir) {
  push(); translate(x, y + 20);
  if (qualidadeGrafica === ALTO) { noStroke(); fill(0, 0, 0, 80); ellipse(0, 55, 200, 30); }
  scale(dir * 1.3, 1.3);
  fill(30); stroke(10); strokeWeight(2); ellipse(-75, 35, 50, 50); ellipse(75, 35, 50, 50); fill(60); circle(-75, 35, 20); circle(75, 35, 20);
  fill(27, 94, 32); stroke(10, 50, 10); strokeWeight(3); rect(-90, -5, 180, 45, 5);
  fill(255, 193, 7); stroke(255, 143, 0); rect(-80, -45, 70, 40, 8); rect(10, -45, 70, 40, 8);
  stroke(100); strokeWeight(4); line(-45, -5, -45, 35); line(45, -5, 45, 35); line(0, -5, 0, 35);
  pop();
}

function desenharDrone(x, y) {
  push(); translate(x, y);
  if (qualidadeGrafica === ALTO) { noStroke(); fill(0, 0, 0, 50); ellipse(0, height - y - 100, 60, 15); }
  stroke(50); strokeWeight(6); line(-30, -30, 30, 30); line(30, -30, -30, 30);
  noStroke(); fill(100, 100, 100, 150); 
  let rot = (qualidadeGrafica > BAIXO) ? frameCount * 0.8 : 0;
  push(); translate(-30, -30); rotate(rot); ellipse(0, 0, 40, 8); pop();
  push(); translate(30, -30); rotate(-rot); ellipse(0, 0, 40, 8); pop();
  push(); translate(-30, 30); rotate(-rot); ellipse(0, 0, 40, 8); pop();
  push(); translate(30, 30); rotate(rot); ellipse(0, 0, 40, 8); pop();
  fill(30); stroke(60); strokeWeight(2); rect(-15, -15, 30, 30, 5);
  fill(0, 176, 255); circle(0, 0, 10);
  pop();
}

function desenharTrator(x, y, dir) {
  push(); translate(x, y + 20);
  if (qualidadeGrafica === ALTO) { noStroke(); fill(0, 0, 0, 70); ellipse(0, 55, 120, 20); }
  scale(dir * 1.2, 1.2);
  fill(20); stroke(5); strokeWeight(2); ellipse(-40, 40, 52, 52); fill(60); circle(-40, 40, 22); fill(30); ellipse(40, 50, 30, 30); fill(80); circle(40, 50, 12);
  fill(46, 125, 50); stroke(27, 94, 32); strokeWeight(3); rect(-50, -10, 100, 50, 5); rect(-45, -45, 50, 40, 5);
  fill(179, 229, 252); noStroke(); rect(-40, -40, 40, 30, 2);
  pop();
}

// ==================== FAZENDEIRO ====================
function desenharFazendeiro(x, y, flutuar, passo, dir) {
  push(); translate(x, y);
  if (qualidadeGrafica === ALTO) { noStroke(); fill(0, 0, 0, 60); ellipse(0, 10, 80, 15); }
  scale(dir * personagem.escalaSquash, (1 / personagem.escalaSquash));
  if (flutuar && qualidadeGrafica > BAIXO) translate(0, sin(frameCount * 0.08) * 10);
  let s = personagem.tamanho / 220;
  let angP = (qualidadeGrafica > BAIXO) ? sin(passo) * 0.6 : 0;
  let angB = (qualidadeGrafica > BAIXO) ? cos(passo) * 0.4 : 0;
  noStroke(); fill(30, 50, 100); 
  push(); translate(-12 * s, 32 * s); rotate(-angP * 0.5); rect(-9 * s, 0, 18 * s, 36 * s, 5); pop();
  push(); translate(12 * s, 32 * s); rotate(angP * 0.5); rect(-9 * s, 0, 18 * s, 36 * s, 5); pop();
  push(); translate(-12 * s, 32 * s); rotate(-angP * 0.5); fill(50, 50, 50); ellipse(-1 * s, 40 * s, 24 * s, 10 * s); fill(240, 240, 240); stroke(180, 180, 180); strokeWeight(1 * s); ellipse(-1 * s, 37 * s, 22 * s, 10 * s); noStroke(); pop();
  push(); translate(12 * s, 32 * s); rotate(angP * 0.5); fill(50, 50, 50); ellipse(1 * s, 40 * s, 24 * s, 10 * s); fill(240, 240, 240); stroke(180, 180, 180); strokeWeight(1 * s); ellipse(1 * s, 37 * s, 22 * s, 10 * s); noStroke(); pop();
  fill(coresCamisa[indexCamisa]); noStroke(); rect(-28 * s, -8 * s, 56 * s, 42 * s, 10); 
  fill(coresCamisa[indexCamisa]); push(); translate(-28 * s, 0 * s); rotate(-angB); rect(-12 * s, 0, 14 * s, 30 * s, 6); pop(); push(); translate(28 * s, 0 * s); rotate(angB); rect(-2 * s, 0, 14 * s, 30 * s, 6); pop();
  fill(coresPele[indexPele]); noStroke(); push(); translate(-28 * s, 0 * s); rotate(-angB); circle(-5 * s, 34 * s, 15 * s); pop(); push(); translate(28 * s, 0 * s); rotate(angB); circle(5 * s, 34 * s, 15 * s); pop();
  fill(coresPele[indexPele]); noStroke(); rect(-7 * s, -20 * s, 14 * s, 14 * s, 3); circle(0, -35 * s, 58 * s);
  fill(coresCabelo[indexCabelo]); noStroke(); rect(-28 * s, -64 * s, 56 * s, 22 * s, 5);
  fill(coresChapeu[indexChapeu]); noStroke(); rect(-38 * s, -70 * s, 76 * s, 13 * s, 6); rect(-25 * s, -85 * s, 50 * s, 20 * s, 5); 
  if (personagem.piscando && qualidadeGrafica > BAIXO) { stroke(40); strokeWeight(3 * s); line(-18 * s, -35 * s, -7 * s, -35 * s); line(7 * s, -35 * s, 18 * s, -35 * s); } else { fill(255); noStroke(); circle(-13 * s, -35 * s, 14 * s); circle(13 * s, -35 * s, 14 * s); fill(0); circle(-12 * s, -34 * s, 7 * s); circle(14 * s, -34 * s, 7 * s); }
  pop();
}

// ==================== TELAS E JOGO ====================

function desenharSelecaoDispositivo() {
  fill(0, 0, 0, 150); rect(0, 0, width, height); textAlign(CENTER, CENTER);
  fill(255); textSize(42); textStyle(BOLD); text("ONDE VOCÊ ESTÁ JOGANDO?", width / 2, height / 2 - 120);
  desenharBotaoDispositivo(botaoPC, "COMPUTADOR", "💻");
  desenharBotaoDispositivo(botaoCelular, "CELULAR", "📱");
}

function desenharBotaoDispositivo(btn, rotulo, emoji) {
  let sobre = mouseX > btn.x && mouseX < btn.x + btn.largura && mouseY > btn.y && mouseY < btn.y + btn.altura;
  let escala = sobre ? 1.05 : 1;
  push(); translate(btn.x + btn.largura / 2, btn.y + btn.altura / 2); scale(escala);
  fill(sobre ? 60 : 40); stroke(255); strokeWeight(3); rect(-btn.largura / 2, -btn.altura / 2, btn.largura, btn.altura, 20);
  fill(255); noStroke(); textSize(50); text(emoji, 0, -15); textSize(20); text(rotulo, 0, 35); pop();
}

function desenharVirarTela() {
  fill(0, 0, 0, 220); rect(0, 0, width, height); textAlign(CENTER, CENTER);
  fill(255); textSize(32); textStyle(BOLD); text("POR FAVOR, VIRE O CELULAR", width / 2, height / 2 - 60);
  textSize(80); text("🔄📱", width / 2, height / 2 + 40);
}

function desenharMenu() {
  fill(0, 0, 0, 40); rect(0, 0, width, height); textAlign(CENTER, CENTER);
  fill(255, 241, 118); textStyle(BOLD); textSize(82); text("AGRO FORTE", width / 2, height / 2 - 140);
  textSize(24); textStyle(NORMAL); fill(255); text("A JORNADA DA SUSTENTABILIDADE", width / 2, height / 2 - 60);
  desenharFazendeiro(width / 2, height / 2 + 40, true, 0, 1);
  desenharBotao(botaoJogar, "INICIAR JORNADA");
  desenharBotao(botaoConfiguracoes, "CONFIGURAÇÕES", 22);
  if (menuConfiguracoesAberto) desenharPainelConfiguracoes();
}

function desenharCustomizar() {
  fill(0, 0, 0, 180); rect(0, 0, width, height);
  textAlign(CENTER, CENTER); fill(255); textSize(32); textStyle(BOLD); text("PERSONALIZE SEU FAZENDEIRO", width / 2, 80);
  desenharFazendeiro(width / 2, height / 2 - 50, true, 0, 1);
  let yOps = height / 2 + 80;
  desenharOpcaoCustom("PELE", width / 2 - 200, yOps, coresPele[indexPele]);
  desenharOpcaoCustom("CAMISA", width / 2 - 66, yOps, coresCamisa[indexCamisa]);
  desenharOpcaoCustom("CHAPÉU", width / 2 + 66, yOps, coresChapeu[indexChapeu]);
  desenharOpcaoCustom("CABELO", width / 2 + 200, yOps, coresCabelo[indexCabelo]);
  desenharBotao(botaoConfirmarCustom, "CONFIRMAR");
}

function desenharOpcaoCustom(txt, x, y, cor) {
  fill(255); textSize(16); text(txt, x, y - 40);
  fill(cor); stroke(255); strokeWeight(3); circle(x, y, 50);
  fill(255); noStroke(); text("<  >", x, y + 40);
}

function desenharCutscene() {
  fill(0, 0, 0, 200); rect(0, 0, width, height);
  desenharFazendeiro(width / 2, height / 2 + 120, true, 0, 1);
  fill(255, 255, 255, 250); stroke(46, 125, 50); strokeWeight(6); rect(width / 2 - 400, height / 2 - 220, 800, 240, 30);
  if (opacidadeTexto < 255) opacidadeTexto += 10;
  textAlign(CENTER, CENTER); noStroke(); fill(27, 94, 32); textStyle(BOLD); textSize(32); text(falasCutscene[indiceFala].titulo, width / 2, height / 2 - 160);
  fill(50); textStyle(NORMAL); textSize(22); text(falasCutscene[indiceFala].texto, width / 2, height / 2 - 70);
  fill(120, 120, 120, opacidadeTexto); textSize(16); text(dispositivo === "pc" ? "Pressione qualquer tecla para continuar..." : "Toque para continuar...", width / 2, height / 2);
}

function desenharFasePlantio() {
  logicaMovimento();
  if (personagem.estaAndando && frameCount % 15 === 0 && sementesPlantadas < metaPlantio) {
    sementes.push({ x: personagem.x, y: height - 120, escala: 0, crescido: false });
    sementesPlantadas++; if (qualidadeGrafica > BAIXO) criarParticulas(personagem.x, height - 120, "#8d6e63");
  }
  for (let s of sementes) { s.escala = lerp(s.escala, 1, 0.1); fill(121, 85, 72); noStroke(); circle(s.x, s.y, 8 * s.escala); }
  desenharPlantadeira(personagem.x, personagem.y, personagem.direcao);
  if (balaoAtivo) {
    let msg = dispositivo === "pc" ? "Use as SETAS para dirigir a plantadeira.\nVamos preparar o solo e plantar as sementes!" : "Toque nos lados da tela para dirigir a plantadeira.\nVamos preparar o solo e plantar as sementes!";
    desenharBalaoFala(personagem.x, personagem.y - 140, msg);
    if (--tempoBalao <= 0) balaoAtivo = false;
  }
  desenharUIProgresso("PLANTANDO SEMENTES", sementesPlantadas, metaPlantio, "#fb8c00");
  if (sementesPlantadas >= metaPlantio) { estado = CRESCENDO; balaoAtivo = true; tempoBalao = 300; personagem.x = width/2; }
}

function desenharFaseCrescimento() {
  cronometroCrescimento++;
  for (let i = 0; i < sementes.length; i++) {
    let s = sementes[i]; let atraso = i * 5;
    if (cronometroCrescimento > atraso) {
      s.escala = lerp(s.escala, 2, 0.02);
      if (s.escala > 1.8 && !s.crescido) { trigos.push({ x: s.x, y: height - 125, coletado: false, offset: random(TWO_PI), escala: 0 }); s.crescido = true; }
    }
  }
  for (let t of trigos) { t.escala = lerp(t.escala, 1, 0.05); push(); translate(t.x, t.y); scale(t.escala); desenharTrigoRemaster(0, 0, t.offset); pop(); }
  desenharFazendeiro(personagem.x, personagem.y, true, 0, 1);
  if (balaoAtivo) {
    desenharBalaoFala(personagem.x, personagem.y - 140, "Veja a mágica da natureza!\nCom cuidado e tecnologia, o trigo cresce forte.");
    if (--tempoBalao <= 0) balaoAtivo = false;
  }
  desenharUIProgresso("CRESCIMENTO", trigos.length, metaPlantio, "#4caf50");
  if (trigos.length >= metaPlantio && cronometroCrescimento > sementes.length * 5 + 100) { estado = DRONE; balaoAtivo = true; tempoBalao = 400; }
}

function desenharFaseDrone() {
  for (let t of trigos) { push(); translate(t.x, t.y); desenharTrigoRemaster(0, 0, t.offset); pop(); }
  if (frameCount % 60 === 0 && pragas.length < 5 && pragasEliminadas < metaPragas) pragas.push({ x: random(100, width - 100), y: random(100, height - 300), vida: 1 });
  for (let i = pragas.length - 1; i >= 0; i--) {
    let p = pragas[i]; desenharPraga(p);
    if (qualidadeGrafica > BAIXO) { p.x += sin(frameCount * 0.05) * 2; p.y += cos(frameCount * 0.03) * 1; }
    for (let j = tiros.length - 1; j >= 0; j--) {
      let t = tiros[j];
      if (dist(t.x, t.y, p.x, p.y) < 25) { pragasEliminadas++; if (qualidadeGrafica > BAIXO) criarParticulas(p.x, p.y, "#81c784"); pragas.splice(i, 1); tiros.splice(j, 1); break; }
    }
  }
  for (let i = tiros.length - 1; i >= 0; i--) { let t = tiros[i]; fill(0, 230, 118); noStroke(); circle(t.x, t.y, 8); t.y += 10; if (t.y > height) tiros.splice(i, 1); }
  let xDrone = dispositivo === "pc" ? mouseX : (touches.length > 0 ? touches[0].x : width/2);
  let yDrone = dispositivo === "pc" ? mouseY : (touches.length > 0 ? touches[0].y : height/2);
  desenharDrone(xDrone, yDrone);
  if (balaoAtivo) {
    let msg = dispositivo === "pc" ? "PRAGAS DETECTADAS!\nUse o MOUSE para guiar o drone e CLIQUE para pulverizar." : "PRAGAS DETECTADAS!\nARRASTE para guiar o drone e TOQUE para pulverizar.";
    desenharBalaoFala(width/2, height - 200, msg);
    if (--tempoBalao <= 0) balaoAtivo = false;
  }
  desenharUIProgresso("PROTEÇÃO DE PRECISÃO", pragasEliminadas, metaPragas, "#00e676");
  if (pragasEliminadas >= metaPragas) { estado = JOGANDO; balaoAtivo = true; tempoBalao = 300; }
}

function desenharFaseColheita() {
  logicaMovimento();
  for (let i = trigos.length - 1; i >= 0; i--) {
    let t = trigos[i];
    if (!t.coletado) {
      push(); translate(t.x, t.y); desenharTrigoRemaster(0, 0, t.offset); pop();
      if (dist(personagem.x, personagem.y, t.x, t.y) < 80) { t.coletado = true; trigoColetados++; if (qualidadeGrafica > BAIXO) criarParticulas(t.x, t.y, "#ffd54f"); }
    }
  }
  desenharTrator(personagem.x, personagem.y, personagem.direcao);
  if (balaoAtivo) {
    let msg = dispositivo === "pc" ? "Agora é hora de colher!\nUse o trator para recolher o trigo maduro." : "Agora é hora de colher!\nToque nos lados da tela para dirigir o trator.";
    desenharBalaoFala(personagem.x, personagem.y - 140, msg);
    if (--tempoBalao <= 0) balaoAtivo = false;
  }
  desenharUIProgresso("COLHEITA SUSTENTÁVEL", trigoColetados, metaTrigo, "#ffd54f");
  if (trigoColetados >= metaTrigo) { estado = EXPLICACAO_FINAL; tempoExplicacaoFinal = 0; explicacaoFinalClicada = false; }
}

function logicaMovimento() {
  personagem.vx = 0; personagem.estaAndando = false;
  let moveEsquerda = (keyIsDown(LEFT_ARROW) || keyIsDown(65));
  let moveDireita = (keyIsDown(RIGHT_ARROW) || keyIsDown(68));
  if (dispositivo === "celular" && mouseIsPressed) { if (mouseX < width / 2) moveEsquerda = true; else moveDireita = true; }
  if (moveEsquerda) { personagem.vx = -personagem.velocidade; personagem.direcao = -1; personagem.estaAndando = true; }
  if (moveDireita) { personagem.vx = personagem.velocidade; personagem.direcao = 1; personagem.estaAndando = true; }
  if (personagem.estaAndando) personagem.passo += 0.25; else personagem.passo = 0;
  personagem.x = constrain(personagem.x + personagem.vx, 150, width - 150);
}

// ==================== FASE FINAL COMPLETA ====================

function desenharExplicacaoFinal() {
  tempoExplicacaoFinal++;
  desenharCenarioRemasterizado();
  fill(0, 0, 0, 120); rect(0, 0, width, height);
  desenharCaminhaoFinal(width/2 + 200, height - 100, 1, 0);
  desenharFazendeiro(width / 2 - 50, height - 120, true, 0, 1);
  let msg = dispositivo === "pc" ? "Excelente trabalho! Colhemos todo o trigo!\nAgora precisamos levar a colheita para a cidade.\nPegue o caminhão e dirija até lá!\nUse as SETAS para acelerar e frear." : "Excelente trabalho! Colhemos todo o trigo!\nAgora precisamos levar a colheita para a cidade.\nPegue o caminhão e dirija até lá!\nToque à direita para acelerar e à esquerda para frear.";
  let alphaBalao = (qualidadeGrafica > BAIXO) ? constrain(map(tempoExplicacaoFinal, 0, 40, 0, 255), 0, 255) : 255;
  push(); translate(width / 2, height / 2 - 80); fill(255, 248, 248, alphaBalao); stroke(27, 94, 32); strokeWeight(5); rectMode(CENTER); rect(0, 0, 620, 200, 28); noStroke(); fill(27, 94, 32, alphaBalao); triangle(-22, 100, 22, 100, 0, 128); fill(20, 20, 20, alphaBalao); textAlign(CENTER, CENTER); textSize(20); textStyle(BOLD); text(msg, 0, 0); pop();
  if (tempoExplicacaoFinal > 120) {
    if (floor(tempoExplicacaoFinal / 30) % 2 === 0) { fill(255, 255, 255, 220); textAlign(CENTER, CENTER); textSize(18); textStyle(BOLD); text(dispositivo === "pc" ? "Clique ou pressione qualquer tecla para continuar..." : "Toque para continuar...", width / 2, height / 2 + 100); }
  }
  if (explicacaoFinalClicada || tempoExplicacaoFinal > 450) { inicializarEntregaCidade(); estado = ENTREGA_CIDADE; balaoAtivo = true; tempoBalao = 220; }
}

function desenharFaseEntregaCidade() {
  if (!chegouNaCidade) {
    let acelerar = (keyIsDown(RIGHT_ARROW) || keyIsDown(68));
    let frear = (keyIsDown(LEFT_ARROW) || keyIsDown(65));
    if (dispositivo === "celular" && mouseIsPressed) { if (mouseX > width / 2) acelerar = true; else frear = true; }
    if (acelerar) caminhaoFinal.velocidade = lerp(caminhaoFinal.velocidade, 8, 0.05);
    else if (frear) caminhaoFinal.velocidade = lerp(caminhaoFinal.velocidade, -3, 0.08);
    else caminhaoFinal.velocidade = lerp(caminhaoFinal.velocidade, 0, 0.06);
    caminhaoFinal.velocidade = constrain(caminhaoFinal.velocidade, -2, 8);
    offsetEstrada += caminhaoFinal.velocidade;
    if (qualidadeGrafica > BAIXO && abs(caminhaoFinal.velocidade) > 1 && frameCount % 4 === 0) { criarParticulas(caminhaoFinal.x - 60, height - 95, "#8d6e63"); }
    if (offsetEstrada >= 4000) { chegouNaCidade = true; timerChegada = 0; }
  } else { caminhaoFinal.velocidade = lerp(caminhaoFinal.velocidade, 0, 0.1); timerChegada++; if (timerChegada > 120) estado = VITORIA; }
  desenharCaminhaoFinal(caminhaoFinal.x, height - 120, caminhaoFinal.dir, caminhaoFinal.velocidade);
  desenharHUDVelocidade(caminhaoFinal.velocidade);
  if (balaoAtivo) {
    let msg = dispositivo === "pc" ? "Use SETA DIREITA para acelerar!\nChegue à cidade para finalizar a missão!" : "Toque à DIREITA para acelerar!\nChegue à cidade para finalizar a missão!";
    desenharBalaoFala(width / 2, height - 260, msg); 
    if (--tempoBalao <= 0) balaoAtivo = false; 
  }
  desenharUIProgressoViagem(constrain(offsetEstrada / 4000, 0, 1));
  if (chegouNaCidade) {
    fill(0, 0, 0, map(timerChegada, 0, 120, 0, 160)); rect(0, 0, width, height);
    fill(255, 255, 255, map(timerChegada, 0, 120, 0, 255)); textAlign(CENTER, CENTER); textSize(48); textStyle(BOLD); text("CHEGAMOS NA CIDADE!", width / 2, height / 2);
    textSize(24); textStyle(NORMAL); text("Colheita entregue com sucesso!", width / 2, height / 2 + 60);
  }
}

function desenharHUDVelocidade(vel) {
  push(); translate(width - 160, height - 80); fill(0, 0, 0, 150); stroke(255, 255, 255, 100); strokeWeight(2); rect(0, 0, 140, 60, 12); noStroke(); fill(255); textAlign(LEFT, CENTER); textSize(13); textStyle(BOLD); text("VELOCIDADE", 10, 15); fill(50); rect(10, 30, 120, 14, 7);
  let rVel = vel > 5 ? 244 : vel > 2 ? 255 : 76;
  let gVel = vel > 5 ? 67 : vel > 2 ? 152 : 175;
  let bVel = vel > 5 ? 54 : vel > 2 ? 0 : 80;
  fill(rVel, gVel, bVel); rect(10, 30, map(abs(vel), 0, 8, 0, 120), 14, 7); fill(255); textSize(11); textAlign(CENTER, CENTER); text(nf(abs(vel * 12), 1, 0) + " km/h", 70, 37); pop();
}

function desenharUIProgressoViagem(prog) {
  push(); let larg = min(width - 100, 500); translate(width / 2 - larg / 2, 40); fill(0, 0, 0, 100); rect(0, 0, larg, 28, 14); fill(2, 119, 189); rect(0, 0, prog * larg, 28, 14);
  fill(255); textAlign(LEFT, CENTER); textSize(18); text("🌾", 6, 14); textAlign(RIGHT, CENTER); text("🏙️", larg - 6, 14); textAlign(CENTER, CENTER); textSize(14); textStyle(BOLD); text("VIAGEM À CIDADE: " + nf(prog * 100, 1, 0) + "%", larg / 2, 14);
  let xCam = prog * larg; fill(255, 241, 118); circle(xCam, 14, 18); fill(30); textSize(12); text("🚛", xCam, 14); pop();
}

function desenharVitoria() {
  for (let i = 0; i <= height; i++) { let t = i / height; let c = lerpColor(color(26, 35, 126), color(40, 53, 147), t); stroke(c); line(0, i, width, i); }
  noStroke();
  if (qualidadeGrafica > BAIXO) { randomSeed(frameCount); for (let i = 0; i < 60; i++) { let cx = random(width); let cy = (random(height) + frameCount * 2) % height; fill(random(255), random(255), random(100, 255)); push(); translate(cx, cy); rotate(random(TWO_PI)); rect(0, 0, random(6, 14), random(4, 8), 2); pop(); } randomSeed(); }
  desenharFazendeiro(width / 2, height - 120, true, frameCount * 0.3, 1);
  fill(0, 0, 0, 180); rect(0, 0, width, height);
  desenharFazendeiro(width / 2, height - 120, true, frameCount * 0.3, 1);
  textAlign(CENTER, CENTER); fill(0, 0, 0, 80); textSize(70); textStyle(BOLD); text("MISSÃO CUMPRIDA!", width / 2 + 5, height / 2 - 100 + 5); fill(255, 241, 118); text("MISSÃO CUMPRIDA!", width / 2, height / 2 - 100);
  fill(255); textSize(24); textStyle(NORMAL); text("Você plantou, protegeu, colheu e entregou à cidade!", width / 2, height / 2 - 20);
  fill(200, 240, 200); textSize(18); text("O Agro Forte agradece sua dedicação como guardião da terra!", width / 2, height / 2 + 40);
  fill(255, 220, 100); textSize(16); textStyle(BOLD); text("Trigos colhidos: " + trigoColetados + "/" + metaTrigo + "   |   Pragas eliminadas: " + pragasEliminadas + "/" + metaPragas, width / 2, height / 2 + 100);
  fill(180, 180, 180, 220); textSize(16); textStyle(NORMAL); if (floor(frameCount / 40) % 2 === 0) text(dispositivo === "pc" ? "Pressione ESC para voltar ao menu" : "Toque para voltar ao menu", width / 2, height / 2 + 150);
}

// ==================== AUXILIARES GERAIS ====================

function desenharBalaoFala(x, y, txt) {
  push(); translate(x, y); fill(255); stroke(46, 125, 50); strokeWeight(4); rectMode(CENTER); rect(0, 0, 420, 100, 20); noStroke(); fill(46, 125, 50); triangle(-15, 50, 15, 50, 0, 70); fill(50); textAlign(CENTER, CENTER); textSize(15); textStyle(BOLD); text(txt, 0, 0); pop();
}

function desenharPraga(p) {
  push(); translate(p.x, p.y);
  fill(183, 28, 28); noStroke();
  circle(0, 0, 25); fill(0); circle(-5, -5, 4); circle(5, -5, 4);
  stroke(0); strokeWeight(2); line(-10, -15, -15, -25); line(10, -15, 15, -25);
  pop();
}

function desenharUIProgresso(titulo, atual, total, corHex) { push(); let larguraBarra = 300; let progresso = (atual / total) * larguraBarra; translate(width/2 - larguraBarra/2, 40); fill(0, 0, 0, 100); rect(0, 0, larguraBarra, 25, 12); fill(corHex); rect(0, 0, min(progresso, larguraBarra), 25, 12); textAlign(CENTER, BOTTOM); fill(255); textSize(18); textStyle(BOLD); text(`${titulo}: ${atual}/${total}`, larguraBarra/2, -10); pop(); }
function desenharTrigoRemaster(x, y, offset) { push(); translate(x, y); 
  let balanco = (qualidadeGrafica > BAIXO) ? sin(frameCount * 0.06 + offset) * 0.15 + vento * 0.2 : 0; 
  rotate(balanco); stroke(251, 192, 45); strokeWeight(4); line(0, 0, 0, -45); noStroke(); fill(253, 216, 53); for (let i = 0; i < 6; i++) { ellipse(-6, -15 - (i * 7), 10, 6); ellipse(6, -15 - (i * 7), 10, 6); } ellipse(0, -52, 8, 10); pop(); }
function desenharBotao(btn, rotulo, tamanhoTexto = 26) { let sobre = mouseX > btn.x && mouseX < btn.x + btn.largura && mouseY > btn.y && mouseY < btn.y + btn.altura; let escala = (qualidadeGrafica > BAIXO && sobre) ? 1.05 : 1; push(); translate(btn.x + btn.largura / 2, btn.y + btn.altura / 2); scale(escala); fill(sobre ? 67 : 46, sobre ? 160 : 125, sobre ? 71 : 50); stroke(27, 94, 32); strokeWeight(4); rect(-btn.largura / 2, -btn.altura / 2, btn.largura, btn.altura, 20); fill(255); textAlign(CENTER, CENTER); textSize(tamanhoTexto); textStyle(BOLD); text(rotulo, 0, 0); pop(); }

function desenharPainelConfiguracoes() { 
  push(); fill(0, 0, 0, 170); rect(0, 0, width, height); 
  fill(255); stroke(27, 94, 32); strokeWeight(5); rect(width / 2 - 280, height / 2 - 170, 560, 390, 28); 
  noStroke(); fill(27, 94, 32); textStyle(BOLD); textSize(34); textAlign(CENTER, CENTER); text("CONFIGURAÇÕES", width / 2, height / 2 - 115); 
  
  // Interface de Seleção de Qualidade
  let yQ = height / 2 + 20;
  textAlign(CENTER, CENTER); textSize(20); fill(50); text("QUALIDADE GRÁFICA", width / 2, yQ - 60);
  
  // Opções: BAIXO, MÉDIO, ALTO
  let opcoes = ["BAIXO", "MÉDIO", "ALTO"];
  let descricoes = ["Sem animação e sombras", "Com animação, sem sombras", "Com animação e sombras"];
  
  for (let i = 0; i < 3; i++) {
    let xPos = width / 2 + (i - 1) * 140;
    let selecionado = (qualidadeGrafica === i);
    
    // Botão da opção
    stroke(selecionado ? 27 : 200, selecionado ? 94 : 200, selecionado ? 32 : 200);
    strokeWeight(selecionado ? 4 : 2);
    fill(selecionado ? 200 : 255, selecionado ? 230 : 255, selecionado ? 201 : 255);
    rectMode(CENTER); rect(xPos, yQ, 120, 50, 10);
    
    // Texto da opção
    noStroke(); fill(selecionado ? 27 : 100); textStyle(BOLD); textSize(18); text(opcoes[i], xPos, yQ);
    
    // Marcador de seleção (bolinha embaixo)
    if (selecionado) { fill(27, 94, 32); circle(xPos, yQ + 35, 10); }
  }
  
  // Descrição do nível atual
  fill(80); textStyle(NORMAL); textSize(14); text(descricoes[qualidadeGrafica], width / 2, yQ + 65);
  
  desenharBotao(botaoAlternarFullscreen, fullscreen() ? "JANELA" : "TELA CHEIA", 20); 
  desenharBotao(botaoFecharConfig, "FECHAR", 22); 
  pop(); 
}

function mouseSobreBotao(btn) { return mouseX > btn.x && mouseX < btn.x + btn.largura && mouseY > btn.y && mouseY < btn.y + btn.altura; }
function criarParticulas(x, y, cor) { for (let i = 0; i < 12; i++) particulas.push({ x: x, y: y, vx: random(-3, 3), vy: random(-5, -1), vida: 255, cor: cor, tam: random(4, 8) }); }
function desenharParticulas() { for (let i = particulas.length - 1; i >= 0; i--) { let p = particulas[i]; fill(p.cor); circle(p.x, p.y, p.tam); p.x += p.vx; p.y += p.vy; p.vida -= 6; if (p.vida <= 0) particulas.splice(i, 1); } }
function desenharIluminacaoRealista() { noFill(); for (let i = 0; i < 150; i += 10) { stroke(0, 0, 0, map(i, 0, 150, 40, 0)); strokeWeight(i); rect(0, 0, width, height); } }

// ==================== INTERAÇÃO ====================

function mousePressed() {
  if (!primeiraInteracao) { fullscreen(true); primeiraInteracao = true; }
  if (estado === SELECAO_DISPOSITIVO) { if (mouseSobreBotao(botaoPC)) { dispositivo = "pc"; estado = MENU; } else if (mouseSobreBotao(botaoCelular)) { dispositivo = "celular"; estado = (windowWidth > windowHeight) ? MENU : VIRAR_TELA; } }
  else if (estado === MENU) { 
    if (menuConfiguracoesAberto) { 
      let yQ = height / 2 + 20;
      // Clique nas opções de qualidade
      for (let i = 0; i < 3; i++) {
        let xPos = width / 2 + (i - 1) * 140;
        if (mouseX > xPos - 60 && mouseX < xPos + 60 && mouseY > yQ - 25 && mouseY < yQ + 25) { qualidadeGrafica = i; }
      }
      if (mouseSobreBotao(botaoAlternarFullscreen)) fullscreen(!fullscreen()); 
      else if (mouseSobreBotao(botaoFecharConfig)) menuConfiguracoesAberto = false; 
      return; 
    } 
    if (mouseSobreBotao(botaoJogar)) { estado = CUSTOMIZAR; } else if (mouseSobreBotao(botaoConfiguracoes)) menuConfiguracoesAberto = true; 
  }
  else if (estado === CUSTOMIZAR) {
    if (mouseSobreBotao(botaoConfirmarCustom)) { estado = CUTSCENE; indiceFala = 0; opacidadeTexto = 0; }
    else if (mouseY > height / 2 + 40 && mouseY < height / 2 + 120) {
      if (mouseX > width / 2 - 250 && mouseX < width / 2 - 150) indexPele = (indexPele + 1) % coresPele.length;
      else if (mouseX > width / 2 - 116 && mouseX < width / 2 - 16) indexCamisa = (indexCamisa + 1) % coresCamisa.length;
      else if (mouseX > width / 2 + 16 && mouseX < width / 2 + 116) indexChapeu = (indexChapeu + 1) % coresChapeu.length;
      else if (mouseX > width / 2 + 150 && mouseX < width / 2 + 250) indexCabelo = (indexCabelo + 1) % coresCabelo.length;
    }
  }
  else if (estado === CUTSCENE) avancarCutscene();
  else if (estado === DRONE) { if (dispositivo === "pc") tiros.push({ x: mouseX, y: mouseY }); else if (touches.length > 0) tiros.push({ x: mouseX, y: mouseY }); }
  else if (estado === EXPLICACAO_FINAL && tempoExplicacaoFinal > 120) explicacaoFinalClicada = true;
  else if (estado === VITORIA) { estado = MENU; inicializarFases(); }
}

function touchStarted() {
  mousePressed(); return false;
}

function avancarCutscene() { if (indiceFala < falasCutscene.length - 1) { indiceFala++; opacidadeTexto = 0; } else { estado = PLANTANDO; personagem.x = 180; balaoAtivo = true; tempoBalao = 400; } }
function keyPressed() { 
  if (!primeiraInteracao) { fullscreen(true); primeiraInteracao = true; }
  if (estado === MENU && menuConfiguracoesAberto && keyCode === ESCAPE) menuConfiguracoesAberto = false; 
  else if (keyCode === ESCAPE) { estado = MENU; inicializarFases(); } 
  else if (estado === CUTSCENE) avancarCutscene(); 
  else if (estado === EXPLICACAO_FINAL && tempoExplicacaoFinal > 120) explicacaoFinalClicada = true;
  else if (estado === VITORIA && keyCode === ESCAPE) { estado = MENU; inicializarFases(); }
}
