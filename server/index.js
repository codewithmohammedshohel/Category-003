const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Stripe = require('stripe');
const nodemailer = require('nodemailer');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const getStripe = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
};

const getMailer = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
};

const sendBookingEmail = async ({ to, subject, text }) => {
  const mailer = getMailer();
  if (!mailer || !to) return;
  try {
    await mailer.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
  } catch (err) {
    console.error('Email send failed:', err.message);
  }
};
const clientURL = process.env.CLIENT_URL || 'http://localhost:3000';
const allowedOrigins = [clientURL, 'http://localhost:3000', 'http://localhost:3001'];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) return cb(null, true);
      return cb(null, true); // allow for assignment/demo deployment
    },
    credentials: true,
  })
);
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

const uri = process.env.MONGODB_URI;
let client;
if (uri) {
  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: false,
      deprecationErrors: true,
    },
  });
}

let db;
let dbReady;
const usersCol = () => db.collection('users');
const equipmentCol = () => db.collection('equipment');
const bookingsCol = () => db.collection('bookings');
const favoritesCol = () => db.collection('favorites');
const paymentsCol = () => db.collection('payments');

async function connectDB() {
  if (db) return db;
  if (!uri || !client) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (!dbReady) {
    dbReady = client.connect().then(() => {
      db = client.db(process.env.DB_NAME || 'equipmentRental');
      console.log('MongoDB connected');
      return db;
    });
  }
  return dbReady;
}

// Ensure DB is connected before handling requests
app.use(async (req, res, next) => {
  if (req.path === '/') return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB connection error', err);
    res.status(500).send({ message: 'Database connection failed. Please configure MONGODB_URI.' });
  }
});

// ---------- Auth middlewares ----------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }
};

const verifyAdmin = async (req, res, next) => {
  const email = req.user?.email;
  const user = await usersCol().findOne({ email });
  if (!user || user.role !== 'admin') {
    return res.status(403).send({ message: 'Forbidden access' });
  }
  req.dbUser = user;
  next();
};

const verifyOwner = async (req, res, next) => {
  const email = req.user?.email;
  const user = await usersCol().findOne({ email });
  if (!user || user.role !== 'owner') {
    return res.status(403).send({ message: 'Forbidden access' });
  }
  req.dbUser = user;
  next();
};

const verifyRenter = async (req, res, next) => {
  const email = req.user?.email;
  const user = await usersCol().findOne({ email });
  if (!user || user.role !== 'customer') {
    return res.status(403).send({ message: 'Forbidden access' });
  }
  req.dbUser = user;
  next();
};

// allow owner or admin
const verifyOwnerOrAdmin = async (req, res, next) => {
  const email = req.user?.email;
  const user = await usersCol().findOne({ email });
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    return res.status(403).send({ message: 'Forbidden access' });
  }
  req.dbUser = user;
  next();
};

