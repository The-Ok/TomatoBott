require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder,
    AttachmentBuilder
} = require("discord.js");

const { createCanvas, loadImage } = require("canvas");

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

// Register commands
const commands = [
    new SlashCommandBuilder()
        .setName("tomato")
        .setDescription("Throw tomatoes at someone's profile picture!")
        .addUserOption(option =>
            option.setName("user")
                .setDescription("The unfortunate victim")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option.setName("amount")
                .setDescription("Number of tomatoes")
                .setMinValue(1)
                .setMaxValue(15)
                .setRequired(false)
        ),

    new SlashCommandBuilder()
        .setName("tomatohelp")
        .setDescription("Learn how to use TomatoBot!")
].map(command => command.toJSON());

const rest = new REST({ version: "10" })
    .setToken(process.env.DISCORD_TOKEN);

async function registerCommands() {
    await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands }
    );

    console.log("TomatoBot commands registered!");
}

// Generate tomato image
async function throwTomatoes(user, amount) {
    const avatarURL = user.displayAvatarURL({
        extension: "png",
        size: 512
    });

    const avatar = await loadImage(avatarURL);

    const canvas = createCanvas(512, 512);
    const ctx = canvas.getContext("2d");

    // Draw avatar
    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 256, 256, 0, Math.PI * 2);
    ctx.clip();

    ctx.drawImage(avatar, 0, 0, 512, 512);
    ctx.restore();

    // Draw tomatoes
    const tomato = await loadImage("./assets/tomato.png");

    for (let i = 0; i < amount; i++) {
        const size = 65 + Math.random() * 45;

        const x = Math.random() * (512 - size);
        const y = Math.random() * (512 - size);

        ctx.save();

        ctx.translate(x + size / 2, y + size / 2);
        ctx.rotate(Math.random() * Math.PI * 2);

        ctx.drawImage(
            tomato,
            -size / 2,
            -size / 2,
            size,
            size
        );

        ctx.restore();
    }

    return canvas.toBuffer("image/png");
}

// Bot ready
client.once("ready", () => {
    console.log(` ${client.user.tag} is ready!`);
});

// Handle commands
client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "tomatohelp") {
        return interaction.reply({
            content:
                "**TomatoBot Help**\n\n" +
                "`/tomato user amount` - Throw tomatoes at someone!\n" +
                "`/tomatohelp` - Show this message.",
            ephemeral: true
        });
    }

    if (interaction.commandName === "tomato") {
        await interaction.deferReply();

        try {
            const user = interaction.options.getUser("user");
            const amount = interaction.options.getInteger("amount") || 5;

            const image = await throwTomatoes(user, amount);

            const attachment = new AttachmentBuilder(image, {
                name: "tomato-attack.png"
            });

            await interaction.editReply({
                content:
                    ` **${user.username}** has been tomatoed!\n` +
                    `Tomatoes thrown: ${amount}`,
                files: [attachment]
            });

        } catch (error) {
            console.error(error);

            await interaction.editReply(
                " Something went wrong"
            );
        }
    }
});

// Start
async function startBot() {
    console.log("Starting TomatoBot...");

    console.log("Token exists:",
        !!process.env.DISCORD_TOKEN);

    console.log("Client ID exists:",
        !!process.env.CLIENT_ID);

    try {
        await client.login(process.env.DISCORD_TOKEN);

        console.log("Successfully connected to Discord!");

        await registerCommands();

        console.log("Slash commands registered!");

    } catch (error) {
        console.error("TomatoBot startup failed:", error);
    }
}

startBot();
