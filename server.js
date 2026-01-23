
const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const app = express();
const PORT = 3000;

// مسارات الملفات
const DB_PATH = path.join(__dirname, 'products.json');
const UPLOADS_PATH = path.join(__dirname, 'uploads/images');

// التأكد من وجود المجلدات
if (!fs.existsSync(UPLOADS_PATH)) fs.mkdirSync(UPLOADS_PATH, { recursive: true });
if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));

// إعداد Multer لتخزين الصور في المجلد
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_PATH),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.use(express.json());
app.use(express.static(__dirname)); // خدمة ملفات الـ HTML والـ JS
app.use('/uploads', express.static('uploads')); // خدمة الصور المرفوعة

// API: جلب المنتجات
app.get('/api/products', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    res.json(data);
});

// API: إضافة منتج
app.post('/api/products', upload.single('image'), (req, res) => {
    const products = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const newProduct = {
        id: Date.now(),
        name: req.body.name,
        category: req.body.category,
        sellingPrice: parseFloat(req.body.sellingPrice),
        stock: parseInt(req.body.stock),
        imageUrl: `/uploads/images/${req.file.filename}`
    };
    products.push(newProduct);
    fs.writeFileSync(DB_PATH, JSON.stringify(products, null, 2));
    res.status(201).json(newProduct);
});

// API: حذف منتج
app.delete('/api/products/:id', (req, res) => {
    let products = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const id = parseInt(req.params.id);
    const product = products.find(p => p.id === id);
    
    if (product) {
        // حذف الصورة من الملفات أيضاً
        const imgPath = path.join(__dirname, product.imageUrl);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
        
        products = products.filter(p => p.id !== id);
        fs.writeFileSync(DB_PATH, JSON.stringify(products, null, 2));
        res.sendStatus(200);
    } else {
        res.sendStatus(404);
    }
});

app.listen(PORT, () => console.log(`السيرفر يعمل على http://localhost:${PORT}`));
