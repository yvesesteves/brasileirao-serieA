# para rodar o projeto
# cd api
# python -m uvicorn main:app --reload

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import warnings

warnings.filterwarnings('ignore')

app = FastAPI(title="API Brasileirão Analytics - TCC")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CAMINHO_MODELO = os.path.join(BASE_DIR, '../data/processed/modelo_random_forest_v2.pkl')
CAMINHO_DADOS = os.path.join(BASE_DIR, '../data/processed/brasileirao_consolidado.csv')
CAMINHO_GOLS = os.path.join(BASE_DIR, '../data/processed/gols_consolidado.csv')
CAMINHO_CARTOES = os.path.join(BASE_DIR, '../data/processed/cartoes_consolidado.csv')

df_jogos = pd.read_csv(CAMINHO_DADOS)

# Dataframe limpo apenas para calcular tabela de classificação
df_partidas = df_jogos.drop_duplicates(subset=['ID']).copy()

# ==========================================================
# CARREGAMENTO DO MODELO (com fallback seguro por versão do sklearn)
# ==========================================================
FEATURES_ML = ['chutes_no_alvo', 'precisao_passes', 'posse_de_bola', 'escanteios', 'eh_mandante']

def carregar_ou_treinar_modelo():
    try:
        return joblib.load(CAMINHO_MODELO)
    except Exception:
        df_ml = df_jogos[df_jogos['ano'] >= 2015].copy()
        df_ml['venceu'] = np.where(df_ml['vencedor'] == df_ml['clube'], 1, 0)
        df_ml['eh_mandante'] = np.where(df_ml['clube'] == df_ml['mandante'], 1, 0)

        for col in ['posse_de_bola', 'precisao_passes']:
            if df_ml[col].dtype == object:
                df_ml[col] = df_ml[col].astype(str).str.replace('%', '', regex=False)
            df_ml[col] = pd.to_numeric(df_ml[col], errors='coerce')

        for col in ['chutes_no_alvo', 'escanteios']:
            df_ml[col] = pd.to_numeric(df_ml[col], errors='coerce')

        df_mod = df_ml.dropna(subset=FEATURES_ML + ['venceu']).copy()
        X_train, _, y_train, _ = train_test_split(
            df_mod[FEATURES_ML], df_mod['venceu'], test_size=0.2, random_state=42
        )
        rf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
        rf.fit(X_train, y_train)
        return rf

modelo_ia = carregar_ou_treinar_modelo()

# ==========================================================
# CARREGAMENTO E HIGIENIZAÇÃO DE GOLS E CARTÕES INDIVIDUAIS
# ==========================================================
df_gols_raw = pd.read_csv(CAMINHO_GOLS)
df_cartoes_raw = pd.read_csv(CAMINHO_CARTOES)

# Gols (2014–2025): remove bloco duplicado de 2025 (ID >= 10000) e gols contra
df_gols = df_gols_raw[
    (df_gols_raw['partida_id'] < 10000) &
    (df_gols_raw['tipo_de_gol'].fillna('') != 'Gol Contra') &
    (df_gols_raw['atleta'].notna())
].copy()

df_gols['atleta_clean'] = df_gols['atleta'].astype(str).str.strip()
df_gols['atleta_key'] = df_gols['atleta_clean'].str.lower()
mapa_nomes_gols = (
    df_gols.groupby('atleta_key')['atleta_clean']
    .agg(lambda s: s.value_counts().index[0])
    .to_dict()
)
df_gols['atleta_padrao'] = df_gols['atleta_key'].map(mapa_nomes_gols)

# Cartões individuais (2014–2024)
df_cartoes = df_cartoes_raw[df_cartoes_raw['atleta'].notna()].copy()
df_cartoes['atleta_clean'] = df_cartoes['atleta'].astype(str).str.strip()
df_cartoes['atleta_key'] = df_cartoes['atleta_clean'].str.lower()
mapa_nomes_cartoes = (
    df_cartoes.groupby('atleta_key')['atleta_clean']
    .agg(lambda s: s.value_counts().index[0])
    .to_dict()
)
df_cartoes['atleta_padrao'] = df_cartoes['atleta_key'].map(mapa_nomes_cartoes)

