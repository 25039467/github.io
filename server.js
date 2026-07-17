const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static('public'));

// Initialize database
db.initialize();

// ==================== BOOKS API ====================

// Get all books
app.get('/api/books', (req, res) => {
  try {
    const books = db.getAllBooks();
    res.json({ success: true, data: books });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add a new book
app.post('/api/books', (req, res) => {
  const { title, author, isbn, quantity } = req.body;

  if (!title || !author || !isbn || !quantity) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  try {
    const bookId = db.addBook(title, author, isbn, quantity);
    res.json({ success: true, message: 'Book added successfully', bookId });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== MEMBERS API ====================

// Get all members
app.get('/api/members', (req, res) => {
  try {
    const members = db.getAllMembers();
    res.json({ success: true, data: members });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add a new member
app.post('/api/members', (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email || !phone) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  try {
    const memberId = db.addMember(name, email, phone);
    res.json({ success: true, message: 'Member added successfully', memberId });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== BORROWING API ====================

// Get all active borrowings
app.get('/api/borrowings', (req, res) => {
  try {
    const borrowings = db.getAllBorrowings();
    res.json({ success: true, data: borrowings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Borrow a book
app.post('/api/borrow', (req, res) => {
  const { memberId, bookId, dueDate } = req.body;

  if (!memberId || !bookId || !dueDate) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  try {
    const borrowId = db.borrowBook(memberId, bookId, dueDate);
    res.json({ success: true, message: 'Book borrowed successfully', borrowId });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Return a book
app.post('/api/return', (req, res) => {
  const { borrowId } = req.body;

  if (!borrowId) {
    return res.status(400).json({ success: false, error: 'Borrow ID is required' });
  }

  try {
    db.returnBook(borrowId);
    res.json({ success: true, message: 'Book returned successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ==================== CHECKOUT API ====================

// Get checkout status
app.get('/api/checkout/:memberId', (req, res) => {
  const { memberId } = req.params;

  try {
    const checkout = db.getMemberCheckout(memberId);
    res.json({ success: true, data: checkout });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Library System is running on http://localhost:${PORT}`);
});
