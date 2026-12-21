const API_BASE_URL = 'https://brasileirao-serie-a-3xqa.onrender.com';

// ==========================================================
// MENU MOBILE (hbg)
// ==========================================================
document.addEventListener("DOMContentLoaded", () => {
    const mobileMenu = document.getElementById("mobile-menu");
    const navLinks = document.getElementById("nav-links");

    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener("click", () => {
            mobileMenu.classList.toggle("active");
            navLinks.classList.toggle("active");
        });
    }
});

function reveal() {
    var reveals = document.querySelectorAll(".reveal");
    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        if (elementTop < windowHeight - 50) { reveals[i].classList.add("active"); }
    }
}
window.addEventListener("scroll", reveal);
reveal();

// =====================================================
// LÓGICA COMPARTILHADA (DASHBOARDS TIMES E TÉCNICOS/JOGADORES)
// =====================================================
const selectTime = document.getElementById('select-time');
let chartPizza = null;
let chartLinha = null;

// Atualiza o HTML com segurança e formata N/D
function atualizarKPI(id, valor, sufixo = '') {
    const elemento = document.getElementById(id);
    if (elemento) {
        if (valor === "N/D" || valor === "N/A" || valor === null || valor === undefined) {
            elemento.innerText = "N/D";
            elemento.style.color = "#475569"; // Cinza escuro para falta de registro histórico
        } else {
            elemento.innerText = valor + sufixo;
            elemento.style.color = ""; // Herda a cor padrão do CSS
        }
    }
}

if (selectTime) {
    selectTime.addEventListener('change', carregarDadosTime);

    async function carregarTimes() {
        try {
            const res = await fetch(`${API_BASE_URL}/times`);
            const data = await res.json();
            
            selectTime.innerHTML = '';
            data.times.forEach(time => {
                let option = document.createElement('option');
                option.value = time;
                option.text = time;
                if (time === "Sao Paulo") option.selected = true;
                selectTime.appendChild(option);
            });
            carregarDadosTime();
        } catch (error) { console.error("Erro:", error); }
    }

    async function carregarDadosTime() {
        const time = selectTime.value;
        try {
            const response = await fetch(`${API_BASE_URL}/estatisticas/${encodeURIComponent(time)}`);
            if (response.ok) {
                const data = await response.json();
                
                // KPIs coletivos
                atualizarKPI('kpi-partidas', data.geral.partidas);
                atualizarKPI('kpi-gols-pro', data.geral.gols_pro);
                atualizarKPI('kpi-gols-contra', data.geral.gols_contra);
                atualizarKPI('txt-formacao', data.geral.formacao);
                atualizarKPI('kpi-posse', data.geral.posse_media, '%');
                atualizarKPI('kpi-prec-fin', data.detalhes.precisao_finalizacao, '%');
                atualizarKPI('kpi-prec-pass', data.detalhes.precisao_passes, '%');
                atualizarKPI('kpi-escanteios', data.detalhes.escanteios);
                atualizarKPI('kpi-faltas', data.detalhes.faltas);
                atualizarKPI('kpi-impedimentos', data.detalhes.impedimentos);
                atualizarKPI('kpi-amarelos', data.detalhes.amarelos);
                atualizarKPI('kpi-vermelhos', data.detalhes.vermelhos);

                // Tabela de Técnicos
                const tabela = document.getElementById('tabela-tecnicos');
                if (tabela) {
                    tabela.innerHTML = '';
                    if (data.tecnicos && data.tecnicos.length > 0) {
                        data.tecnicos.forEach(tec => {
                            tabela.innerHTML += `<tr><td>${tec.tecnico}</td><td>${tec.jogos}</td><td style="color:#d4f914; font-weight: bold;">${tec.aproveitamento}%</td></tr>`;
                        });
                    } else {
                        tabela.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#475569; padding: 20px;">Registros táticos insuficientes na era moderna.</td></tr>`;
                    }
                }

                // Destaques Individuais de Jogadores (Artilharia + Cartões)
                const tabelaArtilheiros = document.getElementById('tabela-artilheiros');
                const jogAmareloNome = document.getElementById('jog-amarelo-nome');
                const jogAmareloQtd = document.getElementById('jog-amarelo-qtd');
                const jogVermelhoNome = document.getElementById('jog-vermelho-nome');
                const jogVermelhoQtd = document.getElementById('jog-vermelho-qtd');

                if (data.jogadores) {
                    if (tabelaArtilheiros) {
                        const artilheiros = data.jogadores.top_artilheiros || [];
                        if (artilheiros.length === 0) {
                            tabelaArtilheiros.innerHTML = `
                                <tr>
                                    <td colspan="3" style="text-align: center; color: #475569; padding: 20px;">
                                        Sem registros de gols individuais no período (2014–2025).
                                    </td>
                                </tr>
                            `;
                        } else {
                            tabelaArtilheiros.innerHTML = artilheiros.map((item, idx) => `
                                <tr>
                                    <td><strong class="neon-text">#${idx + 1}</strong></td>
                                    <td>${item.atleta}</td>
                                    <td style="text-align: right;"><strong class="neon-text">${item.gols}</strong></td>
                                </tr>
                            `).join('');
                        }
                    }

                    if (jogAmareloNome && jogAmareloQtd) {
                        if (data.jogadores.mais_amarelos) {
                            jogAmareloNome.textContent = data.jogadores.mais_amarelos.atleta;
                            jogAmareloNome.style.color = "";
                            jogAmareloQtd.textContent = data.jogadores.mais_amarelos.quantidade;
                        } else {
                            jogAmareloNome.textContent = "Sem registros (2014–2024)";
                            jogAmareloNome.style.color = "#475569";
                            jogAmareloQtd.textContent = "N/D";
                        }
                    }

                    if (jogVermelhoNome && jogVermelhoQtd) {
                        if (data.jogadores.mais_vermelhos) {
                            jogVermelhoNome.textContent = data.jogadores.mais_vermelhos.atleta;
                            jogVermelhoNome.style.color = "";
                            jogVermelhoQtd.textContent = data.jogadores.mais_vermelhos.quantidade;
                        } else {
                            jogVermelhoNome.textContent = "Sem registros (2014–2024)";
                            jogVermelhoNome.style.color = "#475569";
                            jogVermelhoQtd.textContent = "N/D";
                        }
                    }
                }

                // Gráficos (times.html)
                if (document.getElementById('graficoAproveitamento')) {
                    renderizarGraficoPizza(data.geral.vitorias, data.geral.empates, data.geral.derrotas);
                }
                
                if (document.getElementById('graficoLinhaPosicao')) {
                    if (data.historico_posicoes.anos.length > 0) {
                        renderizarGraficoLinha(data.historico_posicoes.anos, data.historico_posicoes.posicoes);
                    } else if (chartLinha) {
                        chartLinha.destroy();
                    }
                }
            }
        } catch (error) { console.error("Erro:", error); }
    }

    function renderizarGraficoPizza(vitorias, empates, derrotas) {
        const ctx = document.getElementById('graficoAproveitamento').getContext('2d');
        if (chartPizza) chartPizza.destroy();
        chartPizza = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Vitórias', 'Empates', 'Derrotas'],
                datasets: [{ data: [vitorias, empates, derrotas], backgroundColor: ['#d4f914', '#94a3b8', '#ef4444'], borderWidth: 0, cutout: '75%' }]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#fff' } } } }
        });
    }

    function renderizarGraficoLinha(anos_array, posicoes_array) {
        const ctx = document.getElementById('graficoLinhaPosicao').getContext('2d');
        if (chartLinha) chartLinha.destroy();
        
        chartLinha = new Chart(ctx, {
            type: 'line',
            data: {
                labels: anos_array,
                datasets: [{
                    label: 'Posição', data: posicoes_array, borderColor: '#d4f914', backgroundColor: 'rgba(212, 249, 20, 0.1)', borderWidth: 3, tension: 0.3, fill: true, pointBackgroundColor: '#d4f914', pointBorderColor: '#d4f914', pointRadius: 6
                }]
            },
            options: { responsive: true, scales: { y: { reverse: true, min: 1, max: 20, ticks: { color: '#94a3b8' } }, x: { ticks: { color: '#94a3b8' } } }, plugins: { legend: { display: false } } }
        });
    }
    carregarTimes();
}

