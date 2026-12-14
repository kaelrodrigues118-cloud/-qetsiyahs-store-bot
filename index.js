require("dotenv").config();
const fs = require("node:fs");
const path = require("node:path");
const {
  Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder,
  ButtonStyle, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder,
  TextInputStyle, Events
} = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const FILE = path.join(__dirname, "..", "data", "products.json");
const COLOR = 0x8B6FA8;
const BRAND = "QETSIYAH’S STORE";

function productsRead() {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); }
  catch { return []; }
}
function productsSave(items) {
  fs.writeFileSync(FILE, JSON.stringify(items, null, 2));
}
function allowed(interaction) {
  const role = process.env.ADMIN_ROLE_ID;
  return interaction.memberPermissions?.has("ManageGuild") ||
    (!!role && interaction.member?.roles?.cache?.has(role));
}
function makeCatalogEmbed() {
  return new EmbedBuilder().setColor(COLOR).setTitle(`𖤐 ${BRAND} 𖤐`)
    .setDescription("Escolha um produto no menu para ver os detalhes. ♡")
    .setFooter({ text: "Atendimento oficial • Qetsiyah’s Store" });
}
function makeProductEmbed(p) {
  const e = new EmbedBuilder().setColor(COLOR).setTitle(p.name)
    .setDescription(p.description || "Sem descrição.")
    .addFields({ name: "Preço", value: p.price || "Consulte no atendimento.", inline: true })
    .setFooter({ text: BRAND });
  if (p.image && /^https?:\/\//i.test(p.image)) e.setImage(p.image);
  return e;
}
function catalogComponents(items) {
  if (!items.length) return [];
  return [new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId("catalog_select")
      .setPlaceholder("Selecione um produto…")
      .addOptions(items.slice(0, 25).map(p => ({
        label: p.name.slice(0, 100), value: p.id,
        description: (p.price || "Ver detalhes").slice(0, 100)
      })))
  )];
}
function adminEmbed(count) {
  return new EmbedBuilder().setColor(COLOR).setTitle(`𖤐 Painel • ${BRAND} 𖤐`)
    .setDescription(`Produtos cadastrados: **${count}**\\nUse os botões para administrar o catálogo.`);
}
function adminComponents() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("admin_add").setLabel("Adicionar produto").setEmoji("➕").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("admin_refresh").setLabel("Atualizar").setEmoji("🔄").setStyle(ButtonStyle.Secondary)
    ),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("admin_delete").setLabel("Excluir produto").setEmoji("🗑️").setStyle(ButtonStyle.Danger)
    )
  ];
}

client.once(Events.ClientReady, c => console.log(`Conectado como ${c.user.tag}`));

