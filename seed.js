const db = require('./database');

// Initialize database
db.initialize();

console.log('Seeding database with sample data...\n');

// Sample Books
const books = [
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0-7432-7356-5', quantity: 3 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0-06-112008-4', quantity: 2 },
  { title: '1984', author: 'George Orwell', isbn: '978-0-451-52494-2', quantity: 4 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '978-0-14-143951-8', quantity: 2 },
  { title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '978-0-316-76948-0', quantity: 3 },
  { title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', isbn: '978-0-596-05401-1', quantity: 5 },
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0-13-235088-4', quantity: 2 },
  { title: 'Design Patterns', author: 'Gang of Four', isbn: '978-0-201-63361-0', quantity: 1 }
];

// Sample Members
const members = [
  { name: 'Alice Johnson', email: 'alice@example.com', phone: '+1-555-0101' },
  { name: 'Bob Smith', email: 'bob@example.com', phone: '+1-555-0102' },
  { name: 'Charlie Brown', email: 'charlie@example.com', phone: '+1-555-0103' },
  { name: 'Diana Prince', email: 'diana@example.com', phone: '+1-555-0104' },
  { name: 'Edward Norton', email: 'edward@example.com', phone: '+1-555-0105' }
];

async function seedDatabase() {
  try {
    // Add Books
    console.log('Adding books...');
    for (const book of books) {
      const bookId = await db.addBook(book.title, book.author, book.isbn, book.quantity);
      console.log(`✓ Added: ${book.title} (ID: ${bookId})`);
    }

    console.log('\nAdding members...');
    // Add Members
    for (const member of members) {
      const memberId = await db.addMember(member.name, member.email, member.phone);
      console.log(`✓ Added: ${member.name} (ID: ${memberId})`);
    }

    console.log('\n--- Sample Data Added Successfully ---');
    console.log('\nYou can now:');
    console.log('1. Start the server: npm start');
    console.log('2. Open http://localhost:3000 in your browser');
    console.log('3. Try borrowing books with Member IDs 1-5 and Book IDs 1-8');
    console.log('4. Test returning books using the Borrow ID');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
