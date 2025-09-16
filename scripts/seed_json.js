 
const fs = require('fs').promises;
const path = require('path');

const productsFile = path.join(__dirname, '..', 'data', 'products.json');
const cartsFile = path.join(__dirname, '..', 'data', 'carts.json');

const products = [
  { id: "p1", title: "Camisa Blanca", description: "Algodón", price: 59.9, category: "Ropa", status: true, stock: 50 },
  { id: "p2", title: "Pantalón Jeans", description: "Azul oscuro", price: 120, category: "Ropa", status: true, stock: 30 },
  { id: "p3", title: "Zapatillas", description: "Running", price: 220, category: "Calzado", status: true, stock: 15 },
  { id: "p4", title: "Gorra", description: "Negra", price: 35, category: "Accesorios", status: false, stock: 0 }
];

const carts = [
  { id: "cart1", products: [] }
];

(async () => {
  try {
    await fs.mkdir(path.join(__dirname, '..', 'data'), { recursive: true });
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2));
    await fs.writeFile(cartsFile, JSON.stringify(carts, null, 2));
    console.log('✅ seed JSON creado en data/');
  } catch (e) {
    console.error('❌ seed error', e);
    process.exit(1);
  }
})();