client.on(Events.InteractionCreate, async i => {
  try {
    if (i.isChatInputCommand()) {
      if (i.commandName === "catalogo") {
        const items = productsRead();
        const embed = makeCatalogEmbed();
        if (!items.length) embed.setDescription("Nosso catálogo ainda está vazio. Em breve teremos novidades! ♡");
        return i.reply({ embeds: [embed], components: catalogComponents(items) });
      }
      if (i.commandName === "painel") {
        if (!allowed(i)) return i.reply({ content: "Você não tem permissão para acessar este painel.", ephemeral: true });
        return i.reply({ embeds: [adminEmbed(productsRead().length)], components: adminComponents(), ephemeral: true });
      }
    }

    if (i.isStringSelectMenu() && i.customId === "catalog_select") {
      const p = productsRead().find(x => x.id === i.values[0]);
      if (!p) return i.reply({ content: "Este produto não está mais disponível.", ephemeral: true });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`buy_${p.id}`).setLabel("Quero comprar").setEmoji("🛍️").setStyle(ButtonStyle.Success)
      );
      return i.reply({ embeds: [makeProductEmbed(p)], components: [row], ephemeral: true });
    }

    if (i.isButton() && i.customId.startsWith("buy_")) {
      const url = process.env.TICKET_PANEL_URL;
      if (!url || !/^https:\/\/discord\.com\/channels\//.test(url)) {
        return i.reply({ content: "O atendimento ainda não foi configurado. Avise a equipe da loja.", ephemeral: true });
      }
      return i.reply({
        content: `Para continuar, abra um ticket no painel oficial do Ticket King: ${url}\\nA equipe dará as orientações por lá.`,
        ephemeral: true
      });
    }

    if (i.isButton() && i.customId.startsWith("admin_")) {
      if (!allowed(i)) return i.reply({ content: "Acesso não autorizado.", ephemeral: true });

      if (i.customId === "admin_add") {
        const modal = new ModalBuilder().setCustomId("product_add").setTitle("Adicionar produto");
        const fields = [
          new TextInputBuilder().setCustomId("name").setLabel("Nome do produto").setStyle(TextInputStyle.Short).setMaxLength(80).setRequired(true),
          new TextInputBuilder().setCustomId("price").setLabel("Preço (ex.: R$ 10,00)").setStyle(TextInputStyle.Short).setMaxLength(40).setRequired(true),
          new TextInputBuilder().setCustomId("description").setLabel("Descrição").setStyle(TextInputStyle.Paragraph).setMaxLength(900).setRequired(true),
          new TextInputBuilder().setCustomId("image").setLabel("Link da imagem (opcional)").setStyle(TextInputStyle.Short).setMaxLength(400).setRequired(false)
        ];
        modal.addComponents(...fields.map(f => new ActionRowBuilder().addComponents(f)));
        return i.showModal(modal);
      }
      if (i.customId === "admin_refresh") {
        return i.update({ embeds: [adminEmbed(productsRead().length)], components: adminComponents() });
      }
      if (i.customId === "admin_delete") {
        const items = productsRead();
        if (!items.length) return i.reply({ content: "Não há produtos para excluir.", ephemeral: true });
        const menu = new StringSelectMenuBuilder().setCustomId("admin_delete_select")
          .setPlaceholder("Escolha o produto")
          .addOptions(items.slice(0, 25).map(p => ({ label: p.name.slice(0, 100), value: p.id })));
        return i.reply({ content: "Selecione o produto que deseja excluir:", components: [new ActionRowBuilder().addComponents(menu)], ephemeral: true });
      }
    }

    if (i.isModalSubmit() && i.customId === "product_add") {
      if (!allowed(i)) return i.reply({ content: "Acesso não autorizado.", ephemeral: true });
      const p = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        name: i.fields.getTextInputValue("name").trim(),
        price: i.fields.getTextInputValue("price").trim(),
        description: i.fields.getTextInputValue("description").trim(),
        image: i.fields.getTextInputValue("image").trim()
      };
      if (p.image && !/^https?:\/\//i.test(p.image)) {
        return i.reply({ content: "O link da imagem precisa começar com http:// ou https://.", ephemeral: true });
      }
      const items = productsRead();
      items.push(p);
      productsSave(items);
      return i.reply({ content: `Produto **${p.name}** cadastrado! Use /catalogo para conferir.`, ephemeral: true });
    }

    if (i.isStringSelectMenu() && i.customId === "admin_delete_select") {
      if (!allowed(i)) return i.reply({ content: "Acesso não autorizado.", ephemeral: true });
      const items = productsRead();
      const selected = items.find(p => p.id === i.values[0]);
      productsSave(items.filter(p => p.id !== i.values[0]));
      return i.update({ content: selected ? `Produto **${selected.name}** excluído.` : "Produto não encontrado.", components: [] });
    }
  } catch (err) {
    console.error(err);
    const msg = "Ocorreu um erro. Tente novamente ou avise a equipe.";
    if (i.deferred || i.replied) await i.followUp({ content: msg, ephemeral: true }).catch(() => {});
    else await i.reply({ content: msg, ephemeral: true }).catch(() => {});
  }
});

if (!process.env.DISCORD_TOKEN) {
  console.error("Configure DISCORD_TOKEN nas variáveis secretas da hospedagem.");
  process.exit(1);
}
client.login(process.env.DISCORD_TOKEN);
