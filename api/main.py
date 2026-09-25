# para rodar o projeto
# cd api
# python -m uvicorn main:app --reload

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import joblib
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

modelo_ia = joblib.load(CAMINHO_MODELO)
df_jogos = pd.read_csv(CAMINHO_DADOS)

# Dataframe limpo apenas para calcular tabela de classificação
df_partidas = df_jogos.drop_duplicates(subset=['ID']).copy()

@app.get("/times")
def listar_times():
    clubes = sorted(list(set(df_partidas['mandante'].unique()) | set(df_partidas['visitante'].unique())))
    return {"times": clubes}

# ==========================================================
# ROTA 2: DASHBOARD DE TIMES (Com Tratamento de Nulos N/D)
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
    
    # Tratamento Inteligente de Estatísticas (Se não tem dado histórico, envia "N/D")
    cols_stats = ['chutes', 'chutes_no_alvo', 'precisao_passes', 'posse_de_bola', 'escanteios', 'faltas', 'impedimentos', 'cartao_amarelo', 'cartao_vermelho']
    for col in cols_stats:
        if col in df_clube.columns:
            df_clube[col] = pd.to_numeric(df_clube[col], errors='coerce')
        
    chutes_tot = df_clube['chutes'].sum() if 'chutes' in df_clube.columns else 0
    alvo_tot = df_clube['chutes_no_alvo'].sum() if 'chutes_no_alvo' in df_clube.columns else 0
    
    precisao_fin = round((alvo_tot / chutes_tot * 100), 1) if chutes_tot > 0 else "N/D"
    precisao_pass = round(df_clube['precisao_passes'].mean(), 1) if pd.notna(df_clube['precisao_passes'].mean()) else "N/D"
    posse_media = round(df_clube['posse_de_bola'].mean(), 1) if pd.notna(df_clube['posse_de_bola'].mean()) else "N/D"
    
    # Se a soma de escanteios de toda a história do clube for 0, é porque não havia medição
    escanteios = int(df_clube['escanteios'].sum()) if df_clube['escanteios'].sum() > 0 else "N/D"
    faltas = int(df_clube['faltas'].sum()) if df_clube['faltas'].sum() > 0 else "N/D"
    impedimentos = int(df_clube['impedimentos'].sum()) if df_clube['impedimentos'].sum() > 0 else "N/D"
    
    # Cartões sempre existiram, então podemos mandar os números reais
    amarelos = int(df_clube['cartao_amarelo'].sum())
    vermelhos = int(df_clube['cartao_vermelho'].sum())
    
    # Técnicos (Exige mínimo de 5 jogos para não quebrar times com poucas passagens na Série A)
    tecnicos_list = np.where(df_clube['mandante'] == clube, df_clube['tecnico_mandante'], df_clube['tecnico_visitante'])
    df_tec = pd.DataFrame({'tecnico': tecnicos_list, 'vencedor': df_clube['vencedor']})
    df_tec = df_tec[(df_tec['tecnico'] != 'Não Registrado') & (df_tec['tecnico'].notna())]
    
    lista_tecnicos = []
    if not df_tec.empty:
        def calc_aprov(x):
            v = len(x[x['vencedor'] == clube])
            e = len(x[x['vencedor'] == '-'])
            j = len(x)
            return pd.Series({'jogos': j, 'aproveitamento': round(((v*3 + e)/(j*3))*100, 1)})
            
        tecnicos = df_tec.groupby('tecnico').apply(calc_aprov).reset_index()
        if 'jogos' in tecnicos.columns:
            lista_tecnicos = tecnicos[tecnicos['jogos'] >= 5].sort_values('aproveitamento', ascending=False).head(5).to_dict(orient='records')
    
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
        "historico_posicoes": {"anos": posicoes_time['ano'].tolist(), "posicoes": posicoes_time['posicao'].tolist()}
    }

@app.get("/prever")
def prever_resultado(chutes_alvo: int, precisao_passes: float, posse_bola: float, escanteios: int, eh_mandante: int):
    cenario = pd.DataFrame([[chutes_alvo, precisao_passes, posse_bola, escanteios, eh_mandante]], 
                           columns=['chutes_no_alvo', 'precisao_passes', 'posse_de_bola', 'escanteios', 'eh_mandante'])
    prob_vitoria = modelo_ia.predict_proba(cenario)[0][1] * 100
    return {"probabilidade_vitoria_percentual": round(prob_vitoria, 2)}