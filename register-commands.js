require("dotenv").config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

const commands = [
  new SlashCommandBuilder().setName("catalogo").setDescription("Abre o catálogo da Qetsiyah's Store."),
  new SlashCommandBuilder().setName("painel").setDescription("Abre o painel administrativo.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(command => command.toJSON());

async function main() {
  const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
  if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
    throw new Error("Configure DISCORD_TOKEN, CLIENT_ID e GUILD_ID nas variáveis de ambiente.");
  }
  const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
  console.log("Comandos /catalogo e /painel registrados.");
}
main().catch(error => { console.error(error); process.exit(1); });
