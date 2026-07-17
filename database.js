const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'library.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

const database = {
  // Initialize database tables
  initialize() {
    // Books table
    db.run(`
      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        isbn TEXT UNIQUE NOT NULL,
        quantity INTEGER NOT NULL,
        available INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Members table
    db.run(`
      CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Borrowings table
    db.run(`
      CREATE TABLE IF NOT EXISTS borrowings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        member_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        borrow_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        due_date DATE NOT NULL,
        return_date DATE,
        status TEXT DEFAULT 'ACTIVE',
        FOREIGN KEY (member_id) REFERENCES members(id),
        FOREIGN KEY (book_id) REFERENCES books(id)
      )
    `);
  },

  // ==================== BOOKS OPERATIONS ====================

  addBook(title, author, isbn, quantity) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO books (title, author, isbn, quantity, available) VALUES (?, ?, ?, ?, ?)',
        [title, author, isbn, quantity, quantity],
        function (err) {
          if (err) {
            reject(new Error('Error adding book: ' + err.message));
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  },

  getAllBooks() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM books ORDER BY id', (err, rows) => {
        if (err) {
          reject(new Error('Error retrieving books: ' + err.message));
        } else {
          resolve(rows || []);
        }
      });
    });
  },

  getBook(bookId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM books WHERE id = ?', [bookId], (err, row) => {
        if (err) {
          reject(new Error('Error retrieving book: ' + err.message));
        } else if (!row) {
          reject(new Error('Book not found'));
        } else {
          resolve(row);
        }
      });
    });
  },

  // ==================== MEMBERS OPERATIONS ====================

  addMember(name, email, phone) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO members (name, email, phone) VALUES (?, ?, ?)',
        [name, email, phone],
        function (err) {
          if (err) {
            reject(new Error('Error adding member: ' + err.message));
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  },

  getAllMembers() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM members ORDER BY id', (err, rows) => {
        if (err) {
          reject(new Error('Error retrieving members: ' + err.message));
        } else {
          resolve(rows || []);
        }
      });
    });
  },

  getMember(memberId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM members WHERE id = ?', [memberId], (err, row) => {
        if (err) {
          reject(new Error('Error retrieving member: ' + err.message));
        } else if (!row) {
          reject(new Error('Member not found'));
        } else {
          resolve(row);
        }
      });
    });
  },

  // ==================== BORROWING OPERATIONS ====================

  borrowBook(memberId, bookId, dueDate) {
    return new Promise((resolve, reject) => {
      // Check if member exists
      db.get('SELECT * FROM members WHERE id = ?', [memberId], (err, member) => {
        if (err || !member) {
          return reject(new Error('Member not found'));
        }

        // Check if book exists and has available copies
        db.get('SELECT * FROM books WHERE id = ?', [bookId], (err, book) => {
          if (err || !book) {
            return reject(new Error('Book not found'));
          }

          if (book.available <= 0) {
            return reject(new Error('No copies available for this book'));
          }

          // Insert borrowing record
          db.run(
            'INSERT INTO borrowings (member_id, book_id, due_date, status) VALUES (?, ?, ?, ?)',
            [memberId, bookId, dueDate, 'ACTIVE'],
            function (err) {
              if (err) {
                return reject(new Error('Error recording borrowing: ' + err.message));
              }

              // Update book availability
              db.run(
                'UPDATE books SET available = available - 1 WHERE id = ?',
                [bookId],
                (err) => {
                  if (err) {
                    return reject(new Error('Error updating book availability: ' + err.message));
                  }
                  resolve(this.lastID);
                }
              );
            }
          );
        });
      });
    });
  },

  returnBook(borrowId) {
    return new Promise((resolve, reject) => {
      // Check if borrowing exists
      db.get(
        'SELECT * FROM borrowings WHERE id = ? AND status = ?',
        [borrowId, 'ACTIVE'],
        (err, borrowing) => {
          if (err || !borrowing) {
            return reject(new Error('Active borrowing record not found'));
          }

          // Update borrowing status
          db.run(
            'UPDATE borrowings SET return_date = CURRENT_DATE, status = ? WHERE id = ?',
            ['RETURNED', borrowId],
            (err) => {
              if (err) {
                return reject(new Error('Error returning book: ' + err.message));
              }

              // Update book availability
              db.run(
                'UPDATE books SET available = available + 1 WHERE id = ?',
                [borrowing.book_id],
                (err) => {
                  if (err) {
                    return reject(new Error('Error updating book availability: ' + err.message));
                  }
                  resolve();
                }
              );
            }
          );
        }
      );
    });
  },

  getAllBorrowings() {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT b.id, b.member_id, b.book_id, b.borrow_date, b.due_date, b.return_date, b.status,
                m.name, m.email, k.title, k.author
         FROM borrowings b
         JOIN members m ON b.member_id = m.id
         JOIN books k ON b.book_id = k.id
         ORDER BY b.borrow_date DESC`,
        (err, rows) => {
          if (err) {
            reject(new Error('Error retrieving borrowings: ' + err.message));
          } else {
            resolve(rows || []);
          }
        }
      );
    });
  },

  getMemberCheckout(memberId) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT b.id, b.member_id, b.book_id, b.borrow_date, b.due_date, b.return_date, b.status,
                m.name, m.email, k.title, k.author
         FROM borrowings b
         JOIN members m ON b.member_id = m.id
         JOIN books k ON b.book_id = k.id
         WHERE b.member_id = ?
         ORDER BY b.borrow_date DESC`,
        [memberId],
        (err, rows) => {
          if (err) {
            reject(new Error('Error retrieving checkout: ' + err.message));
          } else {
            resolve(rows || []);
          }
        }
      );
    });
  },
};

module.exports = database;
