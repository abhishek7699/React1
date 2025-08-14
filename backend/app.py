# app.py
import pyodbc
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Query
import hashlib
import os

server = "192.168.0.100"  
database = "rgdevdb2" 
username = "rgdevusr2"  
password = "rgdevusr156"  

conn_str = (
    f"DRIVER={{ODBC Driver 18 for SQL Server}};"
    f"SERVER={server};"
    f"DATABASE={database};"
    f"UID={username};"
    f"PWD={password};"
    f"TrustServerCertificate=yes"
)

app = FastAPI()

# Updated CORS origins to include React dev server
origins = [
    "http://192.168.0.222",
    "http://localhost",
    "http://127.0.0.1",
    "http://localhost:3000",  # React dev server
    "http://127.0.0.1:3000",  # Alternative React dev server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class User(BaseModel):
    username: str
    password: str

def get_db_connection():
    return pyodbc.connect(conn_str)

# Optional: Add password hashing for better security
def hash_password(password: str) -> str:
    """Hash password using SHA-256 (consider using bcrypt for production)"""
    return hashlib.sha256(password.encode()).hexdigest()

@app.post("/login1")
def login(user: User):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("SELECT password FROM users WHERE username = ?", (user.username,))
        row = cursor.fetchone()
        
        if row:
            stored_password = row[0]
            # Direct comparison (no hashing currently)
            if stored_password == user.password:
                return {"status": "success", "message": f"Welcome {user.username}!"}
            else:
                return {"status": "error", "message": "Invalid credentials"}
        else:
            return {"status": "error", "message": "Invalid credentials"}
    except Exception as e:
        return {"status": "error", "message": "Database error occurred"}
    finally:
        if 'conn' in locals():
            conn.close()

@app.post("/register")
def register(user: User):
    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if user already exists
        cursor.execute("SELECT * FROM users WHERE username = ?", (user.username,))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Username already exists")
        
        # Insert new user
        cursor.execute("INSERT INTO users (username, password) VALUES (?, ?)", 
                      (user.username, user.password))
        conn.commit()
        
        return {"status": "success", "message": "User registered successfully"}
        
    except HTTPException as he:
        raise he  # This will return proper HTTP status code and detail
    except Exception as e:
        return {"status": "error", "message": "Registration failed"}
    finally:
        if conn:
            conn.close()

@app.get("/check_user")
def check_user(username: str = Query(...)):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM users WHERE username = ?", (username,))
        exists = cursor.fetchone() is not None
        return {"exists": exists}
    except Exception as e:
        return {"exists": False, "error": str(e)}
    finally:
        if 'conn' in locals():
            conn.close()

class PasswordResetRequest(BaseModel):
    username: str
    new_password: str

@app.post("/reset_password")
def reset_password(data: PasswordResetRequest):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if user exists
        cursor.execute("SELECT 1 FROM users WHERE username = ?", (data.username,))
        if not cursor.fetchone():
            return {"status": "error", "message": "Username does not exist."}
        
        # Update password
        cursor.execute("UPDATE users SET password = ? WHERE username = ?", 
                      (data.new_password, data.username))
        conn.commit()
        return {"status": "success", "message": "Password updated successfully."}
    except Exception as e:
        return {"status": "error", "message": "Password reset failed"}
    finally:
        if 'conn' in locals():
            conn.close()

# Optional: Health check endpoint
@app.get("/")
def read_root():
    return {"message": "FastAPI backend is running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}