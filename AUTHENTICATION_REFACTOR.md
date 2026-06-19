# Authentication Architecture - Quick Reference

## Files Modified

### ✅ `client/src/context/AuthContext.jsx` - REFACTORED

**What Changed:**
- Removed: `import { supabase } from '../config/supabase'`
- Removed: Direct calls to `supabase.auth.signUp()` and `supabase.auth.signInWithPassword()`
- Added: Calls to backend API via `api.post('/auth/signup')` and `api.post('/auth/login')`
- Improved: Error handling to extract messages from backend responses
- Improved: Token and user storage from session data

**Why:**
- Frontend should NOT call Supabase directly
- Supabase service key should never be exposed to frontend
- Backend validates, sanitizes, and coordinates all auth
- Proper separation of concerns: UI layer → API layer → Database layer

**How it works now:**
```javascript
// Signup
const response = await api.post('/auth/signup', {
  email, password, name, phone, confirmPassword
})
// Returns: { data: { user, profile, session } }
// Stores: localStorage['authToken'] = session.access_token

// Login
const response = await api.post('/auth/login', { email, password })
// Returns: { data: { user, profile, session } }
// Stores: localStorage['authToken'] = session.access_token
```

---

### ✅ `server/services/authService.js` - IMPROVED

**What Changed:**
- Signup: Added `createSession(userId)` to generate JWT token
- Both signup & login: Now return consistent `session` object with `access_token` and `refresh_token`
- Session tokens can be verified by frontend and included in future API requests

**Why:**
- Frontend needs a JWT token to authenticate future API calls
- Supabase provides this token via `createSession()`
- Both endpoints now have consistent response format

**How it works now:**
```javascript
// Signup returns:
{
  user: { id, email, name, phone },
  profile: { ... },
  session: {
    access_token: "eyJ...",
    refresh_token: "eyJ..."
  }
}

// Login returns (same format):
{
  user: { id, email, name, phone },
  profile: { ... },
  session: {
    access_token: "eyJ...",
    refresh_token: "eyJ..."
  }
}
```

---

### ✅ `client/src/services/api.js` - NO CHANGES NEEDED

**Status:** Already perfect!

This Axios service already handles:
- ✅ Base URL pointing to backend
- ✅ Request interceptor to add Authorization header
- ✅ Token auto-included from localStorage
- ✅ Response interceptor to handle 401 errors
- ✅ Auto-redirect to login on auth failure

---

### ✅ `server/routes/auth.routes.js` - NO CHANGES NEEDED

**Status:** Already correct!

Routes already defined:
- `POST /api/auth/signup`
- `POST /api/auth/login`

---

### ✅ `server/controllers/authController.js` - NO CHANGES NEEDED

**Status:** Already handles everything!

Controller already:
- ✅ Validates input with Joi schemas
- ✅ Calls AuthService
- ✅ Returns proper response format
- ✅ Handles errors

---

## Request/Response Format

### Signup Request
```bash
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "name": "John Doe",
  "phone": "9876543210",
  "confirmPassword": "SecurePass123"
}
```

### Signup Response (Success)
```json
{
  "success": true,
  "message": "Signup successful. Please verify your email.",
  "data": {
    "user": {
      "id": "uuid-1234...",
      "email": "user@example.com",
      "name": "John Doe",
      "phone": "9876543210"
    },
    "profile": {
      "id": "uuid-1234...",
      "email": "user@example.com",
      "name": "John Doe",
      "phone": "9876543210",
      "created_at": "2024-06-19T10:30:00Z"
    },
    "session": {
      "access_token": "eyJhbGciOiJIUzI1NiIs...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

### Login Request
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

### Login Response (Success)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-1234...",
      "email": "user@example.com"
    },
    "profile": {
      "id": "uuid-1234...",
      "email": "user@example.com",
      "name": "John Doe",
      "phone": "9876543210"
    },
    "session": {
      "access_token": "eyJhbGciOiJIUzI1NiIs...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

---

## Complete Data Flow

### 1. User Fills Signup Form
```
Email: user@example.com
Password: SecurePass123
Name: John Doe
Phone: 9876543210
Confirm: SecurePass123
```

### 2. Frontend Validates
```
✓ Passwords match
✓ Email format valid
✓ Phone is 10 digits
✓ Name length ≥ 2
```

### 3. Frontend Sends to Backend
```
POST /api/auth/signup
```

### 4. Backend Validates (Joi)
```
✓ Email format
✓ Password strength (≥8 chars)
✓ Name length
✓ Phone format
```

### 5. Backend Creates in Supabase
```
1. supabase.auth.admin.createUser()
   → Creates auth user
   
2. supabase.from('profiles').insert()
   → Creates profile record
   
3. supabase.auth.admin.createSession()
   → Creates JWT session
