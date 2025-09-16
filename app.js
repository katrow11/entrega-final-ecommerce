const express = require('express');
const path = require('path');
const { createServer } = require('http');
const { Server } = require('socket.io');
const exphbs = require('express-handlebars');

const productsRouter = require('./misrutas/products.router');   
const cartsRouter = require('./misrutas/carts.router');          
const viewsRouter = require(path.join(__dirname, 'misrutas', 'views.router.js'));

const ProductManager = require('./managers/ProductManager');

// 🔹 Conexión a Mongo
require('dotenv').config();
const { connectMongo } = require('./db/mongo');

(async () => {
  await connectMongo(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
})();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

app.set('io', io);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Handlebars
app.engine('handlebars', exphbs.engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

const pm = new ProductManager(path.join(__dirname, 'data', 'products.json'));

io.on('connection', async (socket) => {
  const products = await pm.getAll();
  socket.emit('products:update', products);

  socket.on('product:create', async (payload) => {
    await pm.add(payload);
    io.emit('products:update', await pm.getAll());
  });

  socket.on('product:delete', async (id) => {
    await pm.delete(id);
    io.emit('products:update', await pm.getAll());
  });
});

const PORT = process.env.PORT || 8080;
httpServer.listen(PORT, () => {
  console.log(`✅ Server on http://localhost:${PORT}`);
});




