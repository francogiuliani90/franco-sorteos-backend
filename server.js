const express = require("express");
const mercadopago = require("mercadopago");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

mercadopago.configure({
  access_token: "TU_ACCESS_TOKEN"
});

// 👉 Crear pago
app.post("/crear-pago", async (req, res) => {
  const { cantidad } = req.body;

  let monto = 5000;
  if (cantidad == 3) monto = 10000;
  if (cantidad == 10) monto = 25000;

  const preference = {
    items: [
      {
        title: "Sorteo Benelli 302S",
        quantity: 1,
        unit_price: monto
      }
    ],
    metadata: {
      chances: cantidad
    },
    back_urls: {
      success: "https://tusitio.vercel.app",
      failure: "https://tusitio.vercel.app"
    },
    notification_url: "https://TU-BACKEND.onrender.com/webhook"
  };

  const response = await mercadopago.preferences.create(preference);

  res.json({ link: response.body.init_point });
});

// 👉 Webhook (cuando pagan)
app.post("/webhook", async (req, res) => {
  const data = req.body;

  if (data.type === "payment") {
    const payment = await mercadopago.payment.findById(data.data.id);

    if (payment.body.status === "approved") {

      const operationId = payment.body.id;
      const chances = payment.body.metadata.chances;

      console.log("PAGO APROBADO");
      console.log("Operacion:", operationId);
      console.log("Chances:", chances);

      // 🔥 ACÁ guardás (ejemplo simple)
      for(let i=0; i<chances; i++){
        console.log("Ticket:", operationId);
      }
    }
  }

  res.sendStatus(200);
});

app.listen(3000, () => console.log("Servidor activo"));