const signToken = (user) =>
  jwt.sign(
    { email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

async function run() {
  try {
    // await client.connect(); // optional for serverless; connect on demand
    if (client) {
      db = client.db(process.env.DB_NAME || 'equipmentRental');
      console.log('MongoDB client configured');
    } else {
      console.log('MONGODB_URI not configured - API routes will fail until it is set');
    }

    // ---------- Root ----------
    app.get('/', (req, res) => {
      res.send({ status: 'ok', message: 'Equipment Rental Platform API is running' });
    });

    app.get('/health', (req, res) => {
      res.send({ status: 'ok', uptime: process.uptime() });
    });

    // ---------- Auth ----------
    app.post('/api/auth/register', async (req, res) => {
      try {
        const { name, email, photo, password } = req.body;
        if (!name || !email || !password) {
          return res.status(400).send({ message: 'Name, email and password are required' });
        }
        const passOk = /[A-Z]/.test(password) && /[a-z]/.test(password) && password.length >= 6;
        if (!passOk) {
          return res.status(400).send({
            message: 'Password must have an uppercase letter, a lowercase letter, and be at least 6 characters long',
          });
        }
        const existing = await usersCol().findOne({ email: email.toLowerCase() });
        if (existing) {
          return res.status(409).send({ message: 'User already exists' });
        }
        const hashed = await bcrypt.hash(password, 10);
        const userDoc = {
          name,
          email: email.toLowerCase(),
          photo: photo || '',
          password: hashed,
          role: 'customer',
          phone: '',
          address: '',
          createdAt: new Date(),
        };
        const result = await usersCol().insertOne(userDoc);
        const user = { ...userDoc, _id: result.insertedId };
        const token = signToken(user);
        res.status(201).send({
          token,
          user: { name: user.name, email: user.email, photo: user.photo, role: user.role, phone: '', address: '' },
        });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Registration failed' });
      }
    });

    app.post('/api/auth/login', async (req, res) => {
      try {
        const { email, password } = req.body;
        if (!email || !password) {
          return res.status(400).send({ message: 'Email and password are required' });
        }
        const user = await usersCol().findOne({ email: email.toLowerCase() });
        if (!user) return res.status(401).send({ message: 'Invalid email or password' });
        if (!user.password) {
          return res.status(401).send({ message: 'This account uses Google sign-in' });
        }
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).send({ message: 'Invalid email or password' });
        const token = signToken(user);
        res.send({
          token,
          user: {
            name: user.name,
            email: user.email,
            photo: user.photo || '',
            role: user.role,
            phone: user.phone || '',
            address: user.address || '',
          },
        });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Login failed' });
      }
    });

    // Google login/register (client verifies with Google, sends profile here)
    app.post('/api/auth/google', async (req, res) => {
      try {
        const { name, email, photo } = req.body;
        if (!email) return res.status(400).send({ message: 'Email is required' });
        const lower = email.toLowerCase();
        let user = await usersCol().findOne({ email: lower });
        if (!user) {
          const userDoc = {
            name: name || 'User',
            email: lower,
            photo: photo || '',
            password: '',
            role: 'customer', // default role for Google users
            phone: '',
            address: '',
            createdAt: new Date(),
            provider: 'google',
          };
          const result = await usersCol().insertOne(userDoc);
          user = { ...userDoc, _id: result.insertedId };
        }
        const token = signToken(user);
        res.send({
          token,
          user: {
            name: user.name,
            email: user.email,
            photo: user.photo || '',
            role: user.role,
            phone: user.phone || '',
            address: user.address || '',
          },
        });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Google login failed' });
      }
    });

    app.get('/api/auth/me', verifyToken, async (req, res) => {
      const user = await usersCol().findOne({ email: req.user.email });
      if (!user) return res.status(404).send({ message: 'User not found' });
      res.send({
        name: user.name,
        email: user.email,
        photo: user.photo || '',
        role: user.role,
        phone: user.phone || '',
        address: user.address || '',
      });
    });

    // ---------- Users ----------
    app.get('/api/users', verifyToken, verifyAdmin, async (req, res) => {
      const users = await usersCol()
        .find({}, { projection: { password: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
      res.send(users);
    });

    app.patch('/api/users/role/:id', verifyToken, verifyAdmin, async (req, res) => {
      const { id } = req.params;
      const { role } = req.body;
      if (!['customer', 'owner', 'admin'].includes(role)) {
        return res.status(400).send({ message: 'Invalid role' });
      }
      const result = await usersCol().updateOne(
        { _id: new ObjectId(id) },
        { $set: { role } }
      );
      res.send(result);
    });

    app.patch('/api/users/profile', verifyToken, async (req, res) => {
      const { name, photo, phone, address } = req.body;
      const update = {};
      if (name !== undefined) update.name = name;
      if (photo !== undefined) update.photo = photo;
      if (phone !== undefined) update.phone = phone;
      if (address !== undefined) update.address = address;
      const result = await usersCol().updateOne({ email: req.user.email }, { $set: update });
      const user = await usersCol().findOne({ email: req.user.email }, { projection: { password: 0 } });
      res.send({ result, user });
    });

    // ---------- Equipment ----------
    // Public: list approved equipment with search/filter/sort
    app.get('/api/equipment', async (req, res) => {
      try {
        const { search, category, rentalType, minPrice, maxPrice, availability, sort, limit, page, status } = req.query;
        const query = {};
        // public listing defaults to approved
        query.status = status || 'approved';

        if (search) {
          query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { location: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } },
          ];
        }
        if (category) query.category = category;
        if (rentalType) query.rentalType = rentalType;
        if (availability === 'available') query.availableQuantity = { $gt: 0 };
        if (availability === 'unavailable') query.availableQuantity = { $lte: 0 };
        if (minPrice || maxPrice) {
          query.price = {};
          if (minPrice) query.price.$gte = Number(minPrice);
          if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        let sortOption = { createdAt: -1 };
        if (sort === 'price_asc') sortOption = { price: 1 };
        if (sort === 'price_desc') sortOption = { price: -1 };
        if (sort === 'recent') sortOption = { createdAt: -1 };

        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, parseInt(limit) || 0);
        const total = await equipmentCol().countDocuments(query);
        let cursor = equipmentCol().find(query).sort(sortOption);
        if (limitNum > 0) {
          cursor = cursor.skip((pageNum - 1) * limitNum).limit(limitNum);
        }
        const items = await cursor.toArray();
        res.send({ items, total, page: pageNum, limit: limitNum });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Failed to fetch equipment' });
      }
    });

    // featured (6 approved)
    app.get('/api/equipment/featured', async (req, res) => {
      const items = await equipmentCol().find({ status: 'approved' }).sort({ createdAt: -1 }).limit(6).toArray();
      res.send(items);
    });

    // popular equipment (most booked)
    app.get('/api/equipment/popular', async (req, res) => {
      const top = await bookingsCol()
        .aggregate([{ $group: { _id: '$equipmentId', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }])
        .toArray();
      const ids = top.map((t) => { try { return new ObjectId(t._id); } catch { return null; } }).filter(Boolean);
      let items = ids.length ? await equipmentCol().find({ _id: { $in: ids }, status: 'approved' }).toArray() : [];
      if (items.length < 4) {
        const fallback = await equipmentCol().find({ status: 'approved', _id: { $nin: ids } }).sort({ createdAt: -1 }).limit(4 - items.length).toArray();
        items = [...items, ...fallback];
      }
      res.send(items);
    });

    // recently added equipment
    app.get('/api/equipment/recent', async (req, res) => {
      const items = await equipmentCol().find({ status: 'approved' }).sort({ createdAt: -1 }).limit(6).toArray();
      res.send(items);
    });

    // single equipment (public for viewing; details page is private on client)
    app.get('/api/equipment/:id', async (req, res) => {
      try {
        const { id } = req.params;
        const item = await equipmentCol().findOne({ _id: new ObjectId(id) });
        if (!item) return res.status(404).send({ message: 'Equipment not found' });
        res.send(item);
      } catch (err) {
        res.status(400).send({ message: 'Invalid equipment id' });
      }
    });

    // owner: my equipment
    app.get('/api/my-equipment', verifyToken, verifyOwner, async (req, res) => {
      const items = await equipmentCol().find({ ownerEmail: req.user.email }).sort({ createdAt: -1 }).toArray();
      res.send(items);
    });

    // owner: add equipment
    app.post('/api/equipment', verifyToken, verifyOwner, async (req, res) => {
      try {
        const body = req.body;
        const doc = {
          name: body.name,
          description: body.description,
          category: body.category,
          location: body.location,
          price: Number(body.price),
          rentalType: body.rentalType,
          availableQuantity: Number(body.availableQuantity),
          condition: body.condition,
          brand: body.brand || '',
          model: body.model || '',
          image: body.image,
          terms: body.terms || '',
          status: 'pending',
          ownerName: req.dbUser.name,
          ownerEmail: req.dbUser.email,
          ownerPhoto: req.dbUser.photo || '',
          createdAt: new Date(),
        };
        const result = await equipmentCol().insertOne(doc);
        res.status(201).send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Failed to add equipment' });
      }
    });

    // owner/admin: update equipment
    app.patch('/api/equipment/:id', verifyToken, verifyOwnerOrAdmin, async (req, res) => {
      try {
        const { id } = req.params;
        const existing = await equipmentCol().findOne({ _id: new ObjectId(id) });
        if (!existing) return res.status(404).send({ message: 'Equipment not found' });
        // owners can only update their own
        if (req.dbUser.role === 'owner' && existing.ownerEmail !== req.user.email) {
          return res.status(403).send({ message: 'Forbidden access' });
        }
        const body = req.body;
        const update = { ...body };
        delete update._id;
        if (update.price !== undefined) update.price = Number(update.price);
        if (update.availableQuantity !== undefined) update.availableQuantity = Number(update.availableQuantity);
        // owners cannot self-approve
        if (req.dbUser.role === 'owner') delete update.status;
        const result = await equipmentCol().updateOne({ _id: new ObjectId(id) }, { $set: update });
        res.send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Failed to update equipment' });
      }
    });

    // admin: approve/reject
    app.patch('/api/equipment/:id/status', verifyToken, verifyAdmin, async (req, res) => {
      const { id } = req.params;
      const { status } = req.body;
      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).send({ message: 'Invalid status' });
      }
      const result = await equipmentCol().updateOne({ _id: new ObjectId(id) }, { $set: { status } });
      res.send(result);
    });

    // owner/admin: delete
    app.delete('/api/equipment/:id', verifyToken, verifyOwnerOrAdmin, async (req, res) => {
      const { id } = req.params;
      const existing = await equipmentCol().findOne({ _id: new ObjectId(id) });
      if (!existing) return res.status(404).send({ message: 'Equipment not found' });
      if (req.dbUser.role === 'owner' && existing.ownerEmail !== req.user.email) {
        return res.status(403).send({ message: 'Forbidden access' });
      }
      const result = await equipmentCol().deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // admin: all equipment (any status)
    app.get('/api/admin/equipment', verifyToken, verifyAdmin, async (req, res) => {
      const items = await equipmentCol().find({}).sort({ createdAt: -1 }).toArray();
      res.send(items);
    });

    // ---------- Favorites ----------
    app.get('/api/favorites', verifyToken, verifyRenter, async (req, res) => {
      const items = await favoritesCol().find({ userEmail: req.user.email }).sort({ createdAt: -1 }).toArray();
      res.send(items);
    });

    app.post('/api/favorites', verifyToken, verifyRenter, async (req, res) => {
      const { equipmentId } = req.body;
      if (!equipmentId) return res.status(400).send({ message: 'equipmentId is required' });
      const existing = await favoritesCol().findOne({ userEmail: req.user.email, equipmentId });
      if (existing) return res.status(409).send({ message: 'Already in favorites' });
      const equipment = await equipmentCol().findOne({ _id: new ObjectId(equipmentId) });
      if (!equipment) return res.status(404).send({ message: 'Equipment not found' });
      const doc = {
        userEmail: req.user.email,
        equipmentId,
        equipment: {
          _id: equipment._id,
          name: equipment.name,
          image: equipment.image,
          category: equipment.category,
          price: equipment.price,
          rentalType: equipment.rentalType,
          location: equipment.location,
        },
        createdAt: new Date(),
      };
      const result = await favoritesCol().insertOne(doc);
      res.status(201).send(result);
    });

    app.delete('/api/favorites/:id', verifyToken, verifyRenter, async (req, res) => {
      const { id } = req.params;
      const result = await favoritesCol().deleteOne({ _id: new ObjectId(id), userEmail: req.user.email });
      res.send(result);
    });

    // ---------- Bookings & Payments ----------
    const calcDays = (start, end) => {
      const s = new Date(start);
      const e = new Date(end);
      const ms = e - s;
      return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
    };

    const calcTotal = (price, rentalType, start, end, quantity) => {
      const days = calcDays(start, end);
      let units = days;
      if (rentalType === 'Weekly') units = Math.max(1, Math.ceil(days / 7));
      if (rentalType === 'Monthly') units = Math.max(1, Math.ceil(days / 30));
      return { total: Number(price) * units * Number(quantity), days, units };
    };

    // create stripe checkout session
    app.post('/api/create-checkout-session', verifyToken, verifyRenter, async (req, res) => {
      try {
        const stripe = getStripe();
        if (!stripe) return res.status(500).send({ message: 'Stripe is not configured on the server' });
        const { equipmentId, startDate, endDate, quantity, contactNumber, deliveryAddress, notes } = req.body;
        const equipment = await equipmentCol().findOne({ _id: new ObjectId(equipmentId) });
        if (!equipment) return res.status(404).send({ message: 'Equipment not found' });
        if (equipment.status !== 'approved') return res.status(400).send({ message: 'Equipment is not available for booking' });
        const qty = Number(quantity);
        if (qty < 1 || qty > Number(equipment.availableQuantity)) {
          return res.status(400).send({ message: 'Requested quantity is not available' });
        }
        if (new Date(endDate) < new Date(startDate)) {
          return res.status(400).send({ message: 'End date must be after start date' });
        }
        const { total, days } = calcTotal(equipment.price, equipment.rentalType, startDate, endDate, qty);

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          mode: 'payment',
          line_items: [
            {
              price_data: {
                currency: 'usd',
                product_data: {
                  name: `Rental: ${equipment.name}`,
                  description: `${days} day(s) • Qty: ${qty} • ${equipment.rentalType}`,
                  images: equipment.image ? [equipment.image] : [],
                },
                unit_amount: Math.round(total * 100),
              },
              quantity: 1,
            },
          ],
          customer_email: req.user.email,
          success_url: `${clientURL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${clientURL}/equipment/${equipmentId}?payment=cancelled`,
          metadata: {
            equipmentId,
            equipmentName: equipment.name,
            ownerEmail: equipment.ownerEmail,
            ownerName: equipment.ownerName || '',
            customerEmail: req.user.email,
            customerName: req.dbUser.name || '',
            startDate,
            endDate,
            quantity: String(qty),
            contactNumber: contactNumber || '',
            deliveryAddress: deliveryAddress || '',
            notes: notes || '',
            total: String(total),
            days: String(days),
          },
        });

        res.send({ url: session.url, id: session.id });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Failed to create checkout session', error: err.message });
      }
    });

    // confirm payment and create booking + payment record
    app.post('/api/payments/confirm', verifyToken, verifyRenter, async (req, res) => {
      try {
        const { sessionId } = req.body;
        if (!sessionId) return res.status(400).send({ message: 'sessionId is required' });

        const existingPayment = await paymentsCol().findOne({ sessionId });
        if (existingPayment) {
          const booking = await bookingsCol().findOne({ _id: new ObjectId(existingPayment.bookingId) });
          return res.send({ message: 'Payment already confirmed', payment: existingPayment, booking });
        }

        const stripe = getStripe();
        if (!stripe) return res.status(500).send({ message: 'Stripe is not configured on the server' });
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status !== 'paid') {
          return res.status(400).send({ message: 'Payment not completed' });
        }
        if (session.metadata.customerEmail !== req.user.email) {
          return res.status(403).send({ message: 'Forbidden access' });
        }

        const m = session.metadata;
        const bookingDoc = {
          equipmentId: m.equipmentId,
          equipmentName: m.equipmentName,
          ownerEmail: m.ownerEmail,
          ownerName: m.ownerName,
          customerEmail: m.customerEmail,
          customerName: m.customerName,
          startDate: m.startDate,
          endDate: m.endDate,
          quantity: Number(m.quantity),
          contactNumber: m.contactNumber,
          deliveryAddress: m.deliveryAddress,
          notes: m.notes,
          totalAmount: Number(m.total),
          paymentStatus: 'paid',
          bookingStatus: 'confirmed',
          createdAt: new Date(),
        };
        const bookingResult = await bookingsCol().insertOne(bookingDoc);

        // decrement available quantity
        await equipmentCol().updateOne(
          { _id: new ObjectId(m.equipmentId) },
          { $inc: { availableQuantity: -Number(m.quantity) } }
        );

        const paymentDoc = {
          sessionId,
          bookingId: bookingResult.insertedId.toString(),
          equipmentId: m.equipmentId,
          equipmentName: m.equipmentName,
          customerEmail: m.customerEmail,
          ownerEmail: m.ownerEmail,
          amount: Number(m.total),
          currency: session.currency || 'usd',
          paymentStatus: 'paid',
          transactionId: session.payment_intent,
          createdAt: new Date(),
        };
        await paymentsCol().insertOne(paymentDoc);

        await Promise.all([
          sendBookingEmail({
            to: m.customerEmail,
            subject: `Booking confirmed: ${m.equipmentName}`,
            text: `Your booking for ${m.equipmentName} is confirmed.\nDates: ${m.startDate} to ${m.endDate}\nAmount: $${Number(m.total).toFixed(2)}\nPayment status: paid`,
          }),
          sendBookingEmail({
            to: m.ownerEmail,
            subject: `New rental booking: ${m.equipmentName}`,
            text: `Your equipment "${m.equipmentName}" was booked by ${m.customerName} (${m.customerEmail}).\nDates: ${m.startDate} to ${m.endDate}\nAmount: $${Number(m.total).toFixed(2)}`,
          }),
        ]);

        res.send({ message: 'Payment confirmed', bookingId: bookingResult.insertedId, payment: paymentDoc });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Failed to confirm payment', error: err.message });
      }
    });

    // Stripe webhook for payment_intent.succeeded
    app.post('/api/payments/webhook', async (req, res) => {
      try {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        const sig = req.headers['stripe-signature'];
        const stripe = getStripe();
        if (!stripe || !webhookSecret || !sig) {
          return res.status(400).send({ message: 'Webhook not configured' });
        }
        const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        if (event.type === 'payment_intent.succeeded') {
          const intent = event.data.object;
          await paymentsCol().updateOne(
            { transactionId: intent.id },
            { $set: { paymentStatus: 'paid', webhookConfirmedAt: new Date() } }
          );
        }
        res.send({ received: true });
      } catch (err) {
        console.error('Webhook error', err.message);
        res.status(400).send({ message: `Webhook error: ${err.message}` });
      }
    });

    // ---------- Bookings queries ----------
    // customer: my rentals
    app.get('/api/bookings/my', verifyToken, verifyRenter, async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 0);
      const query = { customerEmail: req.user.email };
      const total = await bookingsCol().countDocuments(query);
      let cursor = bookingsCol().find(query).sort({ createdAt: -1 });
      if (limit > 0) cursor = cursor.skip((page - 1) * limit).limit(limit);
      const items = await cursor.toArray();
      res.send({ items, total, page, limit });
    });

    // owner: rentals for my equipment
    app.get('/api/bookings/owner', verifyToken, verifyOwner, async (req, res) => {
      const items = await bookingsCol().find({ ownerEmail: req.user.email }).sort({ createdAt: -1 }).toArray();
      res.send(items);
    });

    // admin: all rentals
    app.get('/api/bookings', verifyToken, verifyAdmin, async (req, res) => {
      const items = await bookingsCol().find({}).sort({ createdAt: -1 }).toArray();
      res.send(items);
    });

    // admin/owner: update booking status
    app.patch('/api/bookings/:id/status', verifyToken, verifyOwnerOrAdmin, async (req, res) => {
      const { id } = req.params;
      const { bookingStatus } = req.body;
      if (!['confirmed', 'completed', 'cancelled'].includes(bookingStatus)) {
        return res.status(400).send({ message: 'Invalid booking status' });
      }
      const existing = await bookingsCol().findOne({ _id: new ObjectId(id) });
      if (!existing) return res.status(404).send({ message: 'Booking not found' });
      if (req.dbUser.role === 'owner' && existing.ownerEmail !== req.user.email) {
        return res.status(403).send({ message: 'Forbidden access' });
      }
      const result = await bookingsCol().updateOne({ _id: new ObjectId(id) }, { $set: { bookingStatus } });
      res.send(result);
    });

    // ---------- Automated booking status update ----------
    const updateExpiredBookings = async () => {
      const now = new Date();
      const result = await bookingsCol().updateMany(
        { endDate: { $lt: now.toISOString().slice(0, 10) }, bookingStatus: { $nin: ['completed', 'cancelled'] } },
        { $set: { bookingStatus: 'completed' } }
      );
      return result.modifiedCount;
    };

    app.get('/api/cron/update-bookings', async (req, res) => {
      try {
        const modified = await updateExpiredBookings();
        res.send({ message: 'Booking status update finished', modified });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Booking status update failed' });
      }
    });

    // ---------- Analytics ----------
    app.get('/api/admin/analytics', verifyToken, verifyAdmin, async (req, res) => {
      const [totalUsers, totalEquipment, totalBookings, pendingApprovals, completedRentals, revenueAgg, monthly] =
        await Promise.all([
          usersCol().countDocuments(),
          equipmentCol().countDocuments(),
          bookingsCol().countDocuments(),
          equipmentCol().countDocuments({ status: 'pending' }),
          bookingsCol().countDocuments({ bookingStatus: 'completed' }),
          paymentsCol().aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]).toArray(),
          bookingsCol()
            .aggregate([
              {
                $group: {
                  _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                  count: { $sum: 1 },
                  revenue: { $sum: '$totalAmount' },
                },
              },
              { $sort: { '_id.year': 1, '_id.month': 1 } },
              { $limit: 12 },
            ])
            .toArray(),
        ]);

      res.send({
        totalUsers,
        totalEquipment,
        totalBookings,
        pendingApprovals,
        completedRentals,
        totalRevenue: revenueAgg[0]?.total || 0,
        monthlyBookings: monthly.map((m) => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          count: m.count,
          revenue: m.revenue,
        })),
      });
    });

    app.get('/api/owner/analytics', verifyToken, verifyOwner, async (req, res) => {
      const email = req.user.email;
      const [totalListed, completedRentals, earningsAgg, monthly] = await Promise.all([
        equipmentCol().countDocuments({ ownerEmail: email }),
        bookingsCol().countDocuments({ ownerEmail: email, bookingStatus: 'completed' }),
        paymentsCol().aggregate([{ $match: { ownerEmail: email, paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]).toArray(),
        paymentsCol()
          .aggregate([
            { $match: { ownerEmail: email, paymentStatus: 'paid' } },
            {
              $group: {
                _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                earnings: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
            { $limit: 12 },
          ])
          .toArray(),
      ]);

      res.send({
        totalListedEquipment: totalListed,
        completedRentals,
        totalEarnings: earningsAgg[0]?.total || 0,
        monthlyEarnings: monthly.map((m) => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          earnings: m.earnings,
          count: m.count,
        })),
      });
    });

    // ---------- Indexes for query performance ----------
    await Promise.all([
      equipmentCol().createIndex({ status: 1, category: 1, price: 1 }),
      equipmentCol().createIndex({ ownerEmail: 1, createdAt: -1 }),
      bookingsCol().createIndex({ customerEmail: 1, createdAt: -1 }),
      bookingsCol().createIndex({ ownerEmail: 1, createdAt: -1 }),
      favoritesCol().createIndex({ userEmail: 1, createdAt: -1 }),
      paymentsCol().createIndex({ sessionId: 1 }, { unique: true, sparse: true }),
    ]);

    // ---------- 404 & error handlers ----------
    app.use((req, res) => {
      res.status(404).send({ message: `Route not found: ${req.method} ${req.originalUrl}` });
    });

    app.use((err, req, res, next) => {
      console.error(err);
      res.status(500).send({ message: 'Internal server error' });
    });

    // ---------- Start ----------
    if (process.env.NODE_ENV !== 'production') {
      const cron = require('node-cron');
      cron.schedule('0 0 * * *', async () => {
        const modified = await updateExpiredBookings();
        console.log(`Cron: updated ${modified} expired bookings`);
      });
      app.listen(port, () => {
        console.log(`Server running on port ${port}`);
      });
    }
  } catch (err) {
    console.error('Failed to start server', err);
  }
}

run();

module.exports = app;
