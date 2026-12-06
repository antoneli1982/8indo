# 8 IN DO | Edição multiempresa

O Sênior Master entra com `ivan.antoneli`, em qualquer combinação de maiúsculas e minúsculas. O endereço de referência inicial é `antoneli.engenheiro@gmail.com`. O servidor cria a conta com uma senha aleatória desconhecida. A ativação exige acesso à caixa de e-mail.

## Preparar o servidor

Use Node.js 24 ou posterior, disco persistente para SQLite e uma conta de e-mail transacional com SMTP. Extraia a pasta, copie `.env.example` para `.env` e informe os parâmetros reais, inclusive remetente e credenciais de SMTP. Na primeira instalação execute `npm install`, depois `npm start`. Para teste local, abra `http://localhost:8080`. Para validar a lógica, use `npm test` (banco temporário próprio).

Em produção, configure `APP_ORIGIN` com o endereço HTTPS final, coloque um proxy HTTPS à frente do processo e encaminhe as requisições para a porta interna. O processo escuta em `127.0.0.1` por padrão. O endereço `APP_ORIGIN` também determina o destino dos links de recuperação. Mantenha `.env` e o diretório `data` privados. O servidor publica somente os arquivos de `public`. Use uma instância com disco persistente e faça backup consistente do SQLite, incluindo os dados de todos os clientes.

## Primeiro acesso e operação

1. No login, clique em **Primeiro acesso do Master ou esqueci minha senha**. Informe o e-mail de referência. Abra o link recebido em até 30 minutos e defina uma senha de pelo menos dez caracteres.
2. Entre como Master e selecione **Novo cliente**. Informe nome, código único da empresa, logo e primeiro usuário com e-mail e senha. A logo é opcional. Usuários e e-mails são únicos em toda a instalação.
3. Em **Criar login**, adicione os demais usuários da empresa. Em **Abrir painéis**, acompanhe os projetos daquela empresa. Cada cliente entra diretamente na própria área e pode operar os painéis, as disciplinas, o assistente e os relatórios.
4. Para transferir um projeto da edição offline, exporte o backup no HTML anterior, entre na empresa correta e use **Projetos 8D > Importar projeto**. Confira o código da empresa antes de importar.
5. Na recuperação, apenas o endereço registrado recebe o link. A nova senha encerra as sessões anteriores. Se o SMTP estiver desconfigurado, confira a configuração e os logs de entrega.

A edição multiempresa precisa de conexão ao servidor para autenticar e gravar. O assistente continua pesquisando sua base de casos no navegador. A fila de e-mail depende do provedor SMTP configurado. Na entrada em produção, valide o recebimento da primeira mensagem na caixa de referência.

## Armazenamento compartilhado no Firebase

O servidor grava os projetos e anexos no Realtime Database do projeto in-do-b3867. Empresas, identidades e sessões usam o SQLite privado do servidor. No ambiente hospedado, use Application Default Credentials com uma identidade de serviço autorizada no Realtime Database desse projeto. Mantenha as regras públicas de leitura e gravação bloqueadas. Credenciais e senhas ficam fora do Git e do navegador.

Abra o mesmo endereço HTTPS do servidor em cada dispositivo. Os projetos são carregados após o login; o servidor verifica o vínculo da empresa antes de acessar o Firebase. Para projetos antigos, exporte o backup e importe-o na empresa correspondente. Configure SMTP para ativação do primeiro acesso do Master.


## Memória técnica do Henry

`public/henry-memoria.js` guarda notas autorais de referências públicas, com identificador, fonte, data de revisão e versão. A versão inicial de 06/12/2026 reúne sete notas de seis páginas de ASQ, Lean Enterprise Institute e NIST. As fontes aparecem em “Referências” quando usadas na resposta. Pergunte “Quais fontes você usa?” para consultar o catálogo.

A recuperação local classifica termos e expressões normalizados e entrega até três notas pertinentes ao modelo opcional. Sem modelo, respostas específicas e a base conceitual continuam disponíveis. Essa memória é distribuída junto com o site e não depende do histórico pessoal. Não é treinamento neural, busca vetorial nem aprendizado autônomo de páginas. A disponibilidade sem rede continua dependendo de a aplicação já estar carregada; esta mudança não instala um service worker.

Para ampliar a base, revisar a fonte original, escrever uma síntese própria, registrar URL e data, incluir os termos de recuperação e acrescentar testes com perguntas reais. Não copiar artigos integralmente. Relatos de projetos não entram automaticamente na base pública. Atualizar a versão da memória e a referência do script no HTML quando houver revisão.

A normalização corrige abreviações e erros próximos do vocabulário técnico. Preserva códigos, números e negações; siglas ambíguas como OD exigem esclarecimento. O texto digitado permanece no histórico. Não há atraso artificial para simular análise.

Validação: `node --test tests/henry-conversa.test.cjs` e `CHROME_BIN=/usr/bin/chromium node --test tests/henry-browser.test.cjs` (ajustar o executável conforme o ambiente).
