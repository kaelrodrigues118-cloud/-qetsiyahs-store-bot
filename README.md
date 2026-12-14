# Qetsiyah's Store — versão inicial

## O que já funciona
- `/catalogo`: mostra o catálogo.
- Menu de produtos: abre nome, descrição, preço e imagem.
- Botão **Quero comprar**: encaminha ao painel/canal do Ticket King.
- `/painel`: painel privado para a equipe.
- Adicionar e excluir produtos pelo Discord.
- Produtos armazenados em `data/products.json`.

## Limitações importantes desta primeira versão
- O botão de compra **não cria automaticamente** um ticket no Ticket King. Ele leva o cliente ao painel/canal do Ticket King configurado.
- Não há integração de pagamento. A equipe precisa verificar qualquer pagamento manualmente.
- Ainda não há editor completo de textos, cores e aparência; esta é a base funcional para começar.

## Configuração da aplicação Discord
1. No Developer Portal, copie o **Application ID** (não o token) para `CLIENT_ID`.
2. Ative/instale o bot no servidor com os escopos `bot` e `applications.commands`.
3. Dê permissões para ver canais e enviar mensagens, incorporar links e usar comandos.
4. Copie o ID do servidor para `GUILD_ID`.
5. Opcional: copie o ID do cargo da equipe para `ADMIN_ROLE_ID`.
6. Copie o link da mensagem/canal do painel Ticket King para `TICKET_PANEL_URL`.

## Hospedagem
Use uma hospedagem que permita um processo Node.js contínuo. Configure as variáveis secretas no painel da hospedagem:
- `DISCORD_TOKEN`
- `CLIENT_ID`
- `GUILD_ID`
- `ADMIN_ROLE_ID` (opcional)
- `TICKET_PANEL_URL`

Com Node.js 20+:
- `npm install`
- `npm run register`
- `npm start`

Não coloque o token em mensagens, prints, repositórios públicos ou arquivos compartilhados. Se ele for exposto, redefina-o no Developer Portal.

## Segurança e responsabilidade
Não compartilhe senhas, tokens ou dados bancários. Se houver pagamentos com dinheiro real, peça a um responsável adulto para acompanhar e confira as regras atuais da plataforma onde o item é oferecido.
