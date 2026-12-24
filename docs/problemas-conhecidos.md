# Problemas conhecidos e perguntas frequentes

**Português** · [English](en/known-issues.md)

## Instalação

### A TV recusa a instalação

- **Usou o pacote oficial sem passar pelo `construir.mjs`?** Ele pede o Tizen 5.5 e a TV recusa.
  Instale o que está em `build\pacote`, gerado pelo `instalar.ps1`.
- **Já existe um Saimo TV na TV assinado com outro certificado?** A TV só aceita a atualização
  com o mesmo certificado. Desinstale o app pela TV (isso apaga as listas e os ajustes dele) e
  instale de novo. Para não passar por isso nas próximas vezes, guarde o seu `.p12` e a senha
  ([instalação, passo 4](instalacao.md#4-crie-o-certificado-e-o-perfil-de-assinatura)).
- **O Modo de Programador está ligado?** Veja o item seguinte.

### "A TV não respondeu" / `sdb connect` falha

1. A TV tem de estar **ligada** (não em espera) e na **mesma rede** que o computador.
2. O **Modo de Programador** tem de estar ligado com o **IP deste computador** em "Host PC IP".
   Se o IP do computador mudou, ponha o novo.
3. Depois de ligar o modo, a TV tem de ser **reiniciada de verdade**: tire-a da tomada por 30
   segundos.
4. Logo depois de ligar, a TV pode recusar algumas tentativas. O `instalar.ps1` já tenta 6
   vezes; se falhar, espere um minuto e rode de novo.
5. Confira se um firewall não está bloqueando o `sdb.exe` (porta 26101 da TV).

### Erro de JAXB (`javax/xml/bind`) ao criar o certificado ou empacotar

O Tizen CLI precisa do Java 8: o JAXB foi removido do Java 11. Instale um JDK 8
([instalação, passo 3](instalacao.md#3-instale-o-tizen-studio-cli-e-um-jdk-8)) e, se não
estiver em `C:\tizen-jdk8`, passe `-Jdk <pasta>` ao `instalar.ps1`.

### O instalador do Tizen Studio pede permissão de administrador

Rode-o com `$env:__COMPAT_LAYER = 'RunAsInvoker'`, como no
[passo 3](instalacao.md#3-instale-o-tizen-studio-cli-e-um-jdk-8). O `instalar.ps1` já faz isso
para as ferramentas que usa.

### "o perfil de assinatura não existe" / "o pacote saiu sem assinatura"

O perfil indicado em `-Perfil` (padrão `SaimoProfile`) não existe. Veja os perfis com
`tizen security-profiles list` e crie um no
[passo 4](instalacao.md#4-crie-o-certificado-e-o-perfil-de-assinatura). Sem perfil válido o
`tizen package` gera um pacote sem assinatura, só com um aviso; o `instalar.ps1` detecta isso e
para.

### "O Saimo TV já não publica o pacote 3.6.1"

Em 24 de dezembro de 2026 a página de lançamentos do Saimo TV só tinha a 3.12.0 para Samsung: os
pacotes antigos foram retirados. As correções deste projeto encaixam no código exato da 3.6.1, por
isso ainda não servem na 3.12.0.

- Se você já tem o `SaimoTV-Samsung.wgt` 3.6.1 (por exemplo em `build/cache`, de uma montagem
  anterior), guarde-o e use `node scripts/construir.mjs --wgt <arquivo>`. O script confere o hash.
- Se não tem, este projeto não pode fornecê-lo: não redistribui o app
  ([porquê](#por-que-o-pacote-pronto-não-está-para-download)). O caminho é
  [portar as correções](patches.md#portar-para-uma-versão-nova) para a versão atual.

### "Não há correções preparadas para o Saimo TV x.y.z"

Só a versão 3.6.1 tem correções prontas, e é a que o `construir.mjs` procura por padrão; esse erro
aparece quando se usa `--versao` ou `--wgt` com outra versão. Veja
[Portar para uma versão nova](patches.md#portar-para-uma-versão-nova).

## No app

### Os canais ou o On Demand estão vazios

O Saimo TV é um reprodutor: o conteúdo vem das listas que você configura em
**Ajustes → Listas e fontes** (ou da sua conta Saimo). Se uma seção fica vazia, confira o
endereço da lista com quem a fornece: se ele não abre, não há o que mostrar. Este projeto não
inclui nem indica listas.

No On Demand, a mensagem mostra o endereço que não abriu: confira-o letra por letra. Se o endereço
está certo e a sua versão é anterior à 1.1.0, atualize: o app não carregava o catálogo de servidores
que recusam pedidos com parâmetros ([patches.md](patches.md#on-demand-catálogo-vazio)).

### A imagem fica parada depois de sair do app e voltar

Pode acontecer se o botão Home da TV for apertado durante um canal ou um filme (visto só no código,
ainda não na TV). Troque de canal ou abra o título de novo.

### "Áudio Inteligente" e "Modo Zero Delay" não fazem nada

É assim no app oficial 3.6.1: os dois ajustes são guardados, mas nenhuma parte do player os lê.

### A Multi tela não aparece

Foi escondida de propósito: esta TV só toca um vídeo de cada vez, e a Multi tela precisa de
dois. Veja [patches.md](patches.md#multi-tela).

### A tela ficou preta

Provavelmente é o **Brilho** do app em 0 %. Aperte qualquer tecla para voltar a 100 %.

### Apareceu um aviso de versão nova

O aviso vem do Saimo TV. A versão oficial não instala nesta TV, e as correções deste projeto
dependem do código exato de cada versão. No aviso, escolha **Não avisar desta versão**: ele só
volta quando sair outra versão. Acompanhe este repositório: quando houver correções para a
versão nova, é só atualizar ([Atualizar](instalacao.md#atualizar)).

### Alguns logotipos de canais ou capas não aparecem

As imagens vêm de servidores de terceiros, indicados nas próprias listas. Quando o servidor não
responde, a imagem não aparece. Não é um problema do app nem da TV.

### O controle parou de responder num menu

Isto era um defeito do app que as correções resolvem (o foco se perdia quando a tela era
redesenhada). O defeito também existe no app oficial e foi reportado ao Saimo TV. Se ainda acontecer:

1. aperte VOLTAR e entre de novo no menu;
2. se puder, registre o que aconteceu com as [ferramentas de depuração](depuracao.md) e
   [abra uma issue](https://github.com/michaelmoreira/saimo-tv-tizen-legado/issues) dizendo o
   menu e os passos. Não cole endereços de listas nem senhas.

## Outras perguntas

### Funciona na minha TV de 2018 ou 2019?

Não foi testado. As TVs de 2018 (Tizen 4.0) e 2019 (Tizen 5.0) têm navegadores mais novos que
os da de 2017, e a camada de compatibilidade só age quando falta algo, então há boas chances.
Talvez seja preciso um certificado Samsung em vez do certificado Tizen comum. Se testar,
[conte como foi](../CONTRIBUTING.md).

### Funciona em TVs de 2015 ou 2016?

Provavelmente não. Elas usam o Tizen 2, com um motor de navegador ainda mais antigo que o
Chromium 47, e não foram testadas.

### Dá para instalar sem computador?

Este projeto só cobre o caminho oficial: apps fora da loja da Samsung entram pelo Modo de
Programador, com as ferramentas do Tizen Studio, que rodam num computador.

### Por que o pacote pronto não está para download?

O código do app de TV do Saimo TV é MIT, mas o pacote também traz bibliotecas de terceiros, com
licenças próprias, e o Saimo TV publica versões novas com frequência. Baixar o pacote da fonte
oficial e corrigi-lo no seu computador evita redistribuir o app e garante que você parte do
pacote original, conferido pelo hash.