// =====================================================
// PÁGINA: SIMULADOR TÁTICO (simulador.html)
// =====================================================
const btnSimular = document.querySelector('.btn-simular');
if (btnSimular) {
    const inputs = ['chutes', 'posse', 'passes', 'escanteios'];
    inputs.forEach(id => {
        document.getElementById(`inp-${id}`).addEventListener('input', (e) => {
            document.getElementById(`val-${id}`).innerText = e.target.value;
        });
    });

    async function calcularPrevisao() {
        const chutes = document.getElementById('inp-chutes').value;
        const passes = document.getElementById('inp-passes').value;
        const posse = document.getElementById('inp-posse').value;
        const escanteios = document.getElementById('inp-escanteios').value;
        const mando = document.getElementById('inp-mando').value;

        const anel = document.getElementById('anel-resultado');
        const texto = document.getElementById('resultado-porcentagem');
        const descricao = document.getElementById('resultado-texto');

        btnSimular.innerText = "PROCESSANDO...";
        try {
            const response = await fetch(`${API_BASE_URL}/prever?chutes_alvo=${chutes}&precisao_passes=${passes}&posse_bola=${posse}&escanteios=${escanteios}&eh_mandante=${mando}`);
            if (response.ok) {
                const data = await response.json();
                const prob = data.probabilidade_vitoria_percentual;
                texto.innerText = `${prob}%`;
                
                if (prob >= 50) {
                    anel.style.borderColor = "#d4f914"; anel.style.boxShadow = "0 0 30px rgba(212, 249, 20, 0.4)"; descricao.innerText = "Alta probabilidade de vitória identificada pelo modelo.";
                } else if (prob >= 35) {
                    anel.style.borderColor = "#f59e0b"; anel.style.boxShadow = "0 0 30px rgba(245, 158, 11, 0.4)"; descricao.innerText = "Cenário de equilíbrio. Forte tendência de empate.";
                } else {
                    anel.style.borderColor = "#ef4444"; anel.style.boxShadow = "0 0 30px rgba(239, 68, 68, 0.4)"; descricao.innerText = "Alerta: volume de jogo inofensivo. Alta chance de derrota.";
                }
            }
        } catch (error) { texto.innerText = "OFF"; }
        btnSimular.innerText = "EXECUTAR SIMULAÇÃO";
    }
    window.calcularPrevisao = calcularPrevisao;
}

// ==========================================================
// MODAL DE IMAGENS (PÁGINA DE ANÁLISES) - dar zoom nas imagens
// ==========================================================
function abrirModal(imgElement) {
    const modal = document.getElementById("modal-imagem");
    const imgModal = document.getElementById("img-ampliada");
    
    if (modal && imgModal) {
        modal.style.display = "flex";
        imgModal.src = imgElement.src;
        setTimeout(() => {
            modal.style.opacity = "1";
        }, 10);
    }
}

function fecharModal() {
    const modal = document.getElementById("modal-imagem");
    if (modal) {
        modal.style.opacity = "0";
        setTimeout(() => {
            modal.style.display = "none";
        }, 300);
    }
}

document.addEventListener('keydown', function(event) {
    if (event.key === "Escape") {
        fecharModal();
    }
});
