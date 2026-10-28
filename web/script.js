// // ==========================================================
// // MENU MOBILE (hbg)
// // ==========================================================
// document.addEventListener("DOMContentLoaded", () => {
//     const mobileMenu = document.getElementById("mobile-menu");
//     const navLinks = document.getElementById("nav-links");

//     if (mobileMenu && navLinks) {
//         mobileMenu.addEventListener("click", () => {
//             mobileMenu.classList.toggle("active");
//             navLinks.classList.toggle("active");
//         });
//     }
// });

// function reveal() {
//     var reveals = document.querySelectorAll(".reveal");
//     for (var i = 0; i < reveals.length; i++) {
//         var windowHeight = window.innerHeight;
//         var elementTop = reveals[i].getBoundingClientRect().top;
//         if (elementTop < windowHeight - 50) { reveals[i].classList.add("active"); }
//     }
// }
// window.addEventListener("scroll", reveal);
// reveal(); 

// // =====================================================
// // LÓGICA COMPARTILHADA (DASHBOARDS TIMES E TÉCNICOS)
// // =====================================================
// const selectTime = document.getElementById('select-time');
// let chartPizza = null;
// let chartLinha = null;

// // FUNÇÃO MÁGICA: Atualiza o HTML com segurança e formata N/D
// function atualizarKPI(id, valor, sufixo = '') {
//     const elemento = document.getElementById(id);
//     if (elemento) {
//         if (valor === "N/D" || valor === "N/A" || valor === null) {
//             elemento.innerText = "N/D";
//             elemento.style.color = "#475569"; // Cinza escuro para indicar falta de registro histórico
//         } else {
//             elemento.innerText = valor + sufixo;
//             elemento.style.color = ""; // Reseta para herdar a cor do CSS (o Verde Neon)
//         }
//     }
// }

// if (selectTime) {
//     selectTime.addEventListener('change', carregarDadosTime);

//     async function carregarTimes() {
//         try {
//             const res = await fetch('http://127.0.0.1:8000/times');
//             const data = await res.json();
            
//             selectTime.innerHTML = '';
//             data.times.forEach(time => {
//                 let option = document.createElement('option');
//                 option.value = time;
//                 option.text = time;
//                 if(time === "Sao Paulo") option.selected = true; 
//                 selectTime.appendChild(option);
//             });
//             carregarDadosTime();
//         } catch (error) { console.error("Erro:", error); }
//     }

//     async function carregarDadosTime() {
//         const time = selectTime.value;
//         try {
//             const response = await fetch(`http://127.0.0.1:8000/estatisticas/${time}`);
//             if(response.ok) {
//                 const data = await response.json();
                
//                 // O atualizarKPI cuida de preencher apenas o que existe na página atual
//                 atualizarKPI('kpi-partidas', data.geral.partidas);
//                 atualizarKPI('kpi-gols-pro', data.geral.gols_pro);
//                 atualizarKPI('kpi-gols-contra', data.geral.gols_contra);
//                 atualizarKPI('txt-formacao', data.geral.formacao);
//                 atualizarKPI('kpi-posse', data.geral.posse_media, '%');
//                 atualizarKPI('kpi-prec-fin', data.detalhes.precisao_finalizacao, '%');
//                 atualizarKPI('kpi-prec-pass', data.detalhes.precisao_passes, '%');
//                 atualizarKPI('kpi-escanteios', data.detalhes.escanteios);
//                 atualizarKPI('kpi-faltas', data.detalhes.faltas);
//                 atualizarKPI('kpi-impedimentos', data.detalhes.impedimentos);
//                 atualizarKPI('kpi-amarelos', data.detalhes.amarelos);
//                 atualizarKPI('kpi-vermelhos', data.detalhes.vermelhos);

//                 // Tabela de Técnicos (Se existir na página)
//                 const tabela = document.getElementById('tabela-tecnicos');
//                 if (tabela) {
//                     tabela.innerHTML = ''; 
//                     if (data.tecnicos && data.tecnicos.length > 0) {
//                         data.tecnicos.forEach(tec => {
//                             tabela.innerHTML += `<tr><td>${tec.tecnico}</td><td>${tec.jogos}</td><td style="color:#d4f914; font-weight: bold;">${tec.aproveitamento}%</td></tr>`;
//                         });
//                     } else {
//                         // Mensagem elegante para times que não tem técnicos registrados com > 5 jogos
//                         tabela.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#475569; padding: 20px;">Registros táticos insuficientes na era moderna.</td></tr>`;
//                     }
//                 }

