# ⚽ ** Panorama do Brasileirão — Série A (2003–2025) ** - Trabalho de Conclusão de Curso

**Engenharia de Dados, Aprendizado de Máquina Supervisionado e Aplicação Web Full-Stack aplicados à análise histórica e predição de resultados do Campeonato Brasileiro da Série A.**

> Trabalho de Conclusão de Curso (TCC) apresentado à Faculdade de Computação (FACOM) da **Universidade Federal de Uberlândia (UFU)** para obtenção do grau de Bacharel em Ciência da Computação.  
> **Autor:** Yves Yan Esteves Pereira  
> **Orientador:** Prof. Leandro Nogueira Couto  

---

## 🔗 Links do Projeto em Produção

* **Aplicação Web (Frontend — Vercel):** [https://brasileirao-serie-a-opal.vercel.app](https://brasileirao-serie-a-opal.vercel.app)
* **Documentação Interativa da API (Swagger UI — Render):** [https://brasileirao-serie-a-3xqa.onrender.com/docs](https://brasileirao-serie-a-3xqa.onrender.com/docs)
* **Repositório Oficial (GitHub):** [https://github.com/yvesesteves/brasileirao-serieA](https://github.com/yvesesteves/brasileirao-serieA)

*(Nota: Como a API está hospedada no plano gratuito do Render, ela entra em hibernação após 15 minutos de inatividade. Caso seja o primeiro acesso após esse período, a primeira requisição pode levar cerca de 30 a 50 segundos para reativar o servidor).*

---

## 📌 Sobre o Projeto

Este projeto integra todo o ciclo de vida de uma solução orientada a dados (*data-driven*) aplicada às **23 temporadas da era dos pontos corridos do Campeonato Brasileiro Série A (2003–2025)**:

1. **Engenharia de Dados (ETL):** Unificação de bases históricas tabulares (`CSV`, 2003–2024) e semiestruturadas (`JSON`, temporada 2025), resolução nominal de 45 clubes, mapeamento geográfico das 15 Unidades Federativas, correção cronológica das rodadas deslocadas pela pandemia de COVID-19 (2020/2021) e expurgo de falsos zeros estatísticos — consolidando **9.545 partidas (19.090 registros por equipe)**.
2. **Análise Exploratória de Dados (EDA):** Investigação quantitativa de fenômenos estruturais da competição, incluindo vantagem do mando de campo, impacto dos jogos com portões fechados na pandemia, evolução da média de gols por ciclo tático, impacto disciplinar e competitivo do Árbitro Assistente de Vídeo (VAR) e manifestação do *Score Effect*.
3. **Aprendizado de Máquina Supervisionado:** Modelagem preditiva sobre o recorte da era moderna com cobertura tática integral (**2015–2025**, totalizando **5.776 registros**), seleção de atributos para eliminação de multicolinearidade, comparação entre **Regressão Logística**, **Random Forest** e **XGBoost** via Validação Cruzada *K-Fold* ($K = 5$), interpretabilidade com **SHAP Values** e auditoria de anomalias ("zebras") via Matriz de Confusão.
4. **Aplicação Web Full-Stack Responsiva:** Arquitetura cliente-servidor desacoplada conectando uma API RESTful em **FastAPI** a uma interface interativa desenvolvida com **HTML5, CSS3 e JavaScript nativo** (`Chart.js`), com painéis analíticos por clube, ranking de treinadores e simulador preditivo em tempo real.

---

## 🗂️ Estrutura do Repositório

```text
brasileirao-serieA/
├── api/
│   └── main.py                         # Servidor FastAPI com endpoints REST e inferência do modelo
├── data/
│   ├── raw/                            # Bases brutos originais (CSVs 2003–2024 e JSONs 2003–2025)
│   └── processed/                      # Bases higienizadas e modelo serializado (.pkl)
│       ├── brasileirao_consolidado.csv # Dataset unificado (19.090 registros / 9.545 partidas)
│       ├── gols_consolidado.csv        # Registros detalhados de gols
│       ├── cartoes_consolidado.csv     # Registros detalhados de cartões
│       └── modelo_random_forest_v2.pkl # Classificador Random Forest V2 treinado
├── notebooks/
│   ├── 01_pre_processamento.ipynb      # Pipeline de ETL, limpeza, resolução de entidades e testes
│   ├── 02_analise_exploratoria.ipynb   # Análise histórica (2003–2025) e geração dos gráficos EDA
│   └── 04_machine_learning.ipynb       # Feature selection, K-Fold, SHAP e auditoria de erros
├── web/
│   ├── index.html                      # Página inicial e visão geral da arquitetura
│   ├── analises.html                   # Painel visual das descobertas estatísticas (2003–2025)
│   ├── times.html                      # Dashboard dinâmico de desempenho histórico por clube
│   ├── tecnicos.html                   # Indicadores táticos e ranking de treinadores (2014–2025)
│   ├── simulador.html                  # Simulador preditivo interativo e auditoria de zebras
│   ├── style.css                       # Estilização Dark UI, Glassmorphism e responsividade
│   ├── script.js                       # Consumo assíncrono da API (fetch) e gráficos Chart.js
│   └── img/                            # Gráficos analíticos renderizados para a interface
├── requirements.txt                    # Dependências Python do projeto
└── README.md                           # Documentação do repositório
```

---

## 📊 Principais Descobertas (2003–2025)

* **Predomínio do Fator Casa:** Nos 9.545 jogos analisados, os mandantes venceram **49,67%** das partidas, empataram **26,40%** e perderam **23,93%** (pontuando em **76,07%** dos confrontos em seus domínios).
* **Efeito da Pandemia (Portões Fechados):** A taxa anual de vitórias dos mandantes (média histórica de **49,5%**) recuou para o menor patamar da série em **2020 (43,7%)** e permaneceu reduzida em **2021 (46,3%)**, retornando a **50,3%** com a volta integral do público.
* **Impacto do VAR (Pós-2019):** Comparando os períodos Pré-VAR (2003–2018) e Pós-VAR (2019–2025), as vitórias dos mandantes recuaram de **50,8% para 47,3%**, enquanto a média de cartões vermelhos por jogo saltou de **0,06 para 0,23** (crescimento de quase 4x).
* **Score Effect (Efeito de Placar):** A posse de bola apresenta correlação linear levemente negativa com a conquista de pontos (**$r = -0,07$**), refletindo equipes em desvantagem no placar que acumulam posse improdutiva contra adversários fechados em linha baixa.

---

## 🤖 Modelagem Preditiva e Resultados de Machine Learning

Para o treinamento supervisionado, utilizou-se o recorte da **Era Moderna (2015–2025)** com cobertura tática completa (**5.776 registros**). Após eliminar variáveis colineares (`passes` e `chutes` totais) e variáveis disciplinares de baixo poder preditivo (`faltas`, `cartao_amarelo`, `impedimentos`), definiram-se **5 variáveis preditoras**:

1. `chutes_no_alvo` — **33,9%** de importância no modelo
2. `eh_mandante` — **33,5%** de importância no modelo
3. `posse_de_bola` — **12,2%** de importância no modelo
4. `precisao_passes` — **10,8%** de importância no modelo
5. `escanteios` — **9,7%** de importância no modelo

### Comparação de Algoritmos (Validação Cruzada K-Fold = 5)

| Algoritmo | Paradigma | Acurácia Média (K-Fold) | Desvio Padrão | Acurácia Teste (80/20) |
| :--- | :--- | :---: | :---: | :---: |
| **Random Forest V2** (`max_depth=6`) | Ensemble Paralelo (*Bagging*) | **71,90%** | ± 1,46% | **72,49%** |
| **Regressão Logística** | Linear Generalizado (*Baseline*) | 71,52% | ± 1,63% | 71,63% |
| **XGBoost Classifier** | Árvores Sequenciais (*Boosting*) | 71,50% | ± 0,69% | 71,80% |

* **Consenso entre Modelos:** Regressão Logística e Random Forest concordaram em **93,46%** das predições fora da amostra (5.398 de 5.776 registros), demonstrando que os ~28% residuais correspondem à variância estocástica intrínseca ao futebol.

---

## 🔌 Endpoints da API REST (`FastAPI`)

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/times` | Retorna a lista em ordem alfabética dos 45 clubes da era dos pontos corridos. |
| `GET` | `/estatisticas/{clube}` | Retorna KPIs históricos, precisão ofensiva/passes, posições por ano e Top 5 treinadores do clube. |
| `GET` | `/prever` | Recebe `chutes_alvo`, `precisao_passes`, `posse_bola`, `escanteios` e `eh_mandante` e retorna a probabilidade de vitória (%). |

---

## 📚 Fonte dos Dados

* **2003–2024:** Repositório público *Campeonato Brasileiro de Futebol* mantido por Adão Duque no [Kaggle](https://www.kaggle.com/datasets/adaoduque/campeonato-brasileiro-de-futebol).
* **2025:** Registros estruturados das 38 rodadas da Série A 2025 integrados via arquivos JSON em `data/raw/`.

---
*Developed by Yves Esteves*
