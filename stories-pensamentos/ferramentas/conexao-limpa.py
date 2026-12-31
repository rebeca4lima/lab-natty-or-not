"""Limpa a imagem do pensamento 6 (feita pela autora em outra IA): tira títulos, rótulos, medidas, moldura e
carimbo, deixa o traço branco e pinta de vermelho a energia do lado conectado. Grava ilustracoes/conexao-*.jpg."""
import numpy as np, cv2
import os
AQUI=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(AQUI,'originais','ia-usuaria','conexao-palavras.jpg')
D=os.environ.get('PREVIA','/tmp')
img=cv2.imread(SRC); B,G,R=[img[...,i].astype(float) for i in range(3)]
t=np.clip((R-85)/(195-85),0,1)                     # traço claro; o azul e a grade somem
h,w=t.shape; apaga=np.zeros((h,w),np.uint8)
def ret(x0,y0,x1,y1): apaga[y0:y1,x0:x1]=1
def lin(x0,y0,x1,y1,e=9): cv2.line(apaga,(x0,y0),(x1,y1),1,e)
def bola(x,y,r=9): cv2.circle(apaga,(x,y),r,1,-1)
ret(0,0,w,522); ret(0,0,95,h); ret(1640,0,w,h); ret(0,1975,w,h)            # títulos, moldura, texto e carimbo
ret(852,522,876,1420)                                                     # divisória do meio
# lado conectado
ret(425,525,705,605); lin(440,548,383,737); bola(383,737)                  # AQUELE QUE FALOU
ret(100,588,338,632); ret(100,648,152,832)                                # medidas m / mm
ret(345,950,498,1018); lin(437,858,418,952); bola(437,860)                # RESULTADO ATIVO
ret(648,612,792,676); ret(784,700,842,988)                                # medidas cm
ret(648,966,768,1030); lin(706,905,706,968,7)                             # CONEXÃO ATIVA
ret(582,1085,812,1155); lin(552,1058,592,1108); bola(552,1058)            # Fluxo de energia
ret(478,1205,762,1258); lin(448,1172,494,1242); bola(448,1172)            # Impacto e substância
# lado desconectado
ret(1003,538,1212,602); ret(893,600,988,1372); ret(893,818,1012,852)       # medidas m / mm
ret(1415,620,1640,930); ret(1352,640,1420,700); ret(1352,818,1428,878)    # NADA SAI / PALAVRAS AO VENTO / SEM PODER
ret(1185,1005,1650,1250); [bola(1152,y) for y in (1030,1137,1218)]        # Circuito aberto, Potência, Ruído
ret(1172,1268,1575,1345)                                                  # Sem conexão = sem poder
ret(1255,1395,1505,1495); lin(935,1545,1252,1410,6); bola(935,1545,10)     # FIO DESCONECTADO
ret(1265,1905,1525,1975)                                                  # DETALHE DO PLUGUE
# tomada de baixo
ret(665,1383,802,1450); ret(598,1598,668,1748)                            # medidas m / E
ret(360,1498,642,1578); lin(612,1520,694,1560,7)                          # TOMADA DA FONTE
ret(150,628,210,682); ret(318,628,342,684); ret(150,812,200,834)          # restos de medida (cabeça da esquerda)
ret(995,602,1058,632); ret(1024,602,1037,642); ret(1188,600,1206,650)   # restos de medida (cabeça da direita)
[ret(1170,y-12,1192,y+14) for y in (1030,1137,1218)]                      # pontas das linhas de chamada
lin(1088,1472,1248,1406,10); lin(636,1528,700,1564,11)                   # resto da chamada nas pernas e na tomada
t[apaga.astype(bool)]=0
# vermelho: só a energia do lado conectado (onda da fala, fio, setas de fluxo, encaixe na tomada)
verm=np.zeros((h,w),np.uint8)
cv2.rectangle(verm,(322,668),(662,902),1,-1)
cv2.fillPoly(verm,[np.array([(178,972),(255,972),(300,1075),(420,1105),(515,1045),(555,940),(612,862),(712,845),(724,905),(642,958),(604,1085),(525,1195),(400,1215),(255,1172),(185,1085)])],1)
verm=verm.astype(bool)
tv=np.where(verm,t,0); tb=np.where(verm,0,t)
cor=np.array([70,100,255.])/255        # BGR, vermelho-alaranjado
brilho=cv2.GaussianBlur(tv,(0,0),9)*1.6+cv2.GaussianBlur(tv,(0,0),3)*.9
quente=np.zeros((h,w),np.float32); cv2.circle(quente,(688,885),12,1.,-1); cv2.circle(quente,(330,790),8,1.,-1)
quente=cv2.GaussianBlur(quente,(0,0),14)*3
out=tb[...,None]*np.array([.94,.93,.92])+tv[...,None]*np.array([.75,.82,1.])*.85+(brilho+quente)[...,None]*cor
out=np.clip(out,0,1)
x0,y0,x1,y1=95,522,1640,1975
corte=(out[y0:y1,x0:x1]*255).astype(np.uint8)
cv2.imwrite(f'{D}/limpa.png',corte)
def salva(nome, im, m=60):
    im=cv2.copyMakeBorder(im,m,m,m,m,cv2.BORDER_CONSTANT,value=0)
    cv2.imwrite(os.path.join(AQUI,'ilustracoes',nome), im, [cv2.IMWRITE_JPEG_QUALITY,90])
salva('conexao-completo.jpg', corte)
salva('conexao-ligado.jpg', corte[80:700, 20:730])   # só a cena conectada (fala, tomada, fio em vermelho)
# só o lado desconectado: o homem, as palavras ao vento, o fio e o plugue soltos no chão (sem a tomada e sem o círculo de detalhe)
des=corte[:, 600:1330].copy()
des[:1225, :215]=0                          # tomada de baixo e as setas tracejadas
des[985:, 525:]=0                           # círculo de detalhe do plugue
cv2.line(des,(200,1290),(590,1075),0,9)     # tracejado que ligava o plugue ao círculo
cv2.line(des,(215,1345),(560,1362),0,9)
cv2.line(des,(0,1338),(205,1215),0,7)       # linha do chão que sobrava
salva('conexao-desligado.jpg', des)
print(out[y0:y1,x0:x1].shape)