```

### 6. Backend Returns Response
```
{
  success: true,
  data: {
    user: { id, email, name, phone },
    session: { access_token, ... }
  }
}
```

### 7. Frontend Stores Token
```javascript
localStorage.setItem('authToken', access_token)
localStorage.setItem('user', JSON.stringify(user))
```

### 8. Frontend Redirects
```
Success message → /login
```

### 9. User Logs In
```
POST /api/auth/login with credentials
Backend authenticates with Supabase
Backend returns session
Frontend stores token
Frontend redirected to /dashboard
```

### 10. Dashboard Protected
```
ProtectedRoute checks:
✓ Is token in localStorage?
✓ Is user in state?
→ If yes: render dashboard
→ If no: redirect to /login
```

---

## Error Handling

### Signup Errors
```
Email already exists
→ Response: 400 Bad Request
→ Message: Validation error, email already registered

Password too short
→ Response: 400 Bad Request
→ Message: Password must be at least 8 characters

Passwords don't match
→ Response: 400 Bad Request
→ Message: Passwords do not match

Invalid phone
→ Response: 400 Bad Request
→ Message: Phone must be a valid 10-digit number
```

### Login Errors
```
Invalid credentials
→ Response: 400/401
→ Message: Invalid email or password

User not found
→ Response: 404
→ Message: User not found
```

---

## Testing Checklist

### ✅ Backend
- [ ] `npm run dev` starts without errors
- [ ] `GET /api/health` returns `{ status: "ok" }`
- [ ] POST `/api/auth/signup` accepts valid data
- [ ] POST `/api/auth/login` authenticates correctly
- [ ] Errors return proper HTTP status codes

### ✅ Frontend
- [ ] `npm run dev` starts without errors
- [ ] `npm run build` succeeds
- [ ] Landing page loads
- [ ] Signup form has all fields
- [ ] Can enter valid signup data
- [ ] Signup sends to `/api/auth/signup`
- [ ] Login page works
- [ ] Can enter valid login data
- [ ] Login sends to `/api/auth/login`
- [ ] Token stored in localStorage after login
- [ ] Redirects to dashboard on success
- [ ] Dashboard accessible only when logged in
- [ ] Logout clears token and redirects

### ✅ Integration
- [ ] Signup creates user in Supabase
- [ ] Profile created in database
- [ ] Login retrieves existing user
- [ ] JWT token included in localStorage
- [ ] Protected routes work correctly
- [ ] Logout clears all auth data

---

## Architecture Diagram

```
┌─────────────────────────────────┐
│     React Frontend              │
│  (Vite, React Router, Axios)    │
│                                 │
│  ├─ AuthContext                 │
│  │  ├─ signup(email, pass...)   │
│  │  ├─ login(email, pass)       │
│  │  ├─ logout()                 │
│  │  └─ isAuthenticated state    │
│  │                              │
│  ├─ API Service (Axios)         │
│  │  ├─ POST /auth/signup        │
│  │  ├─ POST /auth/login         │
│  │  └─ Token interceptor        │
│  │                              │
│  └─ Protected Routes            │
│     ├─ /dashboard               │
│     └─ /profile (future)        │
│                                 │
└──────────────┬──────────────────┘
               │ (HTTP REST)
               ↓
┌─────────────────────────────────┐
│    Express Backend              │
│  (Node.js, Supabase SDK)        │
│                                 │
│  ├─ Routes                      │
│  │  ├─ POST /auth/signup        │
│  │  └─ POST /auth/login         │
│  │                              │
│  ├─ Controllers                 │
│  │  ├─ Validate input (Joi)     │
│  │  └─ Call service             │
│  │                              │
│  └─ Services                    │
│     ├─ Create user              │
│     ├─ Create profile           │
│     ├─ Generate session/JWT     │
│     └─ Authenticate user        │
│                                 │
└──────────────┬──────────────────┘
               │ (Supabase SDK)
               ↓
┌─────────────────────────────────┐
│  Supabase                       │
│                                 │
│  ├─ PostgreSQL Database         │
│  │  └─ profiles table           │
│  │                              │
│  ├─ Auth Service               │
│  │  ├─ createUser()             │
│  │  ├─ signInWithPassword()      │
│  │  └─ createSession()           │
│  │                              │
│  └─ JWT Tokens                 │
│     ├─ access_token             │
│     └─ refresh_token            │
│                                 │
└─────────────────────────────────┘
```

---

## Summary

**Before Fix:**
- Frontend called Supabase directly ❌
- Service key could be exposed ❌
- No backend validation ❌
- Backend routes bypassed ❌

**After Fix:**
- Frontend calls backend API only ✅
- All Supabase calls happen server-side ✅
- Backend validates all inputs ✅
- Proper JWT token flow ✅
- Production-ready architecture ✅
