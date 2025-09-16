const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const productsFile = path.join(__dirname, '..', 'data', 'products.json');
const cartsFile = path.join(__dirname, '..', 'data', 'carts.json');

const router = express.Router();

// Helpers simples para leer/escribir JSON
async function readJSON(file) {
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}
async function writeJSON(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// GET cart by id (populate simulado)
router.get('/:cid', async (req, res) => {
  const { cid } = req.params;
  const carts = await readJSON(cartsFile);
  const cart = carts.find(c => String(c.id) === String(cid));
  if (!cart) return res.status(404).json({ status: 'error', message: 'Cart not found' });

  // populate: reemplazar product id por objeto completo
  const products = await readJSON(productsFile);
  const populated = cart.products.map(item => {
    const prod = products.find(p => String(p.id || p._id) === String(item.product));
    return { product: prod || null, quantity: item.quantity };
  });

  res.json({ status: 'success', payload: { ...cart, products: populated } });
});

// DELETE /api/carts/:cid/products/:pid -> eliminar producto del carrito
router.delete('/:cid/products/:pid', async (req, res) => {
  const { cid, pid } = req.params;
  const carts = await readJSON(cartsFile);
  const idx = carts.findIndex(c => String(c.id) === String(cid));
  if (idx === -1) return res.status(404).json({ status: 'error', message: 'Cart not found' });

  carts[idx].products = carts[idx].products.filter(p => String(p.product) !== String(pid));
  await writeJSON(cartsFile, carts);
  res.json({ status: 'success', message: 'Product removed', payload: carts[idx] });
});

// PUT /api/carts/:cid -> reemplaza todos los productos con el array pasado
// Body: { products: [{ product: pid, quantity: n }, ...] }
router.put('/:cid', async (req, res) => {
  const { cid } = req.params;
  const { products } = req.body;
  if (!Array.isArray(products)) return res.status(400).json({ status: 'error', message: 'Products array required' });

  const carts = await readJSON(cartsFile);
  const idx = carts.findIndex(c => String(c.id) === String(cid));
  if (idx === -1) return res.status(404).json({ status: 'error', message: 'Cart not found' });

  carts[idx].products = products.map(p => ({ product: String(p.product), quantity: Number(p.quantity || 1) }));
  await writeJSON(cartsFile, carts);
  res.json({ status: 'success', payload: carts[idx] });
});

// PUT /api/carts/:cid/products/:pid -> actualizar solo la cantidad
// Body: { quantity: n }
router.put('/:cid/products/:pid', async (req, res) => {
  const { cid, pid } = req.params;
  const { quantity } = req.body;
  const carts = await readJSON(cartsFile);
  const idx = carts.findIndex(c => String(c.id) === String(cid));
  if (idx === -1) return res.status(404).json({ status: 'error', message: 'Cart not found' });

  const item = carts[idx].products.find(p => String(p.product) === String(pid));
  if (!item) return res.status(404).json({ status: 'error', message: 'Product not in cart' });

  item.quantity = Number(quantity);
  await writeJSON(cartsFile, carts);
  res.json({ status: 'success', payload: carts[idx] });
});

// DELETE /api/carts/:cid -> eliminar todos los productos del carrito
router.delete('/:cid', async (req, res) => {
  const { cid } = req.params;
  const carts = await readJSON(cartsFile);
  const idx = carts.findIndex(c => String(c.id) === String(cid));
  if (idx === -1) return res.status(404).json({ status: 'error', message: 'Cart not found' });

  carts[idx].products = [];
  await writeJSON(cartsFile, carts);
  res.json({ status: 'success', payload: carts[idx] });
});

module.exports = router;
