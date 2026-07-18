// ==================== API BASE URL ====================
const API_BASE = 'http://localhost:3000/api';

// ==================== TAB NAVIGATION ====================
document.querySelectorAll('.tab-btn').forEach(button => {
  button.addEventListener('click', () => {
    // Remove active class from all buttons and content
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    // Add active class to clicked button and corresponding content
    button.classList.add('active');
    const tabName = button.getAttribute('data-tab');
    document.getElementById(tabName).classList.add('active');
  });
});

// ==================== MESSAGE DISPLAY ====================
function showMessage(elementId, message, type = 'success') {
  const messageEl = document.getElementById(elementId);
  messageEl.textContent = message;
  messageEl.className = `message show ${type}`;
  setTimeout(() => {
    messageEl.classList.remove('show');
  }, 5000);
}

// ==================== BOOKS OPERATIONS ====================

// Add Book
document.getElementById('addBookForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = document.getElementById('bookTitle').value;
  const author = document.getElementById('bookAuthor').value;
  const isbn = document.getElementById('bookISBN').value;
  const quantity = document.getElementById('bookQuantity').value;

  try {
    const response = await fetch(`${API_BASE}/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author, isbn, quantity: parseInt(quantity) })
    });

    const result = await response.json();

    if (result.success) {
      showMessage('bookMessage', 'Book added successfully!', 'success');
      document.getElementById('addBookForm').reset();
      loadBooks();
    } else {
      showMessage('bookMessage', result.error, 'error');
    }
  } catch (error) {
    showMessage('bookMessage', 'Error adding book: ' + error.message, 'error');
  }
});

// Load Books
async function loadBooks() {
  try {
    const response = await fetch(`${API_BASE}/books`);
    const result = await response.json();

    const tbody = document.getElementById('booksBody');
    tbody.innerHTML = '';

    if (result.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No books found</td></tr>';
      return;
    }

    result.data.forEach(book => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${book.id}</td>
        <td><strong>${book.title}</strong></td>
        <td>${book.author}</td>
        <td>${book.isbn}</td>
        <td>${book.quantity}</td>
        <td><strong style="color: ${book.available > 0 ? 'green' : 'red'}">${book.available}</strong></td>
      `;
      tbody.appendChild(row);
    });
  } catch (error) {
    console.error('Error loading books:', error);
  }
}

// Load books on page load
loadBooks();

// ==================== MEMBERS OPERATIONS ====================

// Add Member
document.getElementById('addMemberForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('memberName').value;
  const email = document.getElementById('memberEmail').value;
  const phone = document.getElementById('memberPhone').value;

  try {
    const response = await fetch(`${API_BASE}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone })
    });

    const result = await response.json();

    if (result.success) {
      showMessage('memberMessage', 'Member added successfully!', 'success');
      document.getElementById('addMemberForm').reset();
      loadMembers();
    } else {
      showMessage('memberMessage', result.error, 'error');
    }
  } catch (error) {
    showMessage('memberMessage', 'Error adding member: ' + error.message, 'error');
  }
});

// Load Members
async function loadMembers() {
  try {
    const response = await fetch(`${API_BASE}/members`);
    const result = await response.json();

    const tbody = document.getElementById('membersBody');
    tbody.innerHTML = '';

    if (result.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No members found</td></tr>';
      return;
    }

    result.data.forEach(member => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${member.id}</td>
        <td><strong>${member.name}</strong></td>
        <td>${member.email}</td>
        <td>${member.phone}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (error) {
    console.error('Error loading members:', error);
  }
}

// Load members on page load
loadMembers();

// ==================== BORROWING OPERATIONS ====================

// Borrow Book
document.getElementById('borrowForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const memberId = document.getElementById('borrowMemberId').value;
  const bookId = document.getElementById('borrowBookId').value;
  const dueDate = document.getElementById('borrowDueDate').value;

  try {
    const response = await fetch(`${API_BASE}/borrow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        memberId: parseInt(memberId),
        bookId: parseInt(bookId),
        dueDate
      })
    });

    const result = await response.json();

    if (result.success) {
      showMessage('borrowMessage', 'Book borrowed successfully!', 'success');
      document.getElementById('borrowForm').reset();
      loadBorrowings();
      loadBooks();
    } else {
      showMessage('borrowMessage', result.error, 'error');
    }
  } catch (error) {
    showMessage('borrowMessage', 'Error borrowing book: ' + error.message, 'error');
  }
});