//                 // Gráficos (Se existirem na página)
//                 if(document.getElementById('graficoAproveitamento')){
//                     renderizarGraficoPizza(data.geral.vitorias, data.geral.empates, data.geral.derrotas);
//                 }
                
//                 if(document.getElementById('graficoLinhaPosicao')) {
//                     if (data.historico_posicoes.anos.length > 0) {
//                         renderizarGraficoLinha(data.historico_posicoes.anos, data.historico_posicoes.posicoes);
//                     } else if (chartLinha) {
//                         chartLinha.destroy(); // Apaga o gráfico se o time não tiver histórico
//                     }
//                 }
//             }
//         } catch (error) { console.error("Erro:", error); }
//     }

//     function renderizarGraficoPizza(vitorias, empates, derrotas) {
//         const ctx = document.getElementById('graficoAproveitamento').getContext('2d');
//         if(chartPizza) chartPizza.destroy();
//         chartPizza = new Chart(ctx, {
//             type: 'doughnut',
//             data: {
//                 labels: ['Vitórias', 'Empates', 'Derrotas'],
//                 datasets: [{ data: [vitorias, empates, derrotas], backgroundColor: ['#d4f914', '#94a3b8', '#ef4444'], borderWidth: 0, cutout: '75%'}]
//             },
//             options: { responsive: true, plugins: { legend: { position: 'bottom', labels: {color: '#fff'} } } }
//         });
//     }

//     function renderizarGraficoLinha(anos_array, posicoes_array) {
//         const ctx = document.getElementById('graficoLinhaPosicao').getContext('2d');
//         if(chartLinha) chartLinha.destroy();
        
//         // Ajuste: Se o time só jogou 1 ano (ex: Ipatinga), o Chart.js exige configuração especial para mostrar a bolinha
//         chartLinha = new Chart(ctx, {
//             type: 'line',
//             data: {
//                 labels: anos_array,
//                 datasets: [{
//                     label: 'Posição', data: posicoes_array, borderColor: '#d4f914', backgroundColor: 'rgba(212, 249, 20, 0.1)', borderWidth: 3, tension: 0.3, fill: true, pointBackgroundColor: '#d4f914', pointBorderColor: '#d4f914', pointRadius: 6
//                 }]
//             },
//             options: { responsive: true, scales: { y: { reverse: true, min: 1, max: 20, ticks: {color: '#94a3b8'} }, x: { ticks: {color: '#94a3b8'} } }, plugins: { legend: { display: false } } }
//         });
//     }
//     carregarTimes();
// }

// // =====================================================
// // PÁGINA: SIMULADOR IA (simulador.html)
// // =====================================================
// const btnSimular = document.querySelector('.btn-simular');
// if (btnSimular) {
//     const inputs = ['chutes', 'posse', 'passes', 'escanteios'];
//     inputs.forEach(id => {
//         document.getElementById(`inp-${id}`).addEventListener('input', (e) => {
//             document.getElementById(`val-${id}`).innerText = e.target.value;
//         });
//     });

//     async function calcularPrevisao() {
//         const chutes = document.getElementById('inp-chutes').value;
//         const passes = document.getElementById('inp-passes').value;
//         const posse = document.getElementById('inp-posse').value;
//         const escanteios = document.getElementById('inp-escanteios').value;
//         const mando = document.getElementById('inp-mando').value;

//         const anel = document.getElementById('anel-resultado');
//         const texto = document.getElementById('resultado-porcentagem');
//         const descricao = document.getElementById('resultado-texto');

//         btnSimular.innerText = "PROCESSANDO...";
//         try {
//             const response = await fetch(`http://127.0.0.1:8000/prever?chutes_alvo=${chutes}&precisao_passes=${passes}&posse_bola=${posse}&escanteios=${escanteios}&eh_mandante=${mando}`);
//             if(response.ok) {
//                 const data = await response.json();
//                 const prob = data.probabilidade_vitoria_percentual;
//                 texto.innerText = `${prob}%`;
                
