# 📚 Library Management System

A complete, full-stack library management system built with **Node.js + Express** backend and **HTML/CSS/JavaScript** frontend, using **SQLite** database.

## Features

- **📖 Book Management**: Add, view, and track books with quantity and availability
- **👥 Member Management**: Register and manage library members
- **📋 Borrowing System**: Track book borrowings with due dates
- **🔄 Return Function**: Process book returns and update inventory
- **📊 Checkout Status**: View member's borrowing history and current checkouts
- **Real-time Updates**: Automatic inventory updates when books are borrowed/returned

## Project Structure

```
library-system-basic-functions/
├── server.js              # Express server & API endpoints
├── database.js            # SQLite database operations
├── package.json           # Project dependencies
├── library.db             # SQLite database (auto-created)
└── public/
    ├── index.html         # Main HTML interface
    ├── style.css          # Styling
    └── script.js          # Client-side JavaScript
```

## Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```

3. **Open in Browser**
   ```
   http://localhost:3000
   ```

The server will automatically create the SQLite database with all necessary tables on first run.

## API Endpoints

### Books Management
- **GET** `/api/books` - Get all books
- **POST** `/api/books` - Add a new book
  ```json
  {
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "978-0-7432-7356-5",
    "quantity": 5
  }
  ```

### Members Management
- **GET** `/api/members` - Get all members
- **POST** `/api/members` - Add a new member
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }
  ```

### Borrowing Operations
- **GET** `/api/borrowings` - Get all borrowing records
- **POST** `/api/borrow` - Borrow a book
  ```json
  {
    "memberId": 1,
    "bookId": 1,
    "dueDate": "2024-12-31"
  }
  ```
- **POST** `/api/return` - Return a book
  ```json
  {
    "borrowId": 1
  }
  ```

### Checkout
- **GET** `/api/checkout/:memberId` - Get member's checkout history

## Usage Guide

### Adding Books
1. Navigate to the **Books** tab
2. Fill in book details (Title, Author, ISBN, Quantity)
3. Click "Add Book"
4. Book appears in the books list with available quantity

### Registering Members
1. Go to the **Members** tab
2. Enter member information (Name, Email, Phone)
3. Click "Add Member"
4. Member appears in the members list

### Borrowing a Book
1. Navigate to the **Borrowing** tab
2. In the "Borrow a Book" section:
   - Enter the Member ID
   - Enter the Book ID
   - Select the Due Date
3. Click "Borrow Book"
4. Book availability decreases automatically
5. Borrowing record appears in the borrowings list

### Returning a Book
1. Go to the **Borrowing** tab
2. In the "Return a Book" section:
   - Enter the Borrow ID (from the borrowings list)
3. Click "Return Book"
4. Book status updates to "RETURNED"
5. Book availability increases automatically

### Viewing Checkout Status
1. Navigate to the **Checkout** tab
2. Enter a Member ID
3. Click "View Checkout"
4. See all borrowing history (active and returned)

## Database Schema

### Books Table
```sql
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn TEXT UNIQUE NOT NULL,
  quantity INTEGER NOT NULL,
  available INTEGER NOT NULL,
  created_at DATETIME
);
```

### Members Table
```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  created_at DATETIME
);
```

### Borrowings Table
```sql
CREATE TABLE borrowings (
  id INTEGER PRIMARY KEY,
  member_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  borrow_date DATETIME,
  due_date DATE NOT NULL,
  return_date DATE,
  status TEXT DEFAULT 'ACTIVE',
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (book_id) REFERENCES books(id)
);
```

## Key Features Explained

### ✅ Borrow Function
- Validates member exists
- Checks book availability
- Creates borrowing record
- Decrements available quantity
- Supports due dates

### ✅ Return Function
- Validates borrowing record
- Marks status as RETURNED
- Records return date
- Increments available quantity

### ✅ Checkout Status
- Shows member's complete borrowing history
- Displays active and returned books
- Shows borrow dates and due dates
- Tracks return dates

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: Responsive CSS with gradient designs

## Error Handling

The system includes:
- Input validation for all forms
- Database error handling
- User-friendly error messages
- Real-time validation feedback

## Browser Support

Works on all modern browsers:
- Chrome/Edge
- Firefox
- Safari
- Mobile browsers

## Future Enhancements

Potential additions:
- Book search and filtering
- Fine calculation for overdue books
- Renewal functionality
- Book reservations
- User authentication
- Email notifications
- Advanced reporting

## License

ISC License

## Support

For issues or questions, please check the code comments or contact the development team.
