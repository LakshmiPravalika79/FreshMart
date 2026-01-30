import sqlite3

# Connect to the database
conn = sqlite3.connect('./freshmart.db')
cursor = conn.cursor()

# 1. Add 'role' column if it doesn't exist
try:
    cursor.execute('ALTER TABLE users ADD COLUMN role TEXT')
    print("Added 'role' column.")
except sqlite3.OperationalError as e:
    if 'duplicate column name' in str(e):
        print("'role' column already exists.")
    else:
        print("Error:", e)

# 2. Migrate is_admin to role
cursor.execute("UPDATE users SET role = 'admin' WHERE is_admin = 1")
cursor.execute("UPDATE users SET role = 'customer' WHERE is_admin = 0 OR is_admin IS NULL")

conn.commit()
conn.close()
print('Migration complete.')