//                 if(prob >= 50) {
//                     anel.style.borderColor = "#d4f914"; anel.style.boxShadow = "0 0 30px rgba(212, 249, 20, 0.4)"; descricao.innerText = "Alta probabilidade de vitória identificada pelo modelo.";
//                 } else if (prob >= 35) {
//                     anel.style.borderColor = "#f59e0b"; anel.style.boxShadow = "0 0 30px rgba(245, 158, 11, 0.4)"; descricao.innerText = "Cenário de equilíbrio. Forte tendência de empate.";
//                 } else {
//                     anel.style.borderColor = "#ef4444"; anel.style.boxShadow = "0 0 30px rgba(239, 68, 68, 0.4)"; descricao.innerText = "Alerta: volume de jogo inofensivo. Alta chance de derrota.";
//                 }
//             }
//         } catch (error) { texto.innerText = "OFF"; }
//         btnSimular.innerText = "EXECUTAR SIMULAÇÃO";
//     }
//     window.calcularPrevisao = calcularPrevisao;


// }

// // ==========================================================
// // MODAL DE IMAGENS (PÁGINA DE ANÁLISES) - dar zoom nas imagens
// // ==========================================================
// function abrirModal(imgElement) {
//     const modal = document.getElementById("modal-imagem");
//     const imgModal = document.getElementById("img-ampliada");
    
//     if (modal && imgModal) {
//         modal.style.display = "flex"; // Usa flex para centralizar
//         imgModal.src = imgElement.src;
//         // Pequeno atraso para a animação de opacidade funcionar
//         setTimeout(() => {
//             modal.style.opacity = "1";
//         }, 10);
//     }
// }

// function fecharModal() {
//     const modal = document.getElementById("modal-imagem");
//     if (modal) {
//         modal.style.opacity = "0";
//         // Aguarda a transição de opacidade antes de esconder de fato
//         setTimeout(() => {
//             modal.style.display = "none";
//         }, 300);
//     }
// }

// // Fechar o modal com a tecla ESC
// document.addEventListener('keydown', function(event) {
//     if (event.key === "Escape") {
//         fecharModal();
//     }
// });

// // ==========================================================
// // MENU MOBILE (hbg)
// // ==========================================================
// document.addEventListener("DOMContentLoaded", () => {
//     const mobileMenu = document.getElementById("mobile-menu");
//     const navLinks = document.getElementById("nav-links");

//     if (mobileMenu && navLinks) {
//         mobileMenu.addEventListener("click", () => {
//             mobileMenu.classList.toggle("active");
//             navLinks.classList.toggle("active");
//         });
//     }
// });

// SITE ------------------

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
// LÓGICA COMPARTILHADA (DASHBOARDS TIMES E TÉCNICOS)
// =====================================================
const selectTime = document.getElementById('select-time');
let chartPizza = null;
let chartLinha = null;

// FUNÇÃO MÁGICA: Atualiza o HTML com segurança e formata N/D
function atualizarKPI(id, valor, sufixo = '') {
    const elemento = document.getElementById(id);
    if (elemento) {
        if (valor === "N/D" || valor === "N/A" || valor === null) {
            elemento.innerText = "N/D";
            elemento.style.color = "#475569"; // Cinza escuro para indicar falta de registro histórico
        } else {
            elemento.innerText = valor + sufixo;
            elemento.style.color = ""; // Reseta para herdar a cor do CSS (o Verde Neon)
        }
    }
}