// Return Book
document.getElementById('returnForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const borrowId = document.getElementById('returnBorrowId').value;

  try {
    const response = await fetch(`${API_BASE}/return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ borrowId: parseInt(borrowId) })
    });

    const result = await response.json();

    if (result.success) {
      showMessage('returnMessage', 'Book returned successfully!', 'success');
      document.getElementById('returnForm').reset();
      loadBorrowings();
      loadBooks();
    } else {
      showMessage('returnMessage', result.error, 'error');
    }
  } catch (error) {
    showMessage('returnMessage', 'Error returning book: ' + error.message, 'error');
  }
});

// Load Borrowings
async function loadBorrowings() {
  try {
    const response = await fetch(`${API_BASE}/borrowings`);
    const result = await response.json();

    const tbody = document.getElementById('borrowingsBody');
    tbody.innerHTML = '';

    if (result.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No borrowings found</td></tr>';
      return;
    }

    result.data.forEach(borrowing => {
      const row = document.createElement('tr');
      const statusClass = borrowing.status === 'ACTIVE' ? 'active' : 'returned';
      row.innerHTML = `
        <td>${borrowing.id}</td>
        <td>${borrowing.name}</td>
        <td><strong>${borrowing.title}</strong></td>
        <td>${borrowing.author}</td>
        <td>${new Date(borrowing.borrow_date).toLocaleDateString()}</td>
        <td>${borrowing.due_date}</td>
        <td>${borrowing.return_date ? new Date(borrowing.return_date).toLocaleDateString() : '-'}</td>
        <td><span class="status ${statusClass}">${borrowing.status}</span></td>
      `;
      tbody.appendChild(row);
    });
  } catch (error) {
    console.error('Error loading borrowings:', error);
  }
}

// Load borrowings on page load
loadBorrowings();

// Set up auto-refresh for borrowings
setInterval(loadBorrowings, 10000);

// ==================== CHECKOUT OPERATIONS ====================

// View Member Checkout
document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const memberId = document.getElementById('checkoutMemberId').value;

  try {
    const response = await fetch(`${API_BASE}/checkout/${memberId}`);
    const result = await response.json();

    if (result.success) {
      const tbody = document.getElementById('checkoutBody');
      tbody.innerHTML = '';

      if (result.data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No checkouts found for this member</td></tr>';
        showMessage('checkoutMessage', 'Member checkout loaded', 'success');
        return;
      }

      result.data.forEach(checkout => {
        const row = document.createElement('tr');
        const statusClass = checkout.status === 'ACTIVE' ? 'active' : 'returned';
        row.innerHTML = `
          <td>${checkout.id}</td>
          <td><strong>${checkout.title}</strong></td>
          <td>${checkout.author}</td>
          <td>${new Date(checkout.borrow_date).toLocaleDateString()}</td>
          <td>${checkout.due_date}</td>
          <td>${checkout.return_date ? new Date(checkout.return_date).toLocaleDateString() : '-'}</td>
          <td><span class="status ${statusClass}">${checkout.status}</span></td>
        `;
        tbody.appendChild(row);
      });

      showMessage('checkoutMessage', 'Member checkout loaded successfully!', 'success');
    } else {
      showMessage('checkoutMessage', result.error, 'error');
    }
  } catch (error) {
    showMessage('checkoutMessage', 'Error loading checkout: ' + error.message, 'error');
  }
});
