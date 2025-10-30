// importando as bibliotecas
const express = require("express");
const mqtt = require ("mqtt");
const http = require("http");
const { Server } = require("socket.io");
const { Client } = require("undici-types");

// configurando servidor express
const app = express();
const server = http.createServer(app);

// configurando WebSocket
const io = new Server(server);

// configurando parametros
const port = 3005
const URL_BROKER = "mqtt://broker.hievemq.com";
const TOPIC_STATUS = "thailany/status/semaforo";
const TOPIC_CONTROLE = "thailany/controle/semafaro";
const PORT_BROKER = 1883;

// configurando variaveis globais
mqttEstadoAnterior = "";

// arquivos de frontend na pasta public
app.use(express.static("Semafaro-web"));

// rodar servidor express
server.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});

// criar a conexão MQTT
const client = mqtt.connect(URL_BROKER, PORT_BROKER);

// status servidor MQTT
client.on("connect", () =>{
    console.log("Conectado ao MQTT");
    client.subscribe(TOPIC_STATUS);
    mqttEstado("Conectado");
    io.emit("mqtt_status", mqttEstadoAnterior);
});

client.on("offline", () => {
    console.warn("Cliente MQTT Desconectado");
    mqttEstado("Desconectado");
});

client.on("error", (err) => {
    console.error("Erro MQTT:", err.message);
    mqttEstado("Reconectando");
});

//Receber mensagem do MQTT
client.on("message", (topic, message) =>{
    console.log(`[${topic}] - ${message}`);
    io.emit("semafaro_status", message.toString());
});

// receber as conexões do frontend via WebSocket
io.on("connection", (socket) => {
    console.log("Novo cliente conectado");
    io.emit("mqtt_status", mqttEstadoAnterior);
    

    socket.on("controleManual", (botao) => {
        Client.publish(TOPIC_CONTROLE, botao);
        console.log("Botão Acionado:", botao);
    });
});

// funções locais
function mqttEstado(estado) {
    mqttEstadoAnterior = estado;
    io.emit("mqtt_status", estado)
}