if (selectTime) {
    selectTime.addEventListener('change', carregarDadosTime);

    async function carregarTimes() {
        try {
            const res = await fetch('https://brasileirao-serie-a-3xqa.onrender.com/times');
            const data = await res.json();
            
            selectTime.innerHTML = '';
            data.times.forEach(time => {
                let option = document.createElement('option');
                option.value = time;
                option.text = time;
                if(time === "Sao Paulo") option.selected = true; 
                selectTime.appendChild(option);
            });
            carregarDadosTime();
        } catch (error) { console.error("Erro:", error); }
    }

    async function carregarDadosTime() {
        const time = selectTime.value;
        try {
            const response = await fetch(`https://brasileirao-serie-a-3xqa.onrender.com/estatisticas/${time}`);
            if(response.ok) {
                const data = await response.json();
                
                // O atualizarKPI cuida de preencher apenas o que existe na página atual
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

                // Tabela de Técnicos (Se existir na página)
                const tabela = document.getElementById('tabela-tecnicos');
                if (tabela) {
                    tabela.innerHTML = ''; 
                    if (data.tecnicos && data.tecnicos.length > 0) {
                        data.tecnicos.forEach(tec => {
                            tabela.innerHTML += `<tr><td>${tec.tecnico}</td><td>${tec.jogos}</td><td style="color:#d4f914; font-weight: bold;">${tec.aproveitamento}%</td></tr>`;
                        });
                    } else {
                        // Mensagem elegante para times que não tem técnicos registrados com > 5 jogos
                        tabela.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#475569; padding: 20px;">Registros táticos insuficientes na era moderna.</td></tr>`;
                    }
                }

                // Gráficos (Se existirem na página)
                if(document.getElementById('graficoAproveitamento')){
                    renderizarGraficoPizza(data.geral.vitorias, data.geral.empates, data.geral.derrotas);
                }
                
                if(document.getElementById('graficoLinhaPosicao')) {
                    if (data.historico_posicoes.anos.length > 0) {
                        renderizarGraficoLinha(data.historico_posicoes.anos, data.historico_posicoes.posicoes);
                    } else if (chartLinha) {
                        chartLinha.destroy(); // Apaga o gráfico se o time não tiver histórico
                    }
                }
            }
        } catch (error) { console.error("Erro:", error); }
    }

    function renderizarGraficoPizza(vitorias, empates, derrotas) {
        const ctx = document.getElementById('graficoAproveitamento').getContext('2d');
        if(chartPizza) chartPizza.destroy();
        chartPizza = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Vitórias', 'Empates', 'Derrotas'],
                datasets: [{ data: [vitorias, empates, derrotas], backgroundColor: ['#d4f914', '#94a3b8', '#ef4444'], borderWidth: 0, cutout: '75%'}]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom', labels: {color: '#fff'} } } }
        });
    }

    function renderizarGraficoLinha(anos_array, posicoes_array) {
        const ctx = document.getElementById('graficoLinhaPosicao').getContext('2d');
        if(chartLinha) chartLinha.destroy();
        
        // Ajuste: Se o time só jogou 1 ano (ex: Ipatinga), o Chart.js exige configuração especial para mostrar a bolinha
        chartLinha = new Chart(ctx, {
            type: 'line',
            data: {
                labels: anos_array,
                datasets: [{
                    label: 'Posição', data: posicoes_array, borderColor: '#d4f914', backgroundColor: 'rgba(212, 249, 20, 0.1)', borderWidth: 3, tension: 0.3, fill: true, pointBackgroundColor: '#d4f914', pointBorderColor: '#d4f914', pointRadius: 6
                }]
            },
            options: { responsive: true, scales: { y: { reverse: true, min: 1, max: 20, ticks: {color: '#94a3b8'} }, x: { ticks: {color: '#94a3b8'} } }, plugins: { legend: { display: false } } }
        });
    }
    carregarTimes();
}

// =====================================================
// PÁGINA: SIMULADOR IA (simulador.html)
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
            const response = await fetch(`https://brasileirao-serie-a-3xqa.onrender.com/prever?chutes_alvo=${chutes}&precisao_passes=${passes}&posse_bola=${posse}&escanteios=${escanteios}&eh_mandante=${mando}`);
            if(response.ok) {
                const data = await response.json();
                const prob = data.probabilidade_vitoria_percentual;
                texto.innerText = `${prob}%`;
                
                if(prob >= 50) {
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
        modal.style.display = "flex"; // Usa flex para centralizar
        imgModal.src = imgElement.src;
        // Pequeno atraso para a animação de opacidade funcionar
        setTimeout(() => {
            modal.style.opacity = "1";
        }, 10);
    }
}

function fecharModal() {
    const modal = document.getElementById("modal-imagem");
    if (modal) {
        modal.style.opacity = "0";
        // Aguarda a transição de opacidade antes de esconder de fato
        setTimeout(() => {
            modal.style.display = "none";
        }, 300);
    }
}

// Fechar o modal com a tecla ESC
document.addEventListener('keydown', function(event) {
    if (event.key === "Escape") {
        fecharModal();
    }
});

// ==========================================================
// MENU MOBILE hbg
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