ALIASES_CLUBE = {
    "Botafogo-RJ": "Botafogo",
    "Bragantino": "Red Bull Bragantino",
}

def obter_lider_cartao(df_sub: pd.DataFrame, tipo_cartao: str):
    contagem = df_sub[df_sub['cartao'] == tipo_cartao]['atleta_padrao'].value_counts()
    if contagem.empty:
        return None
    max_qtd = int(contagem.iloc[0])
    lideres = contagem[contagem == max_qtd].index.tolist()
    if len(lideres) <= 2:
        texto_atleta = " / ".join(lideres)
    else:
        restantes = len(lideres) - 2
        sufixo = "outro" if restantes == 1 else "outros"
        texto_atleta = f"{lideres[0]}, {lideres[1]} (+{restantes} {sufixo})"
    return {
        "atleta": texto_atleta,
        "quantidade": max_qtd
    }

@app.get("/times")
def listar_times():
    clubes = sorted(list(set(df_partidas['mandante'].unique()) | set(df_partidas['visitante'].unique())))
    return {"times": clubes}

# ==========================================================
# ROTA 2: DASHBOARD DE TIMES, TÉCNICOS E JOGADORES
# ==========================================================
@app.get("/estatisticas/{clube}")
def obter_estatisticas_time(clube: str):
    df_clube = df_jogos[df_jogos['clube'] == clube].copy()

    total_jogos = len(df_clube)
    if total_jogos == 0:
        return {"erro": "Time não encontrado"}

    gols_pro = int(np.where(df_clube['mandante'] == clube, df_clube['mandante_Placar'], df_clube['visitante_Placar']).sum())
    gols_contra = int(np.where(df_clube['mandante'] == clube, df_clube['visitante_Placar'], df_clube['mandante_Placar']).sum())

    vitorias = int(len(df_clube[df_clube['vencedor'] == clube]))
    empates = int(len(df_clube[df_clube['vencedor'] == '-']))
    derrotas = total_jogos - vitorias - empates

    # Formação
    formacoes = np.where(df_clube['mandante'] == clube, df_clube['formacao_mandante'], df_clube['formacao_visitante'])
    formacoes = pd.Series(formacoes)
    formacoes = formacoes[formacoes != 'Não Registrado'].dropna()
    formacao_top = formacoes.mode()[0] if not formacoes.empty else "N/D"

    # Tratamento Inteligente de Estatísticas
    cols_stats = ['chutes', 'chutes_no_alvo', 'precisao_passes', 'posse_de_bola', 'escanteios', 'faltas', 'impedimentos', 'cartao_amarelo', 'cartao_vermelho']
    for col in cols_stats:
        if col in df_clube.columns:
            df_clube[col] = pd.to_numeric(df_clube[col], errors='coerce')

    chutes_tot = df_clube['chutes'].sum() if 'chutes' in df_clube.columns else 0
    alvo_tot = df_clube['chutes_no_alvo'].sum() if 'chutes_no_alvo' in df_clube.columns else 0

    precisao_fin = round(float(alvo_tot / chutes_tot * 100), 1) if chutes_tot > 0 else "N/D"
    precisao_pass = round(float(df_clube['precisao_passes'].mean()), 1) if pd.notna(df_clube['precisao_passes'].mean()) else "N/D"
    posse_media = round(float(df_clube['posse_de_bola'].mean()), 1) if pd.notna(df_clube['posse_de_bola'].mean()) else "N/D"

    escanteios = int(df_clube['escanteios'].sum()) if df_clube['escanteios'].sum() > 0 else "N/D"
    faltas = int(df_clube['faltas'].sum()) if df_clube['faltas'].sum() > 0 else "N/D"
    impedimentos = int(df_clube['impedimentos'].sum()) if df_clube['impedimentos'].sum() > 0 else "N/D"

    amarelos = int(df_clube['cartao_amarelo'].sum())
    vermelhos = int(df_clube['cartao_vermelho'].sum())

    # Técnicos (vetorizado e compatível com pandas 3.x; mínimo 5 jogos)
    tecnicos_list = np.where(df_clube['mandante'] == clube, df_clube['tecnico_mandante'], df_clube['tecnico_visitante'])
    df_tec = pd.DataFrame({'tecnico': tecnicos_list, 'vencedor': df_clube['vencedor']})
    df_tec = df_tec[(df_tec['tecnico'] != 'Não Registrado') & (df_tec['tecnico'].notna())].copy()

    lista_tecnicos = []
    if not df_tec.empty:
        df_tec['vitoria'] = (df_tec['vencedor'] == clube).astype(int)
        df_tec['empate'] = (df_tec['vencedor'] == '-').astype(int)
        tecnicos = df_tec.groupby('tecnico', as_index=False).agg(
            jogos=('vencedor', 'count'),
            vitorias=('vitoria', 'sum'),
            empates=('empate', 'sum'),
        )
        tecnicos['aproveitamento'] = (
            (tecnicos['vitorias'] * 3 + tecnicos['empates']) / (tecnicos['jogos'] * 3) * 100
        ).round(1)
        lista_tecnicos = (
            tecnicos[tecnicos['jogos'] >= 5][['tecnico', 'jogos', 'aproveitamento']]
            .sort_values('aproveitamento', ascending=False)
            .head(5)
            .to_dict(orient='records')
        )

    # Destaques individuais de jogadores (Artilharia 2014–2025 e Cartões 2014–2024)
    clube_ind = ALIASES_CLUBE.get(clube, clube)
    gols_clube = df_gols[df_gols['clube'] == clube_ind]
    top_artilheiros = [
        {"atleta": atleta, "gols": int(qtd)}
        for atleta, qtd in gols_clube['atleta_padrao'].value_counts().head(5).items()
    ]

    cartoes_clube = df_cartoes[df_cartoes['clube'] == clube_ind]
    dados_jogadores = {
        "top_artilheiros": top_artilheiros,
        "mais_amarelos": obter_lider_cartao(cartoes_clube, "Amarelo"),
        "mais_vermelhos": obter_lider_cartao(cartoes_clube, "Vermelho"),
    }

    # Posições por ano
    df_pm = df_partidas[['ano', 'mandante', 'vencedor']].rename(columns={'mandante': 'time'})
    df_pm['pontos'] = np.where(df_pm['vencedor'] == df_pm['time'], 3, np.where(df_pm['vencedor'] == '-', 1, 0))
    df_pv = df_partidas[['ano', 'visitante', 'vencedor']].rename(columns={'visitante': 'time'})
    df_pv['pontos'] = np.where(df_pv['vencedor'] == df_pv['time'], 3, np.where(df_pv['vencedor'] == '-', 1, 0))

    df_pts = pd.concat([df_pm, df_pv]).groupby(['ano', 'time'])['pontos'].sum().reset_index()
    df_pts['posicao'] = df_pts.groupby('ano')['pontos'].rank(method='min', ascending=False).astype(int)
    posicoes_time = df_pts[df_pts['time'] == clube].sort_values('ano')

    return {
        "geral": {
            "partidas": total_jogos, "gols_pro": gols_pro, "gols_contra": gols_contra,
            "vitorias": vitorias, "empates": empates, "derrotas": derrotas, "formacao": formacao_top, "posse_media": posse_media
        },
        "detalhes": {
            "precisao_finalizacao": precisao_fin, "precisao_passes": precisao_pass, "escanteios": escanteios,
            "faltas": faltas, "impedimentos": impedimentos, "amarelos": amarelos, "vermelhos": vermelhos
        },
        "tecnicos": lista_tecnicos,
        "jogadores": dados_jogadores,
        "historico_posicoes": {"anos": posicoes_time['ano'].tolist(), "posicoes": posicoes_time['posicao'].tolist()}
    }

@app.get("/prever")
def prever_resultado(chutes_alvo: int, precisao_passes: float, posse_bola: float, escanteios: int, eh_mandante: int):
    cenario = pd.DataFrame(
        [[chutes_alvo, precisao_passes, posse_bola, escanteios, eh_mandante]],
        columns=FEATURES_ML
    )
    prob_vitoria = modelo_ia.predict_proba(cenario)[0][1] * 100
    return {"probabilidade_vitoria_percentual": round(float(prob_vitoria), 2)